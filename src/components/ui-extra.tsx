import type { ReactNode } from 'react';

export function Field({ label, htmlFor, children, className = '' }: { label: string; htmlFor: string; children: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.14em] text-faint">{label}</label>
      {children}
    </div>
  );
}

export function ChipButton({ active, children, onClick, label }: { active: boolean; children: ReactNode; onClick: () => void; label?: string }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={active} aria-label={label}
      className={`rounded-full border px-3 py-1.5 text-xs font-medium capitalize transition ${
        active ? 'border-accent/50 bg-accent/15 text-fg shadow-[0_0_0_3px_rgb(var(--accent)/0.08)]' : 'border-line bg-panel/50 text-muted hover:border-accent/40 hover:text-fg'}`}
    >{children}</button>
  );
}

export function SectionTitle({ title, sub, right }: { title: string; sub?: string; right?: ReactNode }) {
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
      <div>
        <h2 className="font-display text-lg font-semibold tracking-tight text-fg">{title}</h2>
        {sub && <p className="faint mt-0.5 text-xs">{sub}</p>}
      </div>
      {right}
    </div>
  );
}

export function Meter({ label, value, max = 100, suffix = '%' }: { label: string; value: number; max?: number; suffix?: string }) {
  const pct = Math.min(100, Math.round((value / max) * 100));
  return (
    <div>
      <div className="flex items-center justify-between text-xs"><span className="text-muted">{label}</span><span className="font-mono text-fg">{value}{suffix}</span></div>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-panel2"><div className="h-full rounded-full bg-gradient-to-r from-accent to-accent2" style={{ width: `${pct}%` }} /></div>
    </div>
  );
}
