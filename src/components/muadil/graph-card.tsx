import type { LinearResult } from "@/lib/linear";
import { EquationGraph } from "@/components/muadil/graph";
import { MatrixView } from "@/components/muadil/matrix-view";

export function GraphCard({ rows, result }: { rows: number[][]; result: LinearResult }) {
  return (
    <section id="graph" className="glass-card scroll-mt-24 p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="eyebrow">التمثيل الهندسي</span>
          <h2 className="mt-2 font-display text-xl font-bold sm:text-2xl">
            {result.vars === 2 ? "أين يلتقي المستقيمان؟" : "المصفوفة المعززة"}
          </h2>
          <p className="mt-1 max-w-xl text-xs leading-relaxed text-[var(--ink-soft)]">
            {result.vars === 2
              ? "كل معادلة تمثّل مستقيمًا في المستوى. نقطة تقاطعهما هي حل النظام."
              : "ثلاث معادلات بثلاثة مجاهيل: نرتب المعاملات في مصفوفة معززة ونحسب المحددات."}
          </p>
        </div>
        <span className="rounded-full border border-[var(--line)] bg-[var(--surface-2)]/60 px-3 py-1 text-[11px] text-[var(--ink-soft)]">
          {result.vars === 2 ? "رسم تفاعلي" : "3×3"}
        </span>
      </div>

      <div className="mt-5">
        {result.vars === 2 ? (
          <EquationGraph rows={rows} result={result} />
        ) : (
          <MatrixView rows={rows} result={result} />
        )}
      </div>
    </section>
  );
}
