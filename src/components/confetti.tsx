/** Pháo giấy thuần CSS. Vị trí suy ra từ chỉ số để render ổn định. */
const COLORS = ["var(--hand-right)", "var(--hand-left)", "var(--good)", "var(--warn)", "var(--bad)"];

export function Confetti({ count = 90 }: { count?: number }) {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[60] overflow-hidden">
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          className="confetti-piece"
          style={{
            left: `${(i * 61.8) % 100}%`,
            background: COLORS[i % COLORS.length],
            animationDelay: `${(i % 12) * 0.07}s`,
            animationDuration: `${2 + (i % 7) * 0.22}s`,
          }}
        />
      ))}
    </div>
  );
}
