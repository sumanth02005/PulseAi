import { useEffect, useState } from 'react';
import { loadData, fmtWhen } from '../lib/data';
import type { PulseData } from '../lib/types';
import { Panel, Empty } from '../components/Layout';

export default function Brief() {
  const [d, setD] = useState<PulseData | null>(null);
  useEffect(() => { loadData().then(setD); }, []);
  if (!d) return <p className="text-slate-400">Loading…</p>;
  if (d.briefs.length === 0) return <div className="space-y-5"><h1 className="text-3xl font-extrabold text-white">Daily Intelligence Brief</h1><Empty title="No brief published yet" body="The first evidence-based brief appears after a full collection cycle. Sections are never filled with invented developments." /></div>;
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-extrabold text-white">Daily Intelligence Brief</h1>
      {d.briefs.map(b => (
        <Panel key={b.id}>
          <div className="flex flex-wrap justify-between gap-2">
            <h2 className="font-bold text-white">{b.date}</h2>
            <span className="text-xs text-slate-500">Coverage {fmtWhen(b.coverage_start)} → {fmtWhen(b.coverage_end)} · Published {fmtWhen(b.published_at)}</span>
          </div>
          <ol className="mt-3 space-y-2.5">
            {b.highlights.map((h, i) => (
              <li key={i} className="text-sm text-slate-300"><span className="font-semibold text-slate-100">{i + 1}. {h.title}</span> — {h.why} <a className="text-cyan-300 underline" href={h.source_url} target="_blank" rel="noreferrer">source</a></li>
            ))}
          </ol>
          {b.trends.length > 0 && <div className="mt-4"><h3 className="text-sm font-semibold text-cyan-300">Emerging trends</h3><ul className="mt-1 list-disc pl-5 text-sm text-slate-300">{b.trends.map((t, i) => <li key={i}>{t}</li>)}</ul></div>}
          {b.verified_facts.length > 0 && <div className="mt-4"><h3 className="text-sm font-semibold text-emerald-300">Verified facts</h3><ul className="mt-1 list-disc pl-5 text-sm text-slate-400">{b.verified_facts.map((t, i) => <li key={i}>{t}</li>)}</ul></div>}
          {b.interpretation.length > 0 && <div className="mt-4"><h3 className="text-sm font-semibold text-amber-300">Agent interpretation</h3><ul className="mt-1 list-disc pl-5 text-sm text-slate-400">{b.interpretation.map((t, i) => <li key={i}>{t}</li>)}</ul></div>}
        </Panel>
      ))}
    </div>
  );
}
