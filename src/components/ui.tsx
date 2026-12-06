import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';

export function Reveal({ children, className = '', delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.div className={className}
      initial={reduce ? false : { opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-48px' }}
      transition={{ duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </motion.div>
  );
}

export const Panel = ({ children, className = '', hover = false }: { children: ReactNode; className?: string; hover?: boolean }) => (
  <section className={`glass rounded-2xl p-5 sm:p-6 ${hover ? 'glass-hover' : ''} ${className}`}>{children}</section>
);

export const Empty = ({ title, body }: { title: string; body: string }) => (
  <Panel className="text-center">
    <p className="card-title">{title}</p>
    <p className="muted mx-auto mt-1.5 max-w-md text-sm">{body}</p>
  </Panel>
);

export const PageHead = ({ eyebrow, title, sub, right }: { eyebrow?: string; title: string; sub?: string; right?: ReactNode }) => (
  <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
    <div className="max-w-2xl">
      {eyebrow && <p className="eyebrow"><span className="h-1.5 w-1.5 rounded-full bg-accent2" aria-hidden />{eyebrow}</p>}
      <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-fg sm:text-[2.6rem] sm:leading-[1.08]">{title}</h1>
      {sub && <p className="muted mt-2.5 text-sm leading-relaxed sm:text-[15px]">{sub}</p>}
    </div>
    {right && <div className="shrink-0">{right}</div>}
  </header>
);

export const Stat = ({ label, value, hint, icon, to }: { label: string; value: ReactNode; hint?: string; icon?: ReactNode; to?: string }) => {
  const inner = (
    <Panel hover={!!to} className="group relative overflow-hidden !p-4 sm:!p-5">
      <div className="flex items-start justify-between">
        <p className="eyebrow !tracking-[0.14em]">{label}</p>
        {icon && <span className="rounded-lg border border-line bg-panel2 p-1.5 text-muted transition group-hover:text-accent">{icon}</span>}
      </div>
      <p className="mt-3 font-display text-[1.9rem] font-semibold leading-none tracking-tight text-fg">{value}</p>
      {hint && <p className="faint mt-2 text-xs">{hint}</p>}
    </Panel>
  );
  return to ? <Link to={to} className="block">{inner}</Link> : inner;
};

export const Badge = ({ children, tone = 'neutral', className = '' }: { children: ReactNode; tone?: 'neutral' | 'accent' | 'cyan' | 'green' | 'amber' | 'rose'; className?: string }) => {
  const tones: Record<string, string> = {
    neutral: 'border-line text-muted bg-panel2/60',
    accent: 'border-accent/30 text-accent bg-accent/10',
    cyan: 'border-accent2/30 text-accent2 bg-accent2/10',
    green: 'border-emerald-400/30 text-emerald-300 bg-emerald-400/10',
    amber: 'border-amber-400/30 text-amber-300 bg-amber-400/10',
    rose: 'border-rose-400/30 text-rose-300 bg-rose-400/10',
  };
  return <span className={`chip ${tones[tone]} ${className}`}>{children}</span>;
};

export const Skeleton = () => (
  <div className="space-y-5" aria-busy="true" aria-label="Loading snapshot">
    <div className="skeleton h-9 w-64 rounded-lg" />
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{[0,1,2,3].map(i => <div key={i} className="skeleton h-28 rounded-2xl" />)}</div>
    <div className="grid gap-4 lg:grid-cols-3"><div className="skeleton h-72 rounded-2xl lg:col-span-2" /><div className="skeleton h-72 rounded-2xl" /></div>
  </div>
);

export const SourceLink = ({ href, children, className = '' }: { href: string; children: ReactNode; className?: string }) => (
  <a href={href} target="_blank" rel="noreferrer" className={`inline-flex items-center gap-1 text-accent2 underline-offset-4 hover:underline ${className}`}>{children}</a>
);
