import { Image } from "@/components/ui/image";

const LOGO_URL =
  "/media/32e1cf2877aabff4e56da34a8adf43d7_offshorerecruit-logo.png";

const SIZES = {
  md: "h-11 w-[78px]",
  lg: "h-14 w-[98px]",
};

export function LogoMark({ className = "" }) {
  return (
    <span className={`inline-flex items-center justify-center ${SIZES.md} ${className}`}>
      <Image src={LOGO_URL} alt="" fittingType="fit" className="h-full w-full" />
    </span>
  );
}

export function Logo({ className = "", size = "md" }) {
  return (
    <span className={`inline-flex items-center ${className}`}>
      <Image
        src={LOGO_URL}
        alt="OffshoreRecruit"
        fittingType="fit"
        className={SIZES[size] || SIZES.md}
      />
    </span>
  );
}
