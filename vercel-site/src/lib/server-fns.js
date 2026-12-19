import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { secrets } from "base44:runtime";

const todayIso = () => new Date().toISOString().slice(0, 10);

// Adverts sometimes carry web addresses and contact emails. Candidates apply through us, so both are removed.
const stripContacts = (text) =>
  String(text || "")
    .replace(/\bhttps?:\/\/\S+|\bwww\.\S+/gi, "")
    .replace(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, "")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

// One-line plain-text preview for the vacancy list.
const excerpt = (text, chars) =>
  stripContacts(text)
    .replace(/[#*_`>]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, chars);

// "Riffa, Bahrain, Bahrain" -> "Riffa, Bahrain": drop a place name that repeats.
const tidyLocation = (text) =>
  String(text || "")
    .split(",")
    .map((part) => part.trim())
    .filter((part, index, all) => part && all.findIndex((other) => other.toLowerCase() === part.toLowerCase()) === index)
    .join(", ");

function toJob(record) {
  return {
    id: record.id,
    title: record.title || "",
    company: record.company || "",
    category: record.category || "entry",
    country: record.country || "",
    countrySlug: record.country_slug || "",
    region: record.region || "",
    location: tidyLocation(record.location),
    rotation: record.rotation || "",
    description: stripContacts(record.description),
    listedAt: record.listed_on || String(record.created_date || "").slice(0, 10),
    expiresAt: record.closes_on || "",
  };
}

// The board lists up to this many open vacancies. The list view carries a short description only,
// so a full board stays quick to load; the vacancy page loads the whole text.
const BOARD_LIMIT = 1500;
const LIST_DESCRIPTION_CHARS = 240;

export const listJobs = createServerFn({ method: "GET" }).handler(async ({ context }) => {
  const page = await context.getBase44().entities.Job.filter(
    { active: true },
    { sort: "-listed_on", limit: BOARD_LIMIT }
  );
  const records = page?.items || page || [];
  const today = todayIso();
  const jobs = records
    .filter((record) => !record.closes_on || record.closes_on >= today)
    .map((record) => {
      const job = toJob(record);
      return { ...job, description: excerpt(job.description, LIST_DESCRIPTION_CHARS) };
    });
  const counts = jobs.reduce((acc, job) => {
    acc[job.category] = (acc[job.category] || 0) + 1;
    return acc;
  }, {});
  return { jobs, counts };
});

export const getJob = createServerFn({ method: "GET" })
  .validator(z.object({ id: z.string().min(1).max(100) }))
  .handler(async ({ data, context }) => {
    try {
      const record = await context.getBase44().entities.Job.get(data.id);
      if (!record || record.active === false) return null;
      if (record.closes_on && record.closes_on < todayIso()) return null;
      return toJob(record);
    } catch (error) {
      if (error?.status === 404) return null;
      throw error;
    }
  });

// Name, email, phone, country, experience and current role are all required.
const required = (max) => z.string().trim().min(1).max(max);

const ApplicationInput = z.object({
  job_id: z.string().max(100).optional().default(""),
  job_title: z.string().min(1).max(200),
  company: z.string().max(200).optional().default(""),
  full_name: required(120),
  email: z.string().trim().regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/).max(200),
  phone: required(60),
  country: required(120),
  current_role: required(160),
  years_experience: required(60),
  message: z.string().max(4000).optional().default(""),
  cv_file_uri: z.string().max(600).optional().default(""),
  cv_file_name: z.string().max(200).optional().default(""),
});

const escapeHtml = (value) =>
  String(value || "").replace(
    /[&<>"']/g,
    (character) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character])
  );

export const submitApplication = createServerFn({ method: "POST" })
  .validator(ApplicationInput)
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();

    await base44.entities.JobApplication.create({ ...data, status: "new" });

    const inbox = String(secrets.get("APPLICATION_INBOX") || "").trim();
    if (!inbox) return { saved: true, emailed: false };

    let attachments;
    if (data.cv_file_uri) {
      try {
        const { signed_url } = await base44.asServiceRole.integrations.Core.CreateFileSignedUrl({
          file_uri: data.cv_file_uri,
          expires_in: 300,
        });
        const response = await fetch(signed_url);
        if (response.ok) {
          const bytes = Buffer.from(await response.arrayBuffer());
          if (bytes.length <= 5 * 1024 * 1024) {
            attachments = [
              { filename: data.cv_file_name || "cv.pdf", content: bytes.toString("base64") },
            ];
          }
        }
      } catch {
        attachments = undefined;
      }
    }

    const rows = [
      ["Role", data.job_title],
      ["Company", data.company],
      ["Name", data.full_name],
      ["Email", data.email],
      ["Phone", data.phone],
      ["Country", data.country],
      ["Current role", data.current_role],
      ["Experience", data.years_experience],
      ["CV", data.cv_file_name || (data.cv_file_uri ? "Attached" : "Not provided")],
    ].filter(([, value]) => value);

    const html = `<h2>New job application</h2><table cellpadding="6" border="0">${rows
      .map(
        ([label, value]) =>
          `<tr><td><strong>${escapeHtml(label)}</strong></td><td>${escapeHtml(value)}</td></tr>`
      )
      .join("")}</table>${
      data.message
        ? `<p><strong>Notes</strong><br/>${escapeHtml(data.message).replace(/\n/g, "<br/>")}</p>`
        : ""
    }`;

    try {
      await base44.asServiceRole.integrations.Core.SendEmail({
        to: inbox,
        subject: `New application: ${data.job_title} - ${data.full_name}`,
        html,
        text:
          rows.map(([label, value]) => `${label}: ${value}`).join("\n") +
          (data.message ? `\n\nNotes: ${data.message}` : ""),
        attachments,
        category: "transactional",
      });
      return { saved: true, emailed: true };
    } catch {
      return { saved: true, emailed: false };
    }
  });
