import type { LinearResult } from "@/lib/linear";
import { DetCard } from "@/components/muadil/determinant";
import { RichText } from "@/components/muadil/rich-text";

export function StepsCard({ result }: { result: LinearResult }) {
  const detCols =
    result.dets.length === 4 ? "sm:grid-cols-2" : "sm:grid-cols-3";
  const labels = result.vars === 2 ? ["x", "y"] : ["x", "y", "z"];

  return (
    <section id="steps" className="glass-card scroll-mt-24 p-5 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="eyebrow">الخطوات</span>
          <h2 className="mt-2 font-display text-xl font-bold sm:text-2xl">
            كيف وصلنا إلى الحل؟
          </h2>
        </div>
        <span className="rounded-full border border-[var(--line)] bg-[var(--surface-2)]/60 px-3 py-1 text-[11px] text-[var(--ink-soft)]" dir="ltr">
          <span className="math font-semibold text-[var(--emerald)]">
            {labels.map((l) => `${l} = D${l}/D`).join("  ·  ")}
          </span>
        </span>
      </div>

      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--ink-soft)]">
        تُحسب قيمة كل مجهول بقسمة محدّدٍ يُستبدل فيه عمود ذلك المجهول بعمود الثوابت، على
        المحدّد الأساسي للنظام.
      </p>

      {result.valid && result.dets.length > 0 && (
        <div className={`mt-5 grid gap-3 ${detCols}`}>
          {result.dets.map((det) => (
            <DetCard
              key={det.label}
              det={det}
              highlight={det.label === "D"}
              showExpansion={det.matrix.length === 2}
            />
          ))}
        </div>
      )}

      <ol className="mt-6 space-y-4 border-t border-[var(--line)] pt-5">
        {result.steps.map((step, i) => (
          <li key={`${step.title}-${i}`} className="flex gap-3.5">
            <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[color-mix(in_oklab,var(--emerald)_45%,var(--line))] bg-[var(--emerald-soft)] math text-xs font-bold text-[var(--emerald)]">
              {i + 1}
            </span>
            <div className="min-w-0">
              <h3 className="font-display text-sm font-bold text-[var(--ink)]">{step.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-[var(--ink-soft)]">
                <RichText text={step.body} />
              </p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
