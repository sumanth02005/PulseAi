import { useEffect, useState } from 'react';
import { loadData, fmtWhen } from '../lib/data';
import type { PulseData } from '../lib/types';
import { Panel, Empty } from '../components/Layout';

const dot: Record<string, string> = { success: 'bg-emerald-400', failure: 'bg-rose-400', partial: 'bg-amber-400', running: 'bg-cyan-400', info: 'bg-slate-500' };
export default function Observatory() {
  const [d, setD] = useState<PulseData | null>(null);
  useEffect(() => { loadData().then(setD); }, []);
  if (!d) return <p className="text-slate-400">Loading…</p>;
  const last = d.activities[0];
  const stale = !last || (Date.now() - new Date(last.started_at).getTime() > 1000 * 60 * 60 * 6);
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-extrabold text-white">Agent Observatory</h1>
      <p className="text-sm text-slate-400 max-w-3xl">Public, sanitized evidence of autonomous work — task runs, tests, commits and deployments. No raw reasoning, prompts, or secrets are ever published here.</p>
      <Panel>
        <div className="flex flex-wrap items-center gap-3">
          <span className={`inline-block h-3 w-3 rounded-full ${stale ? 'bg-amber-400' : 'bg-emerald-400'}`} aria-hidden />
          <div>
            <div className="font-semibold text-white">{stale ? 'Status unknown / stale' : 'Agent active'}</div>
            <div className="text-xs text-slate-500">{last ? `Last check-in ${fmtWhen(last.started_at)}` : 'No check-in recorded yet'} · Evidence cutoff {fmtWhen(d.generated_at)}</div>
          </div>
        </div>
        <dl className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
          <div><dt className="text-slate-500 text-xs">Configured model</dt><dd className="text-slate-200">Hermes default via custom provider (OmniRoute) — <span className="text-slate-500">configuration, not independently verified</span></dd></div>
          <div><dt className="text-slate-500 text-xs">Orchestrator</dt><dd className="text-slate-200">Hermes Agent</dd></div>
          <div><dt className="text-slate-500 text-xs">Last successful update</dt><dd className="text-slate-200">{fmtWhen(d.last_successful_update_at)}</dd></div>
          <div><dt className="text-slate-500 text-xs">MCP usage counts</dt><dd className="text-slate-200">Unavailable — not reliably instrumented</dd></div>
        </dl>
      </Panel>

      <h2 className="text-xl font-bold text-white">Activity timeline</h2>
      {d.activities.length === 0
        ? <Empty title="No activity recorded yet" body="Execution evidence will appear here as pipeline runs complete. An honest empty state beats fabricated activity." />
        : <ol className="relative ml-2 border-l border-slate-800 pl-5 space-y-4">
            {d.activities.map(a => (
              <li key={a.id} className="relative">
                <span className={`absolute -left-[27px] top-1 h-2.5 w-2.5 rounded-full ${dot[a.status] ?? 'bg-slate-500'}`} aria-hidden />
                <Panel className="!p-4">
                  <div className="flex flex-wrap justify-between gap-2 text-xs text-slate-500">
                    <span className="font-medium text-slate-200 capitalize">{a.task_type} · {a.status}</span>
                    <span>{fmtWhen(a.started_at)}{a.finished_at ? ` → ${fmtWhen(a.finished_at)}` : ''}</span>
                  </div>
                  <p className="mt-1.5 text-sm text-slate-300">{a.action_summary}</p>
                  {a.evidence_links.length > 0 && <div className="mt-2 space-x-3 text-xs">{a.evidence_links.map((e, i) => <a key={i} href={e.url} target="_blank" rel="noreferrer" className="text-cyan-300 underline">{e.label}</a>)}</div>}
                </Panel>
              </li>
            ))}
          </ol>}
    </div>
  );
}
