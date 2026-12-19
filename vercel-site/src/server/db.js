import postgres from "postgres";
import { randomUUID } from "node:crypto";
import { sendEmail } from "@/server/email";

/**
 * A small database layer that gives the site's server code the same calls it used on Base44:
 *   getBase44().entities.Job.filter({ active: true }, { sort: "-listed_on", limit: 100 })
 *   getBase44().asServiceRole.entities.Order.update(id, { status: "paid" })
 * Every record is one row in a single Postgres table (`records`), with its fields in a JSON column, so adding a field
 * never needs a migration. Set DATABASE_URL to any Postgres connection string (Neon, Supabase, Vercel Postgres...).
 */

let sql;
let ready;

function client() {
  if (!sql) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL is not set");
    const local = /localhost|127\.0\.0\.1/.test(url);
    sql = postgres(url, { ssl: local ? false : "require", max: 3, prepare: false, idle_timeout: 20, connect_timeout: 15 });
  }
  return sql;
}

async function db() {
  const s = client();
  ready ??= (async () => {
    await s`CREATE TABLE IF NOT EXISTS records (
      entity text NOT NULL,
      id text NOT NULL,
      data jsonb NOT NULL DEFAULT '{}'::jsonb,
      created_date timestamptz NOT NULL DEFAULT now(),
      updated_date timestamptz NOT NULL DEFAULT now(),
      PRIMARY KEY (entity, id)
    )`;
    await s`CREATE INDEX IF NOT EXISTS records_entity_created ON records (entity, created_date DESC)`;
    await s`CREATE INDEX IF NOT EXISTS records_data ON records USING gin (data jsonb_path_ops)`;
    await s`CREATE TABLE IF NOT EXISTS files (
      id text PRIMARY KEY,
      name text,
      type text,
      bytes bytea NOT NULL,
      created_date timestamptz NOT NULL DEFAULT now()
    )`;
  })();
  await ready;
  return s;
}

const flat = (row) => ({
  ...row.data,
  id: row.id,
  created_date: new Date(row.created_date).toISOString(),
  updated_date: new Date(row.updated_date).toISOString(),
});

const notFound = (entity, id) => Object.assign(new Error(`${entity} ${id} not found`), { status: 404 });
const clean = (data) => JSON.parse(JSON.stringify(data ?? {}));
const FIELD = /^[A-Za-z_][A-Za-z0-9_]*$/;

function entity(name) {
  return {
    async filter(query = {}, opts = {}) {
      const s = await db();
      const { id, ...rest } = query || {};
      const equal = {};
      const inList = [];
      for (const [key, value] of Object.entries(rest)) {
        if (!FIELD.test(key)) continue;
        if (value && typeof value === "object" && Array.isArray(value.$in)) inList.push([key, value.$in.map(String)]);
        else equal[key] = value;
      }
      const sort = String(opts.sort || "-created_date");
      const desc = sort.startsWith("-");
      const field = sort.replace(/^-/, "");
      const column = field === "created_date" || field === "updated_date" ? s(field) : null;
      const dir = desc ? s`DESC` : s`ASC`;
      const order = FIELD.test(field)
        ? column
          ? s`ORDER BY ${column} ${dir}`
          : s`ORDER BY data->>${field} ${dir} NULLS LAST`
        : s`ORDER BY created_date DESC`;
      const limit = Math.min(Math.max(Number(opts.limit) || 100, 1), 5000);
      const skip = Math.max(Number(opts.skip) || 0, 0);
      const rows = await s`
        SELECT id, data, created_date, updated_date FROM records
        WHERE entity = ${name}
        ${id !== undefined ? s`AND id = ${String(id)}` : s``}
        ${Object.keys(equal).length ? s`AND data @> ${s.json(equal)}` : s``}
        ${inList.reduce((acc, [key, values]) => s`${acc} AND data->>${key} = ANY(${values})`, s``)}
        ${order} LIMIT ${limit} OFFSET ${skip}`;
      return rows.map(flat);
    },
    async list(opts = {}) {
      return this.filter({}, opts);
    },
    async get(id) {
      const s = await db();
      const [row] = await s`SELECT id, data, created_date, updated_date FROM records WHERE entity = ${name} AND id = ${String(id)}`;
      if (!row) throw notFound(name, id);
      return flat(row);
    },
    async create(data) {
      const s = await db();
      const { id: _id, created_date: _c, updated_date: _u, ...rest } = clean(data);
      const id = randomUUID().replace(/-/g, "").slice(0, 24);
      const [row] = await s`INSERT INTO records (entity, id, data) VALUES (${name}, ${id}, ${s.json(rest)}) RETURNING id, data, created_date, updated_date`;
      return flat(row);
    },
    async bulkCreate(items) {
      const s = await db();
      const rows = (items || []).map((item) => {
        const { id: _id, created_date: _c, updated_date: _u, ...rest } = clean(item);
        return { entity: name, id: randomUUID().replace(/-/g, "").slice(0, 24), data: s.json(rest) };
      });
      const out = [];
      for (let i = 0; i < rows.length; i += 200) {
        const part = rows.slice(i, i + 200);
        const inserted = await s`INSERT INTO records ${s(part, "entity", "id", "data")} RETURNING id, data, created_date, updated_date`;
        out.push(...inserted.map(flat));
      }
      return out;
    },
    async update(id, patch) {
      const s = await db();
      const { id: _id, created_date: _c, updated_date: _u, ...rest } = clean(patch);
      const [row] = await s`UPDATE records SET data = data || ${s.json(rest)}, updated_date = now()
        WHERE entity = ${name} AND id = ${String(id)} RETURNING id, data, created_date, updated_date`;
      if (!row) throw notFound(name, id);
      return flat(row);
    },
    async delete(id) {
      const s = await db();
      await s`DELETE FROM records WHERE entity = ${name} AND id = ${String(id)}`;
      return { success: true };
    },
  };
}

const entities = new Proxy({}, { get: (_, name) => (typeof name === "string" ? entity(name) : undefined) });

export async function saveFile({ name, type, bytes }) {
  const s = await db();
  const id = randomUUID().replace(/-/g, "");
  await s`INSERT INTO files (id, name, type, bytes) VALUES (${id}, ${name || "file"}, ${type || "application/octet-stream"}, ${bytes})`;
  return id;
}

const integrations = {
  Core: {
    SendEmail: (message) => sendEmail(message),
    // The server fetches this link straight away to attach the file to an email, so a data: link is enough.
    async CreateFileSignedUrl({ file_uri }) {
      const s = await db();
      const [row] = await s`SELECT name, type, bytes FROM files WHERE id = ${String(file_uri)}`;
      if (!row) throw notFound("file", file_uri);
      return { signed_url: `data:${row.type};base64,${Buffer.from(row.bytes).toString("base64")}` };
    },
  },
};

/** Same shape the Base44 code expects from `context.getBase44()`. */
export function getBase44() {
  return { entities, integrations, asServiceRole: { entities, integrations } };
}
