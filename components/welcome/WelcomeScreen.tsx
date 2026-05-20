import Link from "next/link";
import { VestiaryLogo } from "@/components/brand/VestiaryLogo";
import { PixelDust } from "@/components/auth/PixelDust";
import { PixelSparkles } from "@/components/welcome/PixelSparkles";

export function WelcomeScreen() {
  return (
    <main className="relative min-h-dvh overflow-hidden bg-studio-white">
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[45%] bg-gradient-to-t from-brand-green/25 via-brand-green/10 to-transparent"
        aria-hidden
      />
      <PixelDust />

      <div className="relative z-10 mx-auto flex min-h-dvh max-w-lg flex-col px-6 pb-10 pt-8">
        <header className="flex shrink-0 items-center justify-between">
          <span className="font-pixel text-xs tracking-wide text-cyber-navy sm:text-sm">
            Vestiary
          </span>
          <span className="sr-only">Menu</span>
          <div
            className="flex flex-col gap-1.5 border-[2px] border-cyber-navy p-2"
            aria-hidden
          >
            <span className="block h-0.5 w-5 bg-cyber-navy" />
            <span className="block h-0.5 w-5 bg-cyber-navy" />
            <span className="block h-0.5 w-5 bg-cyber-navy" />
          </div>
        </header>

        <div className="relative mt-4 flex min-h-0 flex-1 flex-col items-center justify-center">
          <PixelSparkles />
          <VestiaryLogo variant="mascot" size="hero" priority />
        </div>

        <Link
          href="/login"
          className={[
            "mt-6 shrink-0 w-full border-[3px] border-cyber-navy bg-brand-blue py-4",
            "text-center font-pixel text-sm font-bold uppercase tracking-widest text-white",
            "pixel-btn-shadow transition-colors hover:bg-brand-blue/90",
            "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green",
          ].join(" ")}
        >
          Get started
        </Link>
      </div>
    </main>
  );
}
