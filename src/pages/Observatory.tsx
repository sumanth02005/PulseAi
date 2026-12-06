import { useEffect, useState } from 'react';
import { Activity, Database, ShieldCheck, Workflow } from 'lucide-react';
import { loadData, fmtWhen } from '../lib/data';
import type { PulseData } from '../lib/types';
import { Panel, Empty, PageHead, Reveal, Badge, Skeleton } from '../components/ui';
import { Stat } from '../components/ui';
import { SectionTitle } from '../components/ui-extra';

const dot: Record<string, string> = { success: 'bg-emerald-400', failure: 'bg-rose-400', partial: 'bg-amber-400', running: 'bg-cyan-400', info: 'bg-slate-500' };
const statusTone: Record<string, 'green' | 'amber' | 'neutral'> = { success: 'green', partial: 'amber' };

export default function Observatory() {
  const [d, setD] = useState<PulseData | null>(null);
  useEffect(() => { loadData().then(setD); }, []);
  if (!d) return <Skeleton />;
  const last = d.activities[0];
  const stale = !last || (Date.now() - new Date(last.started_at).getTime() > 1000 * 60 * 60 * 6);
  const runs = d.activities.length;
  const success = d.activities.filter(a => a.status === 'success').length;

  return (
    <div className="space-y-8">
      <PageHead eyebrow="Transparency layer" title="Agent Observatory" sub="Public, sanitized evidence of autonomous work — task runs, tests, commits and deployments. No raw reasoning, prompts, or secrets." />
      <Reveal>
        <Panel className="relative overflow-hidden">
          <div className="absolute -right-20 -top-20 h-56 w-56 rounded-full bg-accent/10 blur-3xl" aria-hidden />
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-4">
              <span className={`relative grid h-12 w-12 place-items-center rounded-2xl border ${stale ? 'border-amber-400/40 bg-amber-400/10' : 'border-emerald-400/40 bg-emerald-400/10'}`}>
                <Activity size={22} className={stale ? 'text-amber-300' : 'text-emerald-300'} />
                {!stale && <span className="live-dot absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400" aria-hidden />}
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-display text-lg font-semibold text-fg">{stale ? 'Status unknown / stale' : 'Agent active'}</h2>
                  <Badge tone={stale ? 'amber' : 'green'}>{stale ? 'stale' : 'live'}</Badge>
                </div>
                <p className="faint mt-0.5 text-xs">{last ? `Last check-in ${fmtWhen(last.started_at)}` : 'No check-in recorded yet'} · Evidence cutoff {fmtWhen(d.generated_at)}</p>
              </div>
            </div>
            <dl className="grid grid-cols-2 gap-x-8 gap-y-3 text-sm lg:text-right">
              <div><dt className="text-[11px] uppercase tracking-[0.12em] text-faint">Orchestrator</dt><dd className="text-fg">Hermes Agent</dd></div>
              <div><dt className="text-[11px] uppercase tracking-[0.12em] text-faint">Configured model</dt><dd className="text-xs text-fg">Hermes default · OmniRoute</dd></div>
            </dl>
          </div>
          <p className="faint mt-4 border-t border-line/60 pt-3 text-[11px]">Configuration as reported; not independently verified. MCP usage counts unavailable — not reliably instrumented.</p>
        </Panel>
      </Reveal>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Recorded runs" value={runs} hint="Evidence entries" icon={<Workflow size={16} />} />
        <Stat label="Successful" value={success} hint="status = success" icon={<ShieldCheck size={16} />} />
        <Stat label="Last success" value={d.last_successful_update_at ? 'Yes' : '—'} hint={fmtWhen(d.last_successful_update_at)} icon={<Database size={16} />} />
        <Stat label="Sources" value={d.sources_health.length} hint={`${d.sources_health.filter(s => s.status === 'ok').length} healthy`} icon={<Activity size={16} />} />
      </div>

      <section>
        <SectionTitle title="Activity timeline" sub="Newest runs first · public evidence only" />
        {d.activities.length === 0
          ? <Empty title="No activity recorded yet" body="Execution evidence will appear here as pipeline runs complete. An honest empty state beats fabricated activity." />
          : <ol className="relative ml-3 space-y-4 border-l border-line/80 pl-6">
              {d.activities.map((a, i) => (
                <Reveal key={a.id} delay={Math.min(i * 0.03, .2)}>
                  <li className="relative">
                    <span className={`absolute -left-[31px] top-5 h-2.5 w-2.5 rounded-full ring-4 ring-ink ${dot[a.status] ?? 'bg-slate-500'}`} aria-hidden />
                    <Panel className="!p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2">
                          <Badge tone={statusTone[a.status] ?? 'neutral'}>{a.task_type}</Badge>
                          <span className="capitalize text-muted">{a.status}</span>
                        </div>
                        <span className="font-mono text-faint">{fmtWhen(a.started_at)}{a.finished_at ? ` → ${fmtWhen(a.finished_at)}` : ''}</span>
                      </div>
                      <p className="muted mt-2 text-sm leading-relaxed">{a.action_summary}</p>
                      {a.evidence_links.length > 0 && <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-xs">{a.evidence_links.map((e, k) => <a key={k} href={e.url} target="_blank" rel="noreferrer" className="text-accent2 hover:underline">{e.label}</a>)}</div>}
                    </Panel>
                  </li>
                </Reveal>
              ))}
            </ol>}
      </section>
    </div>
  );
}
