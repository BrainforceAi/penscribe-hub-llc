import * as React from "react";

/**
 * A plain image. `focalPointX` / `focalPointY` (0 to 1) choose which part stays visible when the picture is cropped.
 * `fittingType="fit"` shows the whole picture instead of cropping it.
 */
const Image = React.forwardRef(
  ({ src, alt = "", fittingType = "fill", focalPointX, focalPointY, originWidth, originHeight, quality, style, className, ...props }, ref) => {
    const position =
      typeof focalPointX === "number" && typeof focalPointY === "number"
        ? `${Math.round(focalPointX * 100)}% ${Math.round(focalPointY * 100)}%`
        : undefined;
    return (
      <img
        ref={ref}
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        width={originWidth}
        height={originHeight}
        className={className}
        style={{ objectFit: fittingType === "fit" ? "contain" : "cover", objectPosition: position, ...style }}
        {...props}
      />
    );
  }
);
Image.displayName = "Image";

export { Image };
