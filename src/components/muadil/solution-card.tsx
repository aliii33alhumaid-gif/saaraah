"use client";

import { AlertTriangle, Check, Copy, Target, Ban, Infinity as InfinityIcon } from "lucide-react";
import type { LinearResult } from "@/lib/linear";
import { formatNumber, fractionText } from "@/lib/linear";
import { RichText } from "@/components/muadil/rich-text";

const STATUS = {
  unique: {
    label: "حل وحيد",
    icon: Target,
    className:
      "border-[color-mix(in_oklab,var(--emerald)_40%,var(--line))] bg-[var(--emerald-soft)] text-[var(--emerald)]",
  },
  infinite: {
    label: "لا نهائي من الحلول",
    icon: InfinityIcon,
    className:
      "border-[color-mix(in_oklab,var(--gold)_45%,var(--line))] bg-[var(--gold-soft)] text-[var(--gold)]",
  },
  none: {
    label: "لا يوجد حل",
    icon: Ban,
    className:
      "border-[color-mix(in_oklab,var(--rose)_45%,var(--line))] bg-[var(--rose-soft)] text-[var(--rose)]",
  },
} as const;

function MiniDiagram({ kind }: { kind: "infinite" | "none" }) {
  return (
    <svg viewBox="0 0 160 90" className="h-24 w-full max-w-[180px]" aria-hidden="true">
      <rect x="0" y="0" width="160" height="90" rx="12" fill="var(--surface-2)" opacity="0.5" />
      {kind === "none" ? (
        <>
          <line x1="18" y1="34" x2="142" y2="18" stroke="var(--emerald)" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="18" y1="62" x2="142" y2="46" stroke="var(--gold)" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="80" cy="38" r="9" fill="none" stroke="var(--rose)" strokeWidth="1.6" strokeDasharray="3 3" />
          <path d="M76 34 L84 42 M84 34 L76 42" stroke="var(--rose)" strokeWidth="1.8" strokeLinecap="round" />
        </>
      ) : (
        <>
          <line x1="18" y1="45" x2="142" y2="27" stroke="var(--emerald)" strokeWidth="5" strokeLinecap="round" opacity="0.55" />
          <line x1="18" y1="45" x2="142" y2="27" stroke="var(--gold)" strokeWidth="2.2" strokeLinecap="round" />
          <text x="120" y="72" fontSize="20" fill="var(--gold)" className="math">
            ∞
          </text>
        </>
      )}
    </svg>
  );
}

export function SolutionCard({
  result,
  copied,
  onCopy,
}: {
  result: LinearResult;
  copied: boolean;
  onCopy: () => void;
}) {
  const status = result.valid
    ? STATUS[result.kind]
    : {
        label: "مدخلات غير صالحة",
        icon: AlertTriangle,
        className:
          "border-[var(--line)] bg-[var(--surface-2)] text-[var(--ink-soft)]",
      };
  const StatusIcon = status.icon;
  const verified =
    result.residuals !== null && result.residuals.every((r) => Math.abs(r) < 1e-7);

  return (
    <section
      id="result"
      className="glass-card scroll-mt-24 p-5 sm:p-6"
      aria-live="polite"
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="eyebrow">نتيجة الحساب</span>
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-bold ${status.className}`}
            >
              <StatusIcon className="h-3.5 w-3.5" />
              {status.label}
            </span>
            {result.valid && (
              <button
                type="button"
                onClick={() => onCopy()}
                aria-label="نسخ النتيجة"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--surface-2)]/60 text-[var(--ink-soft)] transition-colors hover:border-[var(--emerald)] hover:text-[var(--emerald)]"
              >
                {copied ? (
                  <Check className="h-4 w-4 text-[var(--emerald)]" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </button>
            )}
          </div>
        </div>

        <h2 className="mt-3 font-display text-xl font-bold leading-snug sm:text-2xl">
          {result.valid ? result.summary : "تعذّر حساب النظام"}
        </h2>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-[var(--ink-soft)]">
          {result.valid ? <RichText text={result.note} /> : result.errors[0]}
        </p>
      </div>

      {result.valid && result.kind === "unique" && result.values && (
        <div
          className={`mt-6 grid gap-3 sm:gap-4 ${
            result.values.length === 3 ? "grid-cols-2 sm:grid-cols-3" : "grid-cols-2"
          }`}
        >
          {result.values.map((value, i) => (
            <div
              key={i}
              className="group relative overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface-2)]/45 p-4 transition-colors sm:p-5"
            >
              <div
                className="pointer-events-none absolute -left-8 -top-10 h-24 w-24 rounded-full opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100"
                style={{ background: "var(--emerald-soft)" }}
              />
              <span className="font-display text-sm font-bold text-[var(--ink-soft)]">
                المتغيّر {["x", "y", "z"][i]}
              </span>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="math text-xl text-[var(--ink-soft)]">=</span>
                <span
                  className="math break-all text-3xl font-semibold text-[var(--ink)] sm:text-4xl"
                  dir="ltr"
                >
                  {formatNumber(value)}
                </span>
              </div>
              {result.fractions?.[i] && result.fractions[i]!.den > 1 && (
                <div className="mt-2 flex items-center gap-1.5 text-[11px] text-[var(--ink-soft)]">
                  <span>صيغة كسرية:</span>
                  <span className="math text-xs font-semibold text-[var(--emerald)]">
                    {fractionText(result.fractions[i]!)}
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {result.valid && result.kind !== "unique" && (
        <div className="mt-6 flex flex-col items-center gap-4 rounded-2xl border border-[var(--line)] bg-[var(--surface-2)]/35 p-4 sm:flex-row sm:justify-between">
          <MiniDiagram kind={result.kind} />
          <p className="text-sm leading-relaxed text-[var(--ink-soft)] sm:max-w-md">
            <RichText text={result.note} />
          </p>
        </div>
      )}

      {result.valid && (
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[var(--line)] pt-4">
          {verified && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[color-mix(in_oklab,var(--emerald)_35%,var(--line))] bg-[var(--emerald-soft)] px-3 py-1 text-[11px] font-semibold text-[var(--emerald)]">
              <Check className="h-3 w-3" />
              تحقّق بالتعويض في المعادلات
            </span>
          )}
          {result.dets.length > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] px-3 py-1 text-[11px] text-[var(--ink-soft)]">
              قاعدة كرامر
              <span className="math text-[var(--ink)]" dir="ltr">
                D = {formatNumber(result.dets[0]?.value ?? 0)}
              </span>
            </span>
          )}
          <span className="ms-auto text-[11px] text-[var(--ink-soft)]">
            {result.vars === 2 ? "معادلتان بمجهولين" : "ثلاث معادلات بثلاثة مجاهيل"}
          </span>
        </div>
      )}
    </section>
  );
}
