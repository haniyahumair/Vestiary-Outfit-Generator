const DUST = [
  { top: "8%", left: "6%", size: 6, opacity: 0.35 },
  { top: "14%", right: "10%", size: 4, opacity: 0.5 },
  { top: "22%", left: "18%", size: 3, opacity: 0.25 },
  { top: "32%", right: "6%", size: 8, opacity: 0.4 },
  { top: "48%", left: "4%", size: 5, opacity: 0.3 },
  { top: "55%", right: "14%", size: 4, opacity: 0.45 },
  { top: "68%", left: "12%", size: 7, opacity: 0.35 },
  { top: "72%", right: "8%", size: 3, opacity: 0.5 },
  { top: "82%", left: "22%", size: 4, opacity: 0.3 },
  { top: "88%", right: "20%", size: 6, opacity: 0.4 },
  { top: "42%", left: "88%", size: 5, opacity: 0.25 },
  { top: "18%", left: "78%", size: 4, opacity: 0.35 },
] as const;

export function PixelDust() {
  return (
    <div
      className="pointer-events-none fixed inset-0 overflow-hidden"
      aria-hidden
    >
      {DUST.map((dot, i) => (
        <span
          key={i}
          className="absolute bg-brand-green"
          style={{
            top: dot.top,
            left: "left" in dot ? dot.left : undefined,
            right: "right" in dot ? dot.right : undefined,
            width: dot.size,
            height: dot.size,
            opacity: dot.opacity,
          }}
        />
      ))}
    </div>
  );
}
