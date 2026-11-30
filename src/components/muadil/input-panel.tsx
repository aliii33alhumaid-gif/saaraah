"use client";

import { Eraser, History, RotateCcw, Sparkles, X } from "lucide-react";
import type { LinearResult } from "@/lib/linear";
import { formatEquation } from "@/lib/linear";
import type { HistoryItem } from "@/lib/history";
import { PRESETS_2, PRESETS_3, type Preset } from "@/lib/presets";

const VAR_NAMES = ["x", "y", "z"];

export type InputPanelProps = {
  vars: 2 | 3;
  rows: string[][];
  parsed: number[][];
  result: LinearResult;
  history: HistoryItem[];
  onVarsChange: (vars: 2 | 3) => void;
  onChange: (row: number, col: number, value: string) => void;
  onSolve: () => void;
  onReset: () => void;
  onPreset: (preset: Preset) => void;
  onRestore: (item: HistoryItem) => void;
  onClearHistory: () => void;
};

function NumberField({
  value,
  row,
  col,
  variable,
  width,
  onChange,
}: {
  value: string;
  row: number;
  col: number;
  variable: string;
  width: string;
  onChange: (row: number, col: number, value: string) => void;
}) {
  return (
    <input
      type="number"
      step="any"
      inputMode="decimal"
      dir="ltr"
      value={value}
      placeholder="0"
      aria-label={`معامل ${variable} في المعادلة ${row + 1}`}
      onChange={(event) => onChange(row, col, event.target.value)}
      className="field-input"
      style={{ width }}
    />
  );
}

export function InputPanel({
  vars,
  rows,
  parsed,
  result,
  history,
  onVarsChange,
  onChange,
  onSolve,
  onReset,
  onPreset,
  onRestore,
  onClearHistory,
}: InputPanelProps) {
  const presets = vars === 2 ? PRESETS_2 : PRESETS_3;
  const fieldWidth = vars === 3 ? "2.7rem" : "3.8rem";
  const equationLabels = ["المعادلة الأولى", "المعادلة الثانية", "المعادلة الثالثة"];

  return (
    <section id="system" className="glass-card scroll-mt-24 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="eyebrow">المدخلات</span>
          <h2 className="mt-1.5 font-display text-xl font-bold">نظام المعادلات</h2>
        </div>

        <div
          role="group"
          aria-label="عدد المجهولات"
          className="flex rounded-full border border-[var(--line)] bg-[var(--surface-2)]/60 p-1"
        >
          {([2, 3] as const).map((count) => (
            <button
              key={count}
              type="button"
              aria-pressed={vars === count}
              onClick={() => onVarsChange(count)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-all ${
                vars === count
                  ? "bg-[var(--emerald)] text-[var(--primary-foreground)] shadow-sm"
                  : "text-[var(--ink-soft)] hover:text-[var(--ink)]"
              }`}
            >
              {count}×{count}
            </button>
          ))}
        </div>
      </div>

      <p className="mt-2 text-xs leading-relaxed text-[var(--ink-soft)]">
        أدخل معاملات كل معادلة بالترتيب: معامل x ثم y
        {vars === 3 ? " ثم z" : ""} ثم الطرف الأيمن.
      </p>

      <div className="mt-5 space-y-3.5">
        {rows.map((row, rowIndex) => (
          <div
            key={rowIndex}
            className="rounded-2xl border border-[var(--line)] bg-[var(--surface-2)]/40 p-3.5 transition-colors focus-within:border-[color-mix(in_oklab,var(--emerald)_45%,var(--line))]"
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-[var(--ink-soft)]">
                {equationLabels[rowIndex]}
              </span>
              <span
                className="math rounded-lg border border-[var(--line)] bg-[var(--surface)]/80 px-2.5 py-1 text-[11px] text-[var(--ink-soft)]"
                dir="ltr"
              >
                {formatEquation(parsed[rowIndex] ?? [], vars)}
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-x-1 gap-y-2" dir="ltr">
              {Array.from({ length: vars }).map((_, col) => (
                <div key={col} className="flex items-center gap-1.5">
                  <NumberField
                    value={row[col] ?? ""}
                    row={rowIndex}
                    col={col}
                    variable={VAR_NAMES[col]}
                    width={fieldWidth}
                    onChange={onChange}
                  />
                  <span className="math text-base font-bold text-[var(--emerald)]">
                    {VAR_NAMES[col]}
                  </span>
                  {col < vars - 1 && (
                    <span className="text-sm text-[var(--ink-soft)]">+</span>
                  )}
                </div>
              ))}
              <span className="mx-0.5 text-sm text-[var(--ink-soft)]">=</span>
              <NumberField
                value={row[vars] ?? ""}
                row={rowIndex}
                col={vars}
                variable="الثابت"
                width={fieldWidth}
                onChange={onChange}
              />
            </div>
          </div>
        ))}
      </div>

      {!result.valid && (
        <p
          role="alert"
          className="mt-3 rounded-xl border border-[color-mix(in_oklab,var(--rose)_45%,var(--line))] bg-[var(--rose-soft)] px-3 py-2 text-xs text-[var(--rose)]"
        >
          {result.errors[0] ?? "تحقق من المعاملات."}
        </p>
      )}

      <div className="mt-4">
        <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold text-[var(--ink-soft)]">
          <Sparkles className="h-3 w-3" />
          جرّب أمثلة جاهزة
        </div>
        <div className="flex flex-wrap gap-2">
          {presets.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className="chip"
              onClick={() => onPreset(preset)}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 flex gap-2">
        <button
          type="button"
          onClick={onSolve}
          className="group inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--emerald)] px-4 py-3 text-sm font-bold text-[var(--primary-foreground)] shadow-[0_16px_34px_-18px_var(--emerald)] transition-all hover:-translate-y-0.5 hover:brightness-110 active:translate-y-0"
        >
          <Sparkles className="h-4 w-4 transition-transform group-hover:rotate-12" />
          احسب الحل
        </button>
        <button
          type="button"
          onClick={onReset}
          aria-label="إعادة ضبط المدخلات"
          title="إعادة ضبط المدخلات"
          className="flex min-h-12 w-12 items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--surface-2)]/60 text-[var(--ink-soft)] transition-colors hover:border-[var(--emerald)] hover:text-[var(--emerald)]"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
      </div>

      {history.length > 0 && (
        <div className="mt-5 border-t border-[var(--line)] pt-4">
          <div className="mb-2 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[var(--ink-soft)]">
              <History className="h-3 w-3" />
              آخر الحلول
            </span>
            <button
              type="button"
              onClick={onClearHistory}
              className="inline-flex items-center gap-1 text-[11px] text-[var(--ink-soft)] transition-colors hover:text-[var(--rose)]"
            >
              <Eraser className="h-3 w-3" />
              مسح
            </button>
          </div>
          <ul className="space-y-1.5">
            {history.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => onRestore(item)}
                  className="flex w-full items-center justify-between gap-2 rounded-xl border border-transparent px-2.5 py-1.5 text-start transition-colors hover:border-[var(--line)] hover:bg-[var(--surface-2)]/60"
                >
                  <span className="math truncate text-[11px] text-[var(--ink)]" dir="ltr">
                    {item.label}
                  </span>
                  <span className="shrink-0 text-[10px] text-[var(--ink-soft)]">
                    {item.summary}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="mt-4 flex items-start gap-1.5 text-[10px] leading-relaxed text-[var(--ink-soft)]">
        <X className="mt-0.5 h-3 w-3 shrink-0 opacity-60" />
        الحساب يجري داخل المتصفح لحظيًا؛ لا تُرسل معاملاتك إلّا إذا طلبت الشرح الذكي.
      </p>
    </section>
  );
}
