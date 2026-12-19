import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { toast } from "sonner";
import { Upload } from "lucide-react";
import { Field, Input, Select, Textarea, SuccessPanel, FormError } from "@/components/site/form";
import { Btn } from "@/components/site/Btn";
import { Price } from "@/components/site/Price";
import { COUNTRIES, CV_PACKAGES } from "@/lib/catalog";

const MAX_MB = 5;
const ALLOWED = ["pdf", "doc", "docx", "jpg", "jpeg", "png"];

export function CvOrderForm({ packId, setPackId }) {
  const [form, setForm] = useState({
    customer_name: "",
    email: "",
    phone: "",
    country: "",
    target_role: "",
    notes: "",
  });
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const pack = CV_PACKAGES.find((item) => item.id === packId) || CV_PACKAGES[1];

  const update = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }));

  const onFile = (event) => {
    const next = event.target.files?.[0] || null;
    setError("");
    if (!next) return setFile(null);
    const ext = next.name.split(".").pop().toLowerCase();
    if (!ALLOWED.includes(ext)) {
      setError("Use a PDF, Word, JPG or PNG file.");
      return setFile(null);
    }
    if (next.size > MAX_MB * 1024 * 1024) {
      setError(`Your file must be under ${MAX_MB} MB.`);
      return setFile(null);
    }
    setFile(next);
  };

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setStatus("sending");
    try {
      let cv_file_uri = "";
      if (file) {
        const upload = await base44.integrations.Core.UploadPrivateFile({ file });
        cv_file_uri = upload.file_uri;
      }
      await base44.entities.Order.create({
        ...form,
        kind: "cv",
        reference: `OL-${Date.now().toString(36).toUpperCase()}`,
        items: `${pack.name} CV package`,
        total: pack.priceUsd,
        currency: "USD",
        cv_file_uri,
        cv_file_name: file?.name || "",
        status: "new",
      });
      setStatus("sent");
      toast.success("Order request received");
    } catch {
      setStatus("idle");
      setError("We could not send your order. Please try again, or use the contact form.");
    }
  };

  if (status === "sent") {
    return (
      <SuccessPanel title="Order received">
        <p>
          Your <strong className="text-foreground">{pack.name}</strong> package request is with our
          team. We reply by email within one working day with payment details and the next steps.
        </p>
        <p className="mt-3">You are not charged on this page.</p>
      </SuccessPanel>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <Field label="Package">
        <Select value={pack.id} onChange={(event) => setPackId(event.target.value)}>
          {CV_PACKAGES.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </Select>
      </Field>
      <div className="flex items-baseline justify-between border border-border bg-card px-4 py-3">
        <span className="label text-[9px] text-muted-foreground">Package price</span>
        <span className="font-mono text-lg text-accent">
          <Price usd={pack.priceUsd} />
        </span>
      </div>
      <Field label="Full name">
        <Input required value={form.customer_name} onChange={update("customer_name")} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Email">
          <Input type="email" required value={form.email} onChange={update("email")} />
        </Field>
        <Field label="Phone / WhatsApp">
          <Input value={form.phone} onChange={update("phone")} />
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Country of residence">
          <Select value={form.country} onChange={update("country")}>
            <option value="">Select country</option>
            {COUNTRIES.map((country) => (
              <option key={country.code} value={country.name}>
                {country.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Target role">
          <Input
            value={form.target_role}
            onChange={update("target_role")}
            placeholder="e.g. ROV Pilot"
          />
        </Field>
      </div>
      <Field label="Current CV (PDF or Word, max 5 MB)" hint="Stored privately and used only for your order.">
        <label className="flex cursor-pointer items-center gap-3 border border-dashed border-border px-4 py-3 text-sm text-muted-foreground transition-colors hover:border-accent">
          <Upload className="h-4 w-4 text-accent" />
          <span className="truncate">{file ? file.name : "Attach your current CV"}</span>
          <input type="file" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png" onChange={onFile} className="sr-only" />
        </label>
      </Field>
      <Field label="Anything else we should know?">
        <Textarea value={form.notes} onChange={update("notes")} rows={3} />
      </Field>
      <FormError>{error}</FormError>
      <Btn type="submit" disabled={status === "sending"} className="w-full">
        {status === "sending" ? "Sending order" : "Request this package"}
      </Btn>
      <p className="text-[11px] leading-relaxed text-muted-foreground">
        Packages improve how you present yourself. No one can guarantee a job or an interview.
        Applying for jobs on this site is always free.
      </p>
    </form>
  );
}