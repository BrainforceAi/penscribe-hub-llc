import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { toast } from "sonner";
import { Field, Input, Select, SuccessPanel, FormError, Textarea } from "@/components/site/form";
import { Btn } from "@/components/site/Btn";
import { CATEGORIES, REGIONS } from "@/lib/catalog";

export function AlertForm() {
  const [form, setForm] = useState({ email: "", category: "", location: "" });
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");

  const update = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setStatus("sending");
    try {
      await base44.entities.JobAlert.create({
        email: form.email,
        category: form.category,
        location: form.location,
        status: "active",
      });
      setStatus("sent");
      setForm({ email: "", category: "", location: "" });
      toast.success("Job alert created");
    } catch {
      setStatus("idle");
      setError("We could not save your alert. Please try again.");
    }
  };

  if (status === "sent") {
    return (
      <SuccessPanel title="Alert created">
        We will email you when a matching offshore vacancy is listed. You can reply to any alert to
        pause it.
      </SuccessPanel>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <Field label="Email address">
        <Input
          type="email"
          required
          value={form.email}
          onChange={update("email")}
          placeholder="you@example.com"
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Category">
          <Select value={form.category} onChange={update("category")}>
            <option value="">Any category</option>
            {CATEGORIES.map((category) => (
              <option key={category.id} value={category.name}>
                {category.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Location">
          <Select value={form.location} onChange={update("location")}>
            <option value="">Any location</option>
            {REGIONS.flatMap((region) => region.countries).map((country) => (
              <option key={country.slug} value={country.name}>
                {country.name}
              </option>
            ))}
          </Select>
        </Field>
      </div>
      <FormError>{error}</FormError>
      <Btn type="submit" disabled={status === "sending"} className="w-full">
        {status === "sending" ? "Creating alert" : "Create alert"}
      </Btn>
      <p className="text-[11px] leading-relaxed text-muted-foreground">
        We use your address only for job alerts. Unsubscribe at any time.
      </p>
    </form>
  );
}