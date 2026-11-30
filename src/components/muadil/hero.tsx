import type { LinearResult } from "@/lib/linear";
import { det2, det3, formatNumber } from "@/lib/linear";
import { MatrixGrid } from "@/components/muadil/determinant";

function Fraction({ top, bottom }: { top: string; bottom: string }) {
  return (
    <span className="inline-flex translate-y-0.5 flex-col items-center leading-none">
      <span className="border-b border-[var(--ink-soft)] pb-0.5 text-[var(--ink)]">{top}</span>
      <span className="pt-0.5 text-[var(--ink)]">{bottom}</span>
    </span>
  );
}

function FormulaPlate({ result }: { result: LinearResult }) {
  const matrix = result.rows.map((row) => row.slice(0, result.vars));
  const rawDet = matrix.length === 2 ? det2(matrix) : det3(matrix);
  const detValue = result.dets[0]?.value ?? (Number.isFinite(rawDet) ? rawDet : null);
  const variables = ["x", "y", "z"].slice(0, result.vars);

  return (
    <div className="relative mx-auto w-full max-w-md">
      <div
        className="pointer-events-none absolute -inset-8 rounded-[3rem] opacity-70 blur-3xl"
        style={{
          background:
            "radial-gradient(closest-side, var(--emerald-soft), transparent 70%), radial-gradient(closest-side at 70% 70%, var(--gold-soft), transparent 70%)",
        }}
      />
      <div className="glass-card relative overflow-hidden p-5 sm:p-6">
        <div
          className="pointer-events-none absolute -left-10 -top-10 h-32 w-32 rounded-full opacity-60 blur-2xl"
          style={{ background: "var(--emerald-soft)" }}
        />
        <div className="relative">
          <div className="flex items-center justify-between">
            <span className="font-display text-xs font-bold text-[var(--emerald)]">
              قاعدة كرامر
            </span>
            <span className="inline-flex items-center gap-1.5 text-[10px] text-[var(--ink-soft)]">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--emerald)]" />
              حساب حيّ
            </span>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3" dir="ltr">
            <span className="math text-sm text-[var(--ink-soft)]">D =</span>
            <MatrixGrid matrix={matrix} />
            <span className="math text-2xl font-bold text-[var(--emerald)]">
              = {detValue === null ? "—" : formatNumber(detValue)}
            </span>
          </div>

          <div
            className={`mt-5 grid gap-3 border-t border-[var(--line)] pt-4 ${
              result.vars === 3 ? "grid-cols-3" : "grid-cols-2"
            }`}
            dir="ltr"
          >
            {variables.map((variable) => (
              <div key={variable} className="flex items-center gap-2.5">
                <span className="math text-lg font-bold text-[var(--gold)]">{variable} =</span>
                <Fraction top={`D${variable}`} bottom="D" />
              </div>
            ))}
            <div className="col-span-full flex items-center gap-2 text-[10px] leading-relaxed text-[var(--ink-soft)]" dir="rtl">
              <span className="inline-block h-1 w-1 rounded-full bg-[var(--gold)]" />
              استبدل عمود المتغير بعمود الثوابت
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Hero({ result }: { result: LinearResult }) {
  return (
    <section id="top" className="pb-10 pt-10 sm:pb-12 sm:pt-14 lg:pb-14 lg:pt-16">
      <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-7">
          <span className="eyebrow">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--emerald)]" />
            أداة تفاعلية · مقرر الرياضيات
          </span>

          <h1 className="mt-4 font-display text-4xl font-bold leading-[1.18] text-[var(--ink)] sm:text-5xl lg:text-[3.6rem]">
            المعادلات الخطية،
            <span className="block bg-gradient-to-l from-[var(--emerald)] via-[var(--emerald-strong)] to-[var(--gold)] bg-clip-text text-transparent">
              أمام عينيك.
            </span>
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-[var(--ink-soft)] sm:text-lg">
            أدخل معاملات النظام، وشاهد الحل يُحسب بقاعدة كرامر لحظيًا — مع رسم بياني حي،
            وشرح تعليمي خطوة بخطوة مدعوم بالذكاء الاصطناعي.
          </p>

          <div className="mt-6 flex flex-wrap gap-2">
            {["قاعدة كرامر", "رسم بياني حي", "شرح بالذكاء الاصطناعي", "أنظمة 2×2 و3×3"].map(
              (label) => (
                <span
                  key={label}
                  className="rounded-full border border-[var(--line)] bg-[var(--surface-2)]/60 px-3.5 py-1.5 text-xs text-[var(--ink-soft)]"
                >
                  {label}
                </span>
              )
            )}
          </div>
        </div>

        <div className="lg:col-span-5">
          <FormulaPlate result={result} />
        </div>
      </div>
    </section>
  );
}
