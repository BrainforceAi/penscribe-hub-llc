import nodemailer from "nodemailer";

let transport;

function mailer() {
  if (!transport) {
    const host = process.env.SMTP_HOST;
    if (!host) throw new Error("SMTP_HOST is not set");
    const port = Number(process.env.SMTP_PORT || 465);
    transport = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
    });
  }
  return transport;
}

/** Sends one email through your own mailbox (SMTP). Attachments arrive as { filename, content (base64) }. */
export async function sendEmail({ to, subject, html, text, attachments }) {
  const from = process.env.SMTP_FROM || process.env.SMTP_USER;
  await mailer().sendMail({
    from,
    to,
    subject,
    html,
    text,
    attachments: (attachments || []).map((file) => ({ filename: file.filename, content: Buffer.from(file.content, "base64") })),
  });
  return { ok: true };
}
