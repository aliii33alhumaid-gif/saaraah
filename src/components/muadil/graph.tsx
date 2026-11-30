"use client";

import { useId, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Minus, Plus, RotateCcw } from "lucide-react";
import type { LinearResult } from "@/lib/linear";
import { formatNumber } from "@/lib/linear";

const W = 820;
const H = 480;
const PAD = 40;
const INNER_W = W - PAD * 2;
const INNER_H = H - PAD * 2;
const EPS = 1e-9;

type LineGeom = {
  id: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  isFunction: boolean;
  a: number;
  b: number;
  c: number;
};

function niceStep(raw: number): number {
  const safe = Math.max(raw, 1e-6);
  const pow = Math.pow(10, Math.floor(Math.log10(safe)));
  const n = safe / pow;
  const mult = n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10;
  return mult * pow;
}

export function EquationGraph({
  rows,
  result,
}: {
  rows: number[][];
  result: LinearResult;
}) {
  const [zoom, setZoom] = useState(1);
  const [hover, setHover] = useState<{ x: number; px: number } | null>(null);
  const clipId = useId().replace(/:/g, "");

  const geometry = useMemo(() => {
    const focus = result.values ?? [0, 0];
    let base = 6;
    base = Math.max(base, Math.abs(focus[0] ?? 0) * 2.4, Math.abs(focus[1] ?? 0) * 2.4);
    rows.forEach((row) => {
      const [a, b, c] = row;
      if (Math.abs(a) > EPS) base = Math.max(base, Math.abs(c / a) * 1.5);
      if (Math.abs(b) > EPS) base = Math.max(base, Math.abs(c / b) * 1.5);
    });
    if (!Number.isFinite(base)) base = 6;
    const range = Math.min(500, Math.max(2, base / zoom));
    const yRange = (range * INNER_H) / INNER_W;

    const sx = (x: number) => PAD + ((x + range) / (2 * range)) * INNER_W;
    const sy = (y: number) => (1 - (y + yRange) / (2 * yRange)) * INNER_H + PAD;
    const step = niceStep(range / 4);

    const lines: LineGeom[] = [];
    rows.forEach((row, i) => {
      const [a, b, c] = row;
      if (!Number.isFinite(a) || !Number.isFinite(b) || !Number.isFinite(c)) return;
      if (Math.abs(a) <= EPS && Math.abs(b) <= EPS) return;
      const color = i === 0 ? "var(--emerald)" : "var(--gold)";
      if (Math.abs(b) <= EPS) {
        const vx = sx(c / a);
        lines.push({
          id: i,
          x1: vx,
          y1: sy(-yRange),
          x2: vx,
          y2: sy(yRange),
          color,
          isFunction: false,
          a,
          b,
          c,
        });
      } else {
        lines.push({
          id: i,
          x1: sx(-range),
          y1: sy((c - a * -range) / b),
          x2: sx(range),
          y2: sy((c - a * range) / b),
          color,
          isFunction: true,
          a,
          b,
          c,
        });
      }
    });

    const xTicks: number[] = [];
    const start = Math.ceil(-range / step);
    const end = Math.floor(range / step);
    for (let i = start; i <= end; i++) xTicks.push(i * step);

    const yTicks: number[] = [];
    const yStart = Math.ceil(-yRange / step);
    const yEnd = Math.floor(yRange / step);
    for (let i = yStart; i <= yEnd; i++) yTicks.push(i * step);

    return { range, yRange, sx, sy, step, lines, xTicks, yTicks };
  }, [rows, result, zoom]);

  const { range, yRange, sx, sy, step, lines, xTicks, yTicks } = geometry;

  const uniquePoint =
    result.kind === "unique" && result.values ? { x: result.values[0], y: result.values[1] } : null;

  const hoverValues = useMemo(() => {
    if (!hover) return [];
    return lines
      .filter((line) => line.isFunction)
      .map((line) => ({
        id: line.id,
        color: line.color,
        y: (line.c - line.a * hover.x) / line.b,
      }))
      .filter((entry) => Math.abs(entry.y) <= yRange + 0.001);
  }, [hover, lines, yRange]);

  const handleMove = (event: React.PointerEvent<SVGSVGElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const px = ((event.clientX - rect.left) / rect.width) * W;
    if (px < PAD || px > W - PAD) {
      setHover(null);
      return;
    }
    const mathX = ((px - PAD) / INNER_W) * 2 * range - range;
    setHover({ x: mathX, px });
  };

  const anchor = uniquePoint ? { x: sx(uniquePoint.x), y: sy(uniquePoint.y) } : null;

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        {result.equationTexts.map((text, i) => (
          <span
            key={i}
            className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface-2)]/60 px-3 py-1"
          >
            <span
              className="h-2 w-2 rounded-full"
              style={{ background: i === 0 ? "var(--emerald)" : "var(--gold)" }}
            />
            <span className="math text-xs text-[var(--ink-soft)]" dir="ltr">
              {text}
            </span>
          </span>
        ))}
      </div>

      <div className="relative overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)]/40">
        <div className="absolute left-3 top-3 z-10 flex items-center gap-1">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.6, +(z * 0.8).toFixed(2)))}
            aria-label="تصغير الرسم"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--surface)]/80 text-[var(--ink-soft)] backdrop-blur transition-colors hover:text-[var(--ink)]"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(4, +(z * 1.25).toFixed(2)))}
            aria-label="تكبير الرسم"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--surface)]/80 text-[var(--ink-soft)] backdrop-blur transition-colors hover:text-[var(--ink)]"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoom(1)}
            aria-label="إعادة ضبط التكبير"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--surface)]/80 text-[var(--ink-soft)] backdrop-blur transition-colors hover:text-[var(--ink)]"
          >
            <RotateCcw className="h-3 w-3" />
          </button>
        </div>

        {result.kind !== "unique" && (
          <div className="absolute right-3 top-3 z-10 rounded-full border border-[var(--line)] bg-[var(--surface)]/85 px-3 py-1 text-[11px] font-semibold text-[var(--ink-soft)] backdrop-blur">
            {result.kind === "infinite" ? "مستقيمان منطبقان" : "مستقيمان متوازيان"}
          </div>
        )}

        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="block h-auto w-full select-none"
          role="img"
          aria-label="رسم بياني للمستقيمين الممثلين للمعادلتين"
          onPointerMove={handleMove}
          onPointerLeave={() => setHover(null)}
        >
          <defs>
            <clipPath id={clipId}>
              <rect x={PAD} y={PAD} width={INNER_W} height={INNER_H} rx="12" />
            </clipPath>
            <radialGradient id={`${clipId}-glow`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="var(--emerald)" stopOpacity="0.35" />
              <stop offset="100%" stopColor="var(--emerald)" stopOpacity="0" />
            </radialGradient>
          </defs>

          <rect x={PAD} y={PAD} width={INNER_W} height={INNER_H} rx="12" fill="var(--surface-2)" opacity="0.35" />

          {/* grid */}
          <g>
            {xTicks.map((tick) => {
              const x = sx(tick);
              const major = Math.abs(tick) < 1e-9;
              return (
                <line
                  key={`x-${tick}`}
                  x1={x}
                  y1={PAD}
                  x2={x}
                  y2={H - PAD}
                  stroke={major ? "color-mix(in oklab, var(--ink) 32%, transparent)" : "var(--line)"}
                  strokeWidth={major ? 1.4 : 1}
                />
              );
            })}
            {yTicks.map((tick) => {
              const y = sy(tick);
              const major = Math.abs(tick) < 1e-9;
              return (
                <line
                  key={`y-${tick}`}
                  x1={PAD}
                  y1={y}
                  x2={W - PAD}
                  y2={y}
                  stroke={major ? "color-mix(in oklab, var(--ink) 32%, transparent)" : "var(--line)"}
                  strokeWidth={major ? 1.4 : 1}
                />
              );
            })}
          </g>

          {/* axis labels */}
          <g style={{ direction: "ltr" }} className="math" fontSize="11" fill="var(--ink-soft)">
            {xTicks
              .filter((tick) => Math.abs(tick) > 1e-9)
              .map((tick) => (
                <text key={`lx-${tick}`} x={sx(tick)} y={sy(0) + 17} textAnchor="middle">
                  {formatNumber(tick)}
                </text>
              ))}
            {yTicks
              .filter((tick) => Math.abs(tick) > 1e-9)
              .map((tick) => (
                <text key={`ly-${tick}`} x={sx(0) - 9} y={sy(tick) + 4} textAnchor="end">
                  {formatNumber(tick)}
                </text>
              ))}
            <text x={sx(0) - 9} y={sy(0) + 17} textAnchor="end">
              0
            </text>
            <text x={W - PAD + 8} y={sy(0) + 4} textAnchor="start" fill="var(--ink-soft)">
              x
            </text>
            <text x={sx(0) + 10} y={PAD + 10} textAnchor="start" fill="var(--ink-soft)">
              y
            </text>
          </g>

          {/* lines */}
          <g clipPath={`url(#${clipId})`}>
            {lines.map((line, i) => (
              <motion.path
                key={line.id}
                d={`M ${line.x1} ${line.y1} L ${line.x2} ${line.y2}`}
                stroke={line.color}
                strokeWidth={2.6}
                strokeLinecap="round"
                fill="none"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.9, delay: 0.1 + i * 0.12, ease: "easeOut" }}
              />
            ))}

            {uniquePoint && (
              <g>
                <circle
                  cx={sx(uniquePoint.x)}
                  cy={sy(uniquePoint.y)}
                  r="16"
                  fill={`url(#${clipId}-glow)`}
                />
                <circle
                  cx={sx(uniquePoint.x)}
                  cy={sy(uniquePoint.y)}
                  r="7"
                  fill="none"
                  stroke="var(--emerald)"
                  strokeWidth="1.5"
                  className="animate-pulse-ring"
                  style={{ transformBox: "fill-box", transformOrigin: "center" }}
                />
                <circle
                  cx={sx(uniquePoint.x)}
                  cy={sy(uniquePoint.y)}
                  r="5.5"
                  fill="var(--emerald)"
                  stroke="var(--surface)"
                  strokeWidth="2.5"
                />
              </g>
            )}
          </g>

          {/* hover crosshair */}
          {hover && (
            <g>
              <line
                x1={hover.px}
                y1={PAD}
                x2={hover.px}
                y2={H - PAD}
                stroke="var(--ink-soft)"
                strokeWidth="1"
                strokeDasharray="4 5"
              />
              {hoverValues.map((entry) => (
                <circle
                  key={entry.id}
                  cx={hover.px}
                  cy={sy(entry.y)}
                  r="4.5"
                  fill={entry.color}
                  stroke="var(--surface)"
                  strokeWidth="2"
                />
              ))}
            </g>
          )}
        </svg>

        {uniquePoint && anchor && (
          <div
            className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-[calc(100%_+_14px)] rounded-xl border border-[color-mix(in_oklab,var(--emerald)_45%,var(--line))] bg-[var(--surface)]/95 px-3 py-1.5 shadow-lg backdrop-blur"
            style={{
              left: `${(anchor.x / W) * 100}%`,
              top: `${(anchor.y / H) * 100}%`,
            }}
          >
            <div className="text-[10px] leading-none text-[var(--ink-soft)]">نقطة التقاطع</div>
            <div className="math mt-1 text-sm font-bold leading-none text-[var(--ink)]" dir="ltr">
              ({formatNumber(uniquePoint.x)}, {formatNumber(uniquePoint.y)})
            </div>
          </div>
        )}
      </div>

      <div className="mt-3 flex min-h-7 flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--ink-soft)]">
        {hover ? (
          <>
            <span className="math" dir="ltr">
              x = {formatNumber(hover.x)}
            </span>
            {hoverValues.map((entry) => (
              <span key={entry.id} className="inline-flex items-center gap-1.5" dir="ltr">
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: entry.color }} />
                <span className="math">y{entry.id + 1} = {formatNumber(entry.y)}</span>
              </span>
            ))}
          </>
        ) : (
          <span>مرّر المؤشر فوق الرسم لقراءة قيم y عند أي x</span>
        )}
      </div>
    </div>
  );
}
