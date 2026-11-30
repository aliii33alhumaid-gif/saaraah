import type { LinearResult } from "@/lib/linear";
import { formatNumber } from "@/lib/linear";

export function MatrixView({ rows, result }: { rows: number[][]; result: LinearResult }) {
  return (
    <div className="grid gap-6 sm:grid-cols-[auto_1fr] sm:items-start">
      <div className="flex justify-center">
        <div className="det-bracket" dir="ltr">
          <div className="space-y-2.5 py-1">
            {rows.map((row, ri) => (
              <div key={ri} className="flex items-center gap-4">
                {row.slice(0, 3).map((value, ci) => (
                  <span key={ci} className="math w-8 text-center text-lg text-[var(--ink)]">
                    {formatNumber(value)}
                  </span>
                ))}
                <span className="h-6 w-px bg-[color-mix(in_oklab,var(--ink)_25%,transparent)]" />
                <span className="math w-10 text-center text-lg font-semibold text-[var(--gold)]">
                  {formatNumber(row[3])}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-2">
          {result.dets.map((det) => (
            <div
              key={det.label}
              className="flex items-center justify-between rounded-xl border border-[var(--line)] bg-[var(--surface-2)]/45 px-3 py-2"
            >
              <span className="font-display text-sm font-bold text-[var(--ink-soft)]">
                {det.label}
              </span>
              <span
                className={`math text-base font-semibold ${
                  Math.abs(det.value) < 1e-9 ? "text-[var(--gold)]" : "text-[var(--ink)]"
                }`}
              >
                {formatNumber(det.value)}
              </span>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          <span className="rounded-full border border-[var(--line)] px-3 py-1 text-[11px] text-[var(--ink-soft)]">
            رتبة مصفوفة المعاملات: <span className="math text-[var(--ink)]">{result.rankA}</span>
          </span>
          <span className="rounded-full border border-[var(--line)] px-3 py-1 text-[11px] text-[var(--ink-soft)]">
            رتبة المصفوفة المعززة: <span className="math text-[var(--ink)]">{result.rankAug}</span>
          </span>
        </div>

        <p className="text-xs leading-relaxed text-[var(--ink-soft)]">
          المصفوفة المعززة تجمع معاملات المتغيرات الثلاثة مع عمود الثوابت. المحددات الأربعة
          تُحسب بالتعويض عن عمود المتغير بالثوابت، ثم تُقسم على المحدد الأساسي D.
        </p>
      </div>
    </div>
  );
}
