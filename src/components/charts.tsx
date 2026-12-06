import { useId, useMemo } from 'react';

export function Sparkline({ values, className = '', stroke = 'rgb(var(--accent))', height = 40 }: { values: number[]; className?: string; stroke?: string; height?: number }) {
  const gid = useId();
  if (values.length < 2) return <div style={{ height }} className={className} aria-hidden />;
  const w = 120, h = height, min = Math.min(...values), max = Math.max(...values), span = max - min || 1;
  const pts = values.map((v, i) => [i * (w / (values.length - 1)), h - 4 - ((v - min) / span) * (h - 10)] as const);
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className={className} style={{ height }} role="img" aria-label="Trend sparkline">
      <defs><linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={stroke} stopOpacity=".28" /><stop offset="100%" stopColor={stroke} stopOpacity="0" />
      </linearGradient></defs>
      <path d={`${line} L${w},${h} L0,${h} Z`} fill={`url(#${gid})`} />
      <path d={line} fill="none" stroke={stroke} strokeWidth="1.6" vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ActivityChart({ values }: { values: number[] }) {
  const max = Math.max(1, ...values);
  return (
    <div className="flex h-36 items-end gap-1.5" role="img" aria-label={`Activity over the last ${values.length} days`}>
      {values.map((v, i) => (
        <div key={i} className="group relative flex-1">
          <div className="w-full rounded-t-md bg-gradient-to-t from-accent/50 to-accent2/70 transition-all duration-300 group-hover:from-accent group-hover:to-accent2"
            style={{ height: `${Math.max(4, (v / max) * 100)}%` }} />
          <span className="pointer-events-none absolute -top-7 left-1/2 hidden -translate-x-1/2 rounded-md border border-line bg-panel px-1.5 py-0.5 font-mono text-[10px] text-fg group-hover:block">{v}</span>
        </div>
      ))}
    </div>
  );
}

export function BarRow({ label, value, max, tone = 'accent' }: { label: string; value: number; max: number; tone?: 'accent' | 'cyan' }) {
  const pct = Math.max(2, Math.round((value / Math.max(1, max)) * 100));
  return (
    <div className="flex items-center gap-3 text-xs">
      <span className="w-24 shrink-0 truncate font-mono text-muted">{label}</span>
      <div className="h-2 flex-1 overflow-hidden rounded-full bg-panel2">
        <div className={`h-full rounded-full ${tone === 'cyan' ? 'bg-gradient-to-r from-accent2/70 to-accent2' : 'bg-gradient-to-r from-accent/70 to-accent'}`} style={{ width: `${pct}%` }} />
      </div>
      <span className="w-10 text-right font-mono text-fg">{value}</span>
    </div>
  );
}

export function useSeries<T>(rows: T[], pick: (r: T) => string | null) {
  return useMemo(() => {
    const map = new Map<string, number>();
    for (const r of rows) {
      const d = pick(r);
      if (!d || Number.isNaN(new Date(d).getTime())) continue;
      const k = new Date(d).toISOString().slice(0, 10);
      map.set(k, (map.get(k) ?? 0) + 1);
    }
    const days = [...map.keys()].sort();
    return { days, values: days.map(d => map.get(d) ?? 0) };
  }, [rows]); // eslint-disable-line react-hooks/exhaustive-deps
}

export const shortNum = (n: number) => n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1)}M` : n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n);
