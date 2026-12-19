import { createFileRoute } from "@tanstack/react-router";

// The few forms that save straight from the browser (job alerts, contact messages, CV order requests).
// Only these records can be created this way, only these fields are kept, and each one is emailed to APPLICATION_INBOX.
const RULES = {
  JobAlert: { fields: ["email", "category", "location"], required: ["email"], set: { status: "active" }, subject: "New job alert" },
  ContactMessage: { fields: ["name", "email", "sender_type", "message"], required: ["name", "email", "message"], set: { status: "new" }, subject: "New contact message" },
  Order: {
    fields: ["reference", "kind", "customer_name", "email", "phone", "country", "target_role", "notes", "items", "total", "currency", "cv_file_uri", "cv_file_name"],
    required: ["customer_name", "email", "items"],
    set: { status: "new", payment_status: "unpaid" },
    subject: "New order request",
  },
};

const escapeHtml = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export const Route = createFileRoute("/api/entities/$name")({
  server: {
    handlers: {
      POST: async ({ request, params, context }) => {
        const rule = RULES[params.name];
        if (!rule) return Response.json({ error: "Not allowed." }, { status: 403 });
        let body;
        try {
          body = await request.json();
        } catch {
          return Response.json({ error: "Send JSON." }, { status: 400 });
        }
        const record = { ...rule.set };
        for (const field of rule.fields) {
          const value = body?.[field];
          if (value === undefined || value === null) continue;
          record[field] = typeof value === "number" ? value : String(value).slice(0, field === "message" || field === "items" || field === "notes" ? 4000 : 300);
        }
        if (rule.required.some((field) => !String(record[field] ?? "").trim())) return Response.json({ error: "Please fill in every required field." }, { status: 400 });
        if (record.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(record.email)) return Response.json({ error: "Enter a valid email." }, { status: 400 });

        const base44 = context.getBase44().asServiceRole;
        const saved = await base44.entities[params.name].create(record);

        const inbox = String(process.env.APPLICATION_INBOX || "").trim();
        if (inbox) {
          try {
            const rows = Object.entries(record).filter(([key, value]) => value !== "" && !["status", "payment_status", "cv_file_uri"].includes(key));
            await base44.integrations.Core.SendEmail({
              to: inbox,
              subject: `${rule.subject}: ${record.customer_name || record.name || record.email}`,
              html: `<h2>${escapeHtml(rule.subject)}</h2><table cellpadding="6">${rows.map(([k, v]) => `<tr><td><strong>${escapeHtml(k)}</strong></td><td>${escapeHtml(v)}</td></tr>`).join("")}</table>`,
              text: rows.map(([k, v]) => `${k}: ${v}`).join("\n"),
              attachments: [],
            });
          } catch {
            /* the record is saved either way */
          }
        }
        return Response.json({ id: saved.id });
      },
    },
  },
});
