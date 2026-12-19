import { createFileRoute } from "@tanstack/react-router";

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED = ["pdf", "doc", "docx", "jpg", "jpeg", "png"];

// Accepts a CV from the application forms and keeps it in the database until it is attached to the email.
export const Route = createFileRoute("/api/upload")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let form;
        try {
          form = await request.formData();
        } catch {
          return Response.json({ error: "Send the file as form data." }, { status: 400 });
        }
        const file = form.get("file");
        if (!file || typeof file === "string") return Response.json({ error: "No file." }, { status: 400 });
        const extension = String(file.name || "").split(".").pop().toLowerCase();
        if (!ALLOWED.includes(extension)) return Response.json({ error: "Use a PDF, Word, JPG or PNG file." }, { status: 400 });
        if (file.size > MAX_BYTES) return Response.json({ error: "The file must be under 5 MB." }, { status: 400 });
        const { saveFile } = await import("@/server/db");
        const id = await saveFile({ name: file.name, type: file.type, bytes: Buffer.from(await file.arrayBuffer()) });
        return Response.json({ file_uri: id, file_name: file.name });
      },
    },
  },
});
