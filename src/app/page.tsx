"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { toast } from "sonner";
import { formatNumber, solveLinearSystem } from "@/lib/linear";
import { DEFAULT_ROWS_2, DEFAULT_ROWS_3, type Preset } from "@/lib/presets";
import {
  getHistorySnapshot,
  getServerHistorySnapshot,
  saveHistory,
  subscribeHistory,
  type HistoryItem,
} from "@/lib/history";
import { SiteFooter, SiteHeader } from "@/components/muadil/chrome";
import { Hero } from "@/components/muadil/hero";
import { InputPanel } from "@/components/muadil/input-panel";
import { SolutionCard } from "@/components/muadil/solution-card";
import { GraphCard } from "@/components/muadil/graph-card";
import { StepsCard } from "@/components/muadil/steps-card";
import { AiExplainer } from "@/components/muadil/ai-explainer";

const VAR_LABELS = ["x", "y", "z"];

export default function Home() {
  const [vars, setVars] = useState<2 | 3>(2);
  const [rows, setRows] = useState<string[][]>(DEFAULT_ROWS_2);
  const [copied, setCopied] = useState(false);
  const history = useSyncExternalStore(
    subscribeHistory,
    getHistorySnapshot,
    getServerHistorySnapshot
  );

  const parsed = useMemo(
    () =>
      rows.map((row) =>
        row.map((cell) => {
          if (typeof cell !== "string" || cell.trim() === "") return NaN;
          return Number(cell);
        })
      ),
    [rows]
  );

  const result = useMemo(() => solveLinearSystem(parsed, vars), [parsed, vars]);

  const copyText = useMemo(() => {
    if (!result.valid) return "";
    return [
      result.equationTexts.join(" ، "),
      result.summary,
      result.values
        ? result.values.map((value, i) => `${VAR_LABELS[i]} = ${formatNumber(value)}`).join(" ، ")
        : "",
      `المحددات: ${result.dets.map((det) => `${det.label} = ${formatNumber(det.value)}`).join("، ")}`,
    ]
      .filter(Boolean)
      .join("\n");
  }, [result]);

  const summaryText = useMemo(() => {
    if (!result.valid) return "غير صالح";
    if (result.kind === "unique" && result.values) {
      return result.values
        .map((value, i) => `${VAR_LABELS[i]} = ${formatNumber(value)}`)
        .join(" · ");
    }
    return result.kind === "infinite" ? "لا نهائي من الحلول" : "لا يوجد حل";
  }, [result]);

  const handleVarsChange = (next: 2 | 3) => {
    setVars(next);
    setRows(next === 2 ? DEFAULT_ROWS_2 : DEFAULT_ROWS_3);
  };

  const handleChange = (row: number, col: number, value: string) => {
    setRows((previous) =>
      previous.map((cells, rowIndex) =>
        rowIndex === row ? cells.map((cell, colIndex) => (colIndex === col ? value : cell)) : cells
      )
    );
  };

  const handlePreset = (preset: Preset) => {
    setVars(preset.vars);
    setRows(preset.rows.map((row) => row.map(String)));
    toast.success(`تم تحميل مثال: ${preset.label}`);
  };

  const handleReset = () => {
    setRows(vars === 2 ? DEFAULT_ROWS_2 : DEFAULT_ROWS_3);
    toast("أُعيد ضبط المدخلات");
  };

  const handleSolve = () => {
    if (!result.valid) {
      toast.error("تعذّر حساب النظام", { description: result.errors[0] });
      return;
    }

    const item: HistoryItem = {
      id: `${Date.now()}`,
      vars,
      rows: parsed,
      label: result.equationTexts.join(" · "),
      summary: summaryText,
      at: Date.now(),
    };

    const next = [item, ...history.filter((entry) => entry.label !== item.label)].slice(0, 6);
    saveHistory(next);

    toast.success("تم حساب النظام وحفظه في السجل");
    document.getElementById("result")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleCopy = async () => {
    if (!copyText) return;
    try {
      await navigator.clipboard.writeText(copyText);
      setCopied(true);
      toast.success("تم نسخ النتيجة");
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      toast.error("تعذّر النسخ إلى الحافظة");
    }
  };

  const handleRestore = (item: HistoryItem) => {
    setVars(item.vars);
    setRows(item.rows.map((row) => row.map((value) => String(value))));
    toast.success("تمت استعادة النظام من السجل");
  };

  const handleClearHistory = () => {
    saveHistory([]);
    toast("تم مسح سجل الحلول");
  };

  return (
    <div className="app-bg relative flex min-h-screen flex-col overflow-x-clip">
      <div className="bg-grid pointer-events-none fixed inset-0 z-0" aria-hidden="true" />
      <div className="relative z-10 flex min-h-screen flex-col">
        <SiteHeader />

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 sm:px-6 lg:px-8">
          <Hero result={result} />

          <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-4">
              <InputPanel
                vars={vars}
                rows={rows}
                parsed={parsed}
                result={result}
                history={history}
                onVarsChange={handleVarsChange}
                onChange={handleChange}
                onSolve={handleSolve}
                onReset={handleReset}
                onPreset={handlePreset}
                onRestore={handleRestore}
                onClearHistory={handleClearHistory}
              />
            </div>

            <div className="space-y-6 lg:col-span-8">
              <SolutionCard result={result} copied={copied} onCopy={handleCopy} />
              <GraphCard rows={parsed} result={result} />
              <StepsCard result={result} />
              <AiExplainer result={result} />
            </div>
          </div>

          <div className="h-10" />
        </main>

        <SiteFooter />
      </div>
    </div>
  );
}
