import { ThemeToggle } from "@/components/theme-toggle";

const NAV = [
  { href: "#system", label: "النظام" },
  { href: "#result", label: "الحل" },
  { href: "#graph", label: "الرسم" },
  { href: "#explain", label: "الشرح" },
];

export function LogoMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <span
      className={`flex shrink-0 items-center justify-center rounded-xl border border-[color-mix(in_oklab,var(--emerald)_40%,var(--line))] bg-[var(--emerald-soft)] ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 40 40" className="h-5 w-5">
        <path d="M7 30 L33 10" stroke="var(--emerald)" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M7 10 L33 30" stroke="var(--gold)" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="20" cy="20" r="2.6" fill="var(--ink)" />
      </svg>
    </span>
  );
}

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-[var(--line)] bg-[color-mix(in_oklab,var(--bg)_80%,transparent)] backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <a href="#top" className="flex items-center gap-3">
          <LogoMark />
          <span className="leading-tight">
            <span className="block font-display text-base font-bold text-[var(--ink)]">
              مُعادِل
            </span>
            <span className="block text-[10px] tracking-wide text-[var(--ink-soft)]">
              مختبر المعادلات الخطية
            </span>
          </span>
        </a>

        <nav className="hidden items-center gap-1 md:flex" aria-label="التنقل الرئيسي">
          {NAV.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-full px-3.5 py-1.5 text-xs font-medium text-[var(--ink-soft)] transition-colors hover:bg-[var(--surface-2)] hover:text-[var(--ink)]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <ThemeToggle />
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-[var(--line)]">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-6 text-center text-[11px] text-[var(--ink-soft)] sm:flex-row sm:px-6 sm:text-start lg:px-8">
        <p>مُعادِل — أداة تعليمية تفاعلية لحل المعادلات الخطية بقاعدة كرامر.</p>
        <p className="math">
          Next.js 16 · GLM · <span className="text-[var(--ink)]">2026</span>
        </p>
      </div>
    </footer>
  );
}
