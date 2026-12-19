import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { base44 } from "@/api/base44Client";
import { toast } from "sonner";
import { Clock, Mail, ShieldAlert } from "lucide-react";
import { PageHead } from "@/components/site/PageHead";
import { Field, Input, Select, Textarea, SuccessPanel, FormError } from "@/components/site/form";
import { Btn } from "@/components/site/Btn";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact | OffshoreRecruit" },
      {
        name: "description",
        content:
          "Contact the OffshoreRecruit team about a vacancy, a partner enquiry, a CV order or a suspicious message using our name.",
      },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", sender_type: "Job seeker", message: "" });
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");

  const update = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setStatus("sending");
    try {
      await base44.entities.ContactMessage.create({ ...form, status: "new" });
      setStatus("sent");
      toast.success("Message sent");
    } catch {
      setStatus("idle");
      setError("We could not send your message. Please try again.");
    }
  };

  return (
    <>
      <PageHead
        label="Contact"
        title="Talk to our team"
        lead="Candidates, partner companies and media: we would love to hear from you. We reply within one working day."
        image="/media/11abc412bfbb9eafdad6f4fe2c260056_generated_image.png"
        imageAlt="Offshore supply vessel in heavy seas"
      />

      <section className="page grid gap-12 py-16 md:py-20 lg:grid-cols-[1.1fr_1fr]">
        <div className="border border-border bg-card p-6 md:p-8">
          <h2 className="display text-2xl text-foreground">Send a message</h2>
          {status === "sent" ? (
            <div className="mt-6">
              <SuccessPanel title="Message received">
                Thank you. Your message is with our team and we will reply within one working day.
              </SuccessPanel>
            </div>
          ) : (
            <form onSubmit={submit} className="mt-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Name">
                  <Input required value={form.name} onChange={update("name")} />
                </Field>
                <Field label="Email">
                  <Input type="email" required value={form.email} onChange={update("email")} />
                </Field>
              </div>
              <Field label="I am a">
                <Select value={form.sender_type} onChange={update("sender_type")}>
                  <option>Job seeker</option>
                  <option>Partner company</option>
                  <option>Reporting a scam</option>
                  <option>Other</option>
                </Select>
              </Field>
              <Field label="Message">
                <Textarea required rows={6} value={form.message} onChange={update("message")} />
              </Field>
              <FormError>{error}</FormError>
              <Btn type="submit" disabled={status === "sending"} className="w-full sm:w-auto">
                {status === "sending" ? "Sending" : "Send message"}
              </Btn>
            </form>
          )}
        </div>

        <div className="space-y-6">
          <div className="border border-border bg-card p-6">
            <h2 className="label text-[10px] text-accent">Get in touch</h2>
            <ul className="mt-5 space-y-4 text-sm text-muted-foreground">
              <li className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 text-accent" />
                <span>
                  info@offshorelink.com
                  <span className="mt-1 block text-[11px] text-muted-foreground/70">
                    For applications, orders and partner enquiries
                  </span>
                </span>
              </li>
              <li className="flex items-start gap-3">
                <Clock className="mt-0.5 h-4 w-4 text-accent" />
                <span>Monday to Friday, 09:00–17:00</span>
              </li>
            </ul>
          </div>

          <div className="border border-destructive/40 bg-destructive/5 p-6">
            <div className="flex items-center gap-3">
              <ShieldAlert className="h-4 w-4 text-accent" />
              <h2 className="label text-[10px] text-foreground">Beware of fraud</h2>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              We never ask applicants for payment for a job, an interview, a visa or a flight.
            </p>
            <Btn to="/scam-warning" variant="outline" className="mt-5 w-full">
              Read the scam warning
            </Btn>
          </div>
        </div>
      </section>
    </>
  );
}