import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { submitApplication } from "@/lib/server-fns";
import { Upload } from "lucide-react";
import { Field, Input, Select, Textarea, SuccessPanel, FormError } from "@/components/site/form";
import { Btn } from "@/components/site/Btn";
import { COUNTRIES } from "@/lib/catalog";
import { dialCode } from "@/lib/dial-codes";

const MAX_MB = 5;
const ALLOWED = ["pdf", "doc", "docx", "jpg", "jpeg", "png"];

// Every one of these must be filled in before the application can be sent.
const REQUIRED = [
  ["full_name", "your full name"],
  ["phone", "your phone number"],
  ["email", "your email"],
  ["years_experience", "your years of experience"],
  ["current_role", "your current position or role"],
  ["country", "your country of residence"],
];

const dialFor = (countryName) => dialCode(COUNTRIES.find((country) => country.name === countryName)?.code);

export function ApplyForm({ job }) {
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    country: "",
    current_role: "",
    years_experience: "",
    message: "",
  });
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const send = useServerFn(submitApplication);

  const update = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }));

  // Choosing a country starts the phone number with that country's dialling code, unless the person has already
  // typed their own number.
  const chooseCountry = (event) => {
    const country = event.target.value;
    setForm((prev) => {
      const before = dialFor(prev.country);
      const after = dialFor(country);
      const untouched = !prev.phone.trim() || (before && prev.phone.trim() === `+${before}`);
      return { ...prev, country, phone: untouched ? (after ? `+${after} ` : "") : prev.phone };
    });
  };

  const dial = dialFor(form.country);
  const phoneHint = dial ? `+${dial} ...` : "Include your country code";

  const onFile = (event) => {
    const next = event.target.files?.[0] || null;
    setError("");
    if (!next) {
      setFile(null);
      return;
    }
    const ext = next.name.split(".").pop().toLowerCase();
    if (!ALLOWED.includes(ext)) {
      setError("Use a PDF, Word, JPG or PNG file for your CV.");
      setFile(null);
      return;
    }
    if (next.size > MAX_MB * 1024 * 1024) {
      setError(`Your CV must be under ${MAX_MB} MB.`);
      setFile(null);
      return;
    }
    setFile(next);
  };

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    const missing = REQUIRED.find(([key]) => !String(form[key] || "").trim());
    if (missing) {
      setError(`Please enter ${missing[1]}.`);
      return;
    }
    if (form.phone.replace(/\D/g, "").length < 7) {
      setError("Please enter your full phone number, starting with your country code.");
      return;
    }
    setStatus("sending");
    try {
      let cv_file_uri = "";
      if (file) {
        const upload = await base44.integrations.Core.UploadPrivateFile({ file });
        cv_file_uri = upload.file_uri;
      }
      await send({
        data: {
          ...form,
          job_id: job.id,
          job_title: job.title,
          company: job.company,
          cv_file_uri,
          cv_file_name: file?.name || "",
        },
      });
      setStatus("sent");
      toast.success("Application received");
    } catch {
      setStatus("idle");
      setError("We could not send your application. Please check every field and try again, or use the contact form.");
    }
  };

  if (status === "sent") {
    return (
      <SuccessPanel title="Application received">
        <p>
          Your application for <strong className="text-foreground">{job.title}</strong> is with our
          team. We review every file and submit it to the employer on your behalf.
        </p>
        <p className="mt-3">
          Next step: check that your documents are ready. Most employers ask for certificates and a
          medical before an offer.
        </p>
        <Btn to="/document-services" variant="outline" className="mt-5 w-full">
          Check my documents
        </Btn>
      </SuccessPanel>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <p className="text-xs text-muted-foreground">Fields marked * are required.</p>
      <Field label="Full name *">
        <Input required value={form.full_name} onChange={update("full_name")} placeholder="Your name" autoComplete="name" />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Country of residence *">
          <Select required value={form.country} onChange={chooseCountry}>
            <option value="">Select country</option>
            {COUNTRIES.map((country) => (
              <option key={country.code} value={country.name}>
                {country.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Years of experience *">
          <Select required value={form.years_experience} onChange={update("years_experience")}>
            <option value="">Select</option>
            <option value="None yet">None yet</option>
            <option value="1-3 years">1–3 years</option>
            <option value="4-7 years">4–7 years</option>
            <option value="8-12 years">8–12 years</option>
            <option value="13+ years">13+ years</option>
          </Select>
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Email *">
          <Input
            type="email"
            required
            value={form.email}
            onChange={update("email")}
            placeholder="you@example.com"
            autoComplete="email"
          />
        </Field>
        <Field label="Phone / WhatsApp *" hint={form.country ? "" : "Choose your country first and the code is added for you."}>
          <Input
            type="tel"
            required
            value={form.phone}
            onChange={update("phone")}
            placeholder={phoneHint}
            autoComplete="tel"
          />
        </Field>
      </div>
      <Field label="Current position or role *">
        <Input
          required
          value={form.current_role}
          onChange={update("current_role")}
          placeholder="e.g. Derrickman"
        />
      </Field>
      <Field label="CV (PDF or Word, max 5 MB)">
        <label className="flex cursor-pointer items-center gap-3 rounded-md border border-dashed border-border px-4 py-3 text-sm text-muted-foreground transition-colors hover:border-accent">
          <Upload className="h-4 w-4 text-accent" />
          <span className="truncate">{file ? file.name : "Attach your CV"}</span>
          <input
            type="file"
            accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
            onChange={onFile}
            className="sr-only"
          />
        </label>
      </Field>
      <Field label="Anything we should know?" hint="Certificates you hold, availability, rotation preference.">
        <Textarea value={form.message} onChange={update("message")} rows={4} />
      </Field>
      <FormError>{error}</FormError>
      <Btn type="submit" disabled={status === "sending"} className="w-full">
        {status === "sending" ? "Sending application" : "Apply for this job"}
      </Btn>
      <p className="text-[11px] leading-relaxed text-muted-foreground">
        Free to apply. We never ask candidates for payment for a job. Your CV is stored privately.
      </p>
    </form>
  );
}
