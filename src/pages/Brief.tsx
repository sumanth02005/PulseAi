import { useEffect, useState } from 'react';
import { ArrowUpRight, CalendarRange, CheckCircle2, Lightbulb, TrendingUp } from 'lucide-react';
import { loadData, fmtWhen } from '../lib/data';
import type { PulseData } from '../lib/types';
import { Panel, Empty, PageHead, Reveal, Badge, Skeleton } from '../components/ui';

export default function Brief() {
  const [d, setD] = useState<PulseData | null>(null);
  useEffect(() => { loadData().then(setD); }, []);
  if (!d) return <Skeleton />;
  return (
    <div className="space-y-7">
      <PageHead eyebrow="Daily digest" title="Daily Intelligence Brief" sub="Every development carries a source. Interpretation is labelled as interpretation, never presented as fact." />
      {d.briefs.length === 0
        ? <Empty title="No brief published yet" body="The first evidence-based brief appears after a full collection cycle. Sections are never filled with invented developments." />
        : <div className="space-y-6">
            {d.briefs.map((b, bi) => (
              <Reveal key={b.id} delay={Math.min(bi * 0.05, .15)}>
                <Panel className="!p-0 overflow-hidden">
                  <div className="flex flex-col gap-3 border-b border-line/70 bg-gradient-to-r from-accent/10 via-transparent to-accent2/5 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                    <div>
                      <p className="eyebrow"><CalendarRange size={12} />Brief</p>
                      <h2 className="mt-1 font-display text-xl font-semibold text-fg">{b.date}</h2>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <Badge tone="accent">{b.highlights.length} highlights</Badge>
                      <Badge tone="green">{b.verified_facts.length} verified facts</Badge>
                    </div>
                  </div>
                  <div className="space-y-6 p-5 sm:p-6">
                    <ol className="space-y-4">
                      {b.highlights.map((h, i) => (
                        <li key={i} className="flex gap-3.5">
                          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-accent/25 bg-accent/10 font-mono text-xs text-accent">{String(i + 1).padStart(2, '0')}</span>
                          <div>
                            <p className="text-sm font-semibold leading-snug text-fg">{h.title}</p>
                            <p className="muted mt-1 text-sm leading-relaxed">{h.why}</p>
                            <a href={h.source_url} target="_blank" rel="noreferrer" className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-accent2 hover:underline">Source <ArrowUpRight size={12} /></a>
                          </div>
                        </li>
                      ))}
                    </ol>
                    <div className="grid gap-4 md:grid-cols-3">
                      {b.trends.length > 0 && <section className="rounded-xl border border-line/70 bg-panel2/50 p-4">
                        <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-accent2"><TrendingUp size={13} />Emerging trends</h3>
                        <ul className="mt-2.5 space-y-2 text-sm text-muted">{b.trends.map((t, i) => <li key={i} className="leading-relaxed">— {t}</li>)}</ul>
                      </section>}
                      {b.verified_facts.length > 0 && <section className="rounded-xl border border-line/70 bg-panel2/50 p-4">
                        <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-emerald-300"><CheckCircle2 size={13} />Verified facts</h3>
                        <ul className="mt-2.5 space-y-2 text-sm text-muted">{b.verified_facts.map((t, i) => <li key={i} className="leading-relaxed">— {t}</li>)}</ul>
                      </section>}
                      {b.interpretation.length > 0 && <section className="rounded-xl border border-line/70 bg-panel2/50 p-4">
                        <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-amber-300"><Lightbulb size={13} />Interpretation</h3>
                        <ul className="mt-2.5 space-y-2 text-sm text-muted">{b.interpretation.map((t, i) => <li key={i} className="leading-relaxed">— {t}</li>)}</ul>
                      </section>}
                    </div>
                    <p className="faint border-t border-line/60 pt-3 font-mono text-[10px]">Coverage {fmtWhen(b.coverage_start)} → {fmtWhen(b.coverage_end)} · Published {fmtWhen(b.published_at)}</p>
                  </div>
                </Panel>
              </Reveal>
            ))}
          </div>}
    </div>
  );
}
