import { Image } from "@/components/ui/image";
import { PARTNERS } from "@/lib/partners";

export function PartnerMarquee() {
  return (
    <div className="partner-marquee-wrap relative mt-10 overflow-hidden border-y border-border bg-card/40">
      <div className="partner-marquee-track flex w-max py-5">
        {[0, 1].map((copy) => (
          <div
            key={copy}
            aria-hidden={copy === 1}
            className="flex shrink-0 items-center gap-3 pr-3"
          >
            {PARTNERS.map((partner) => (
              <div
                key={partner.name}
                title={partner.name}
                className="flex h-20 w-36 shrink-0 items-center justify-center bg-white px-5 py-4 transition-colors duration-200 hover:bg-[#eef4fa]"
              >
                <Image
                  src={partner.url}
                  alt={`${partner.name} logo`}
                  fittingType="fit"
                  className="h-9 w-full"
                />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}