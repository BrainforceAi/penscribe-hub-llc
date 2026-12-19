import { useLocation } from "@tanstack/react-router";
import { Image } from "@/components/ui/image";

const MEDIA = "/media/";

// Each service page gets a banner that shows what the service is. Pages not listed here use the
// image they pass in.
const BANNERS = [
  ["/cv-services", MEDIA + "eeafaf05caceaebcc1d454189f98c499_generated_f61b94ce.jpg", "A CV, safety helmet and laptop on a recruiter's desk"],
  ["/document-services", MEDIA + "d12632dda0675b16bccd1cc2ee9d4ac9_generated_3b1eaf8f.jpg", "Passport, certificates and document folder"],
  ["/all-services", MEDIA + "d12632dda0675b16bccd1cc2ee9d4ac9_generated_3b1eaf8f.jpg", "Passport, certificates and document folder"],
  ["/resources", MEDIA + "d12632dda0675b16bccd1cc2ee9d4ac9_generated_3b1eaf8f.jpg", "Passport, certificates and document folder"],
  ["/certification", MEDIA + "23c41c5fed2ef56908a2faac0635706f_generated_00c8069f.jpg", "Trainees in offshore safety training"],
  ["/jobs", MEDIA + "8ece5bc32ac60595d048d878e066e2ab_generated_baa197eb.jpg", "Offshore platform at sea in daylight"],
];

function bannerFor(pathname, image, imageAlt) {
  const match = BANNERS.find(([prefix]) => pathname === prefix || pathname.startsWith(prefix + "/"));
  return match ? { src: match[1], alt: match[2] } : { src: image, alt: imageAlt };
}

export function PageHead({ label, title, lead, image, imageAlt = "", children }) {
  const { pathname } = useLocation();
  const banner = bannerFor(pathname, image, imageAlt);

  return (
    <section className="relative overflow-hidden border-b border-border bg-secondary">
      {banner.src && (
        <>
          <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[48%] md:block">
            <Image
              src={banner.src}
              alt={banner.alt}
              className="h-full w-full object-cover"
              focalPointX={0.5}
              focalPointY={0.45}
            />
            <div className="absolute inset-0 bg-gradient-to-r from-secondary via-secondary/40 to-transparent" />
          </div>
          <div className="pointer-events-none absolute inset-0 md:hidden">
            <Image src={banner.src} alt="" className="h-full w-full object-cover opacity-20" />
            <div className="absolute inset-0 bg-gradient-to-t from-secondary via-secondary/80 to-secondary/60" />
          </div>
        </>
      )}
      <div className="page relative py-14 md:py-20">
        <div className={banner.src ? "md:max-w-[52%]" : ""}>
          <div className="label flex items-center gap-3 text-accent">
            <span className="h-1.5 w-6 rounded-full bg-accent" />
            {label}
          </div>
          <h1 className="display mt-5 max-w-4xl text-[clamp(2rem,4.6vw,3.6rem)] text-foreground">
            {title}
          </h1>
          {lead && (
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground">{lead}</p>
          )}
          {children}
        </div>
      </div>
    </section>
  );
}
