import type { DetMatrix } from "@/lib/linear";
import { formatNumber } from "@/lib/linear";

export function MatrixGrid({
  matrix,
  accentColumn,
  className = "",
}: {
  matrix: number[][];
  accentColumn?: number | null;
  className?: string;
}) {
  const cols = matrix[0]?.length ?? 0;
  return (
    <div className={`det-bracket inline-block ${className}`} dir="ltr">
      <div
        className="grid gap-x-4 gap-y-1.5"
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(1.6rem, auto))` }}
      >
        {matrix.map((row, ri) =>
          row.map((value, ci) => (
            <span
              key={`${ri}-${ci}`}
              className={`math text-center text-base sm:text-lg ${
                accentColumn === ci ? "text-[var(--gold)]" : "text-[var(--ink)]"
              }`}
            >
              {formatNumber(value)}
            </span>
          ))
        )}
      </div>
    </div>
  );
}

export function DetCard({
  det,
  highlight = false,
  showExpansion = false,
}: {
  det: DetMatrix;
  highlight?: boolean;
  showExpansion?: boolean;
}) {
  const is2x2 = det.matrix.length === 2;
  return (
    <div
      className={`relative rounded-2xl border p-4 transition-colors ${
        highlight
          ? "border-[color-mix(in_oklab,var(--emerald)_45%,var(--line))] bg-[var(--emerald-soft)]"
          : "border-[var(--line)] bg-[var(--surface-2)]/45"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span
          className={`font-display text-sm font-bold ${
            highlight ? "text-[var(--emerald)]" : "text-[var(--ink)]"
          }`}
        >
          {det.label}
        </span>
        {det.replace && (
          <span className="rounded-full border border-[var(--line)] px-2 py-0.5 text-[10px] text-[var(--ink-soft)]">
            عمود {det.replace}
          </span>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <MatrixGrid matrix={det.matrix} />
        <span className="math text-lg text-[var(--ink-soft)]">=</span>
        <span
          className={`math text-xl font-semibold ${
            Math.abs(det.value) < 1e-9 ? "text-[var(--gold)]" : "text-[var(--ink)]"
          }`}
          dir="ltr"
        >
          {formatNumber(det.value)}
        </span>
      </div>

      {showExpansion && is2x2 && (
        <p className="math mt-3 text-[11px] leading-relaxed text-[var(--ink-soft)]" dir="ltr">
          <span className="text-[var(--emerald)]">
            {formatNumber(det.matrix[0][0])} × {formatNumber(det.matrix[1][1])}
          </span>
          <span className="mx-1">−</span>
          <span className="text-[var(--gold)]">
            {formatNumber(det.matrix[0][1])} × {formatNumber(det.matrix[1][0])}
          </span>
        </p>
      )}
    </div>
  );
}
