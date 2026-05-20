const SPARKLES = [
  { top: "12%", left: "18%", size: 8 },
  { top: "8%", right: "22%", size: 6 },
  { top: "28%", left: "8%", size: 5 },
  { top: "22%", right: "10%", size: 7 },
  { top: "38%", left: "24%", size: 4 },
  { top: "34%", right: "20%", size: 6 },
] as const;

export function PixelSparkles() {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden>
      {SPARKLES.map((s, i) => (
        <span
          key={i}
          className="absolute font-pixel text-brand-green"
          style={{
            top: s.top,
            left: "left" in s ? s.left : undefined,
            right: "right" in s ? s.right : undefined,
            fontSize: s.size,
          }}
        >
          +
        </span>
      ))}
    </div>
  );
}
