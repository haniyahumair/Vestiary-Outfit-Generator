import Image from "next/image";

type VestiaryLogoProps = {
  variant?: "mascot" | "jacket";
  size?: "auth" | "hero";
  priority?: boolean;
};

const assets = {
  mascot: {
    src: "/mascot/wardrobe-sprite.png",
    alt: "Vestiary — Your AI Wardrobe Sprite",
  },
  jacket: {
    src: "/mascot/jacket-hero.png",
    alt: "Vestiary pixel jacket",
  },
} as const;

const sizeStyles = {
  hero: "h-[66dvh] w-auto max-w-lg object-contain",
  auth: "h-[min(34dvh,300px)] w-auto max-w-[min(92vw,380px)] object-contain",
} as const;

export function VestiaryLogo({
  variant = "mascot",
  size = "auth",
  priority = false,
}: VestiaryLogoProps) {
  const { src, alt } = assets[variant];
  const dimensions = size === "hero" ? { width: 520, height: 520 } : { width: 380, height: 380 };

  return (
    <Image
      src={src}
      alt={alt}
      width={dimensions.width}
      height={dimensions.height}
      priority={priority}
      className={sizeStyles[size]}
    />
  );
}
