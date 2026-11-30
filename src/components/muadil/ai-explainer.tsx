"use client";

import { useState } from "react";
import { AlertTriangle, RefreshCw, Sparkles, Wand2 } from "lucide-react";
import { toast } from "sonner";
import type { LinearResult } from "@/lib/linear";
import { RichText } from "@/components/muadil/rich-text";

type State = "idle" | "loading" | "done" | "error";

export function AiExplainer({ result }: { result: LinearResult }) {
  const [state, setState] = useState<State>("idle");
  const [text, setText] = useState("");
  const [usedFallback, setUsedFallback] = useState(false);

  const fallbackText = result.steps
    .map((step) => `${step.title}: ${step.body}`)
    .join("\n\n");

  const explain = async () => {
    if (!result.valid) {
      toast.error("أدخل نظامًا صالحًا أولًا", { description: "كل معادلة تحتاج معاملًا واحدًا على الأقل." });
      return;
    }
    setState("loading");
    setUsedFallback(false);
    try {
      const response = await fetch("/api/explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          equations: result.equationTexts,
          vars: result.vars,
          kind: result.kind,
          values: result.values,
          summary: result.summary,
          note: result.note,
          steps: result.steps.map((step) => `${step.title}: ${step.body}`),
        }),
      });
      if (!response.ok) throw new Error("request failed");
      const data = (await response.json()) as { explanation?: string };
      if (!data.explanation) throw new Error("empty explanation");
      setText(data.explanation);
      setState("done");
    } catch {
      setText(fallbackText);
      setUsedFallback(true);
      setState("error");
      toast.error("تعذّر الاتصال بمحرّك الشرح", {
        description: "عرضتُ لك الشرح المحلي بدلًا من ذلك.",
      });
    }
  };

  const paragraphs = text.split(/\n{2,}/).filter((p) => p.trim().length > 0);

  return (
    <section id="explain" className="glass-card scroll-mt-24 p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="eyebrow">
            <Sparkles className="h-3.5 w-3.5" />
            مساعد الشرح الذكي
          </span>
          <h2 className="mt-2 font-display text-xl font-bold sm:text-2xl">
            من الأرقام إلى الفهم
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-[var(--ink-soft)]">
            يحوّل نموذج GLM خطوات الحساب إلى شرح تعليمي قصير يربط بين المحددات والهندسة.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[color-mix(in_oklab,var(--gold)_45%,var(--line))] bg-[var(--gold-soft)] px-3 py-1 text-[11px] font-bold text-[var(--gold)]">
          <Wand2 className="h-3 w-3" />
          GLM
        </span>
      </div>

      <div className="mt-5">
        <button
          type="button"
          onClick={explain}
          disabled={!result.valid || state === "loading"}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[color-mix(in_oklab,var(--emerald)_55%,var(--line))] bg-[var(--emerald)] px-5 py-3 text-sm font-bold text-[var(--primary-foreground)] shadow-[0_12px_30px_-16px_var(--emerald)] transition-all hover:-translate-y-0.5 hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {state === "loading" ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
              يفكّر في الحل…
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              {state === "done" || state === "error" ? "أعد الشرح" : "اشرح الحل خطوة بخطوة"}
            </>
          )}
        </button>
      </div>

      <div className="mt-5">
        {state === "idle" && (
          <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-[var(--line)] bg-[var(--surface-2)]/30 px-6 py-10 text-center">
            <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--surface)] text-[var(--gold)]">
              <Wand2 className="h-5 w-5" />
            </span>
            <p className="max-w-sm text-sm leading-relaxed text-[var(--ink-soft)]">
              اضغط الزر لتحويل معاملات النظام إلى شرح عربي واضح: لماذا اختلفت النتيجة؟ وماذا
              تعني هندسيًا؟
            </p>
          </div>
        )}

        {state === "loading" && (
          <div className="space-y-3 rounded-2xl border border-[var(--line)] bg-[var(--surface-2)]/30 p-5" aria-busy="true">
            {[92, 78, 86, 64, 52].map((width, i) => (
              <div
                key={i}
                className="shimmer h-3.5 rounded-full"
                style={{ width: `${width}%` }}
              />
            ))}
          </div>
        )}

        {(state === "done" || state === "error") && (
          <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface-2)]/30 p-5">
            {state === "error" && (
              <div className="mb-4 flex items-start gap-2 rounded-xl border border-[color-mix(in_oklab,var(--gold)_45%,var(--line))] bg-[var(--gold-soft)] p-3 text-xs leading-relaxed text-[var(--gold)]">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>لم يتوفّر الشرح الذكي الآن، فهذا شرح محلي مبني على خطوات الحل نفسها.</span>
              </div>
            )}
            <div className="space-y-3.5">
              {paragraphs.map((paragraph, i) => (
                <p key={i} className="text-sm leading-7 text-[var(--ink)]">
                  <RichText text={paragraph} />
                </p>
              ))}
            </div>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--line)] pt-3 text-[11px] text-[var(--ink-soft)]">
              <span>{usedFallback ? "شرح محلي" : "أُنشئ بواسطة نموذج GLM"}</span>
              <span className="inline-flex items-center gap-1">
                <RefreshCw className="h-3 w-3" />
                راجع دائمًا خطوات الحساب
              </span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
