import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { Image } from "@/components/ui/image";

const MEDIA = "/media/";

const SERVICES = [
  {
    to: "/cv-services",
    label: "CV services",
    title: "A CV written for offshore hiring",
    body: "Written by people who know what recruiters scan for first: certificates, medical, rig or vessel type, location and rotation.",
    image: MEDIA + "eeafaf05caceaebcc1d454189f98c499_generated_f61b94ce.jpg",
    alt: "A CV, safety helmet and laptop on a recruiter's desk",
  },
  {
    to: "/document-services",
    label: "Document services",
    title: "Know exactly what you are missing",
    body: "Pick your job, tick the documents you already hold, and get a plan with the services that close each gap.",
    image: MEDIA + "d12632dda0675b16bccd1cc2ee9d4ac9_generated_3b1eaf8f.jpg",
    alt: "Passport, certificates and document folder",
  },
  {
    to: "/certification",
    label: "Certification",
    title: "Book the courses employers ask for",
    body: "85 OPITO, TPTI and STCW courses with prices in your own currency. Book through us and we handle the enrolment.",
    image: MEDIA + "23c41c5fed2ef56908a2faac0635706f_generated_00c8069f.jpg",
    alt: "Trainees in offshore safety training",
  },
];

export function ServiceCards() {
  return (
    <div className="mt-10 grid gap-6 md:grid-cols-3">
      {SERVICES.map((service) => (
        <Link
          key={service.to}
          to={service.to}
          className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card shadow-sm transition-all hover:-translate-y-0.5 hover:border-accent/50 hover:shadow-lg"
        >
          <div className="relative aspect-[4/3] overflow-hidden">
            <Image
              src={service.image}
              alt={service.alt}
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
            />
            <span className="label absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-[10px] text-accent shadow-sm">
              {service.label}
            </span>
          </div>
          <div className="flex flex-1 flex-col justify-between gap-6 p-6">
            <div>
              <h3 className="text-xl font-semibold leading-snug text-foreground transition-colors group-hover:text-accent">
                {service.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{service.body}</p>
            </div>
            <span className="flex items-center gap-2 text-sm font-semibold text-accent">
              Explore
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </span>
          </div>
        </Link>
      ))}
    </div>
  );
}
