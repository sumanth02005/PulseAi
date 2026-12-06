import { useEffect, useMemo, useState } from 'react';
import { loadData, fmtDate } from '../lib/data';
import type { PulseData } from '../lib/types';
import { Panel, Empty } from '../components/Layout';

const cats = ['all', 'model', 'release', 'research', 'news'] as const;
export default function News() {
  const [d, setD] = useState<PulseData | null>(null);
  const [cat, setCat] = useState<string>('all'); const [q, setQ] = useState('');
  useEffect(() => { loadData().then(setD); }, []);
  const rows = useMemo(() => (d?.articles ?? []).filter(a =>
    (cat === 'all' || a.category === cat) &&
    (a.title + a.summary + a.source_name).toLowerCase().includes(q.toLowerCase())), [d, cat, q]);
  if (!d) return <p className="text-slate-400">Loading…</p>;
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-extrabold text-white">News &amp; Research</h1>
      <div className="flex flex-wrap gap-2">
        <label className="sr-only" htmlFor="nq">Search articles</label>
        <input id="nq" value={q} onChange={e => setQ(e.target.value)} placeholder="Search headlines…" className="w-full sm:w-72 rounded-xl border border-slate-700 bg-[#0d1220] px-3 py-2 text-sm text-slate-100" />
        {cats.map(c => <button key={c} onClick={() => setCat(c)} aria-pressed={cat === c} className={`rounded-full px-3 py-1.5 text-xs capitalize ${cat === c ? 'bg-violet-600 text-white' : 'border border-slate-700 text-slate-300'}`}>{c}</button>)}
      </div>
      {rows.length === 0
        ? <Empty title="Nothing here yet" body="Articles and papers will appear after the next verified collection cycle." />
        : <div className="space-y-3">{rows.map(a => (
          <Panel key={a.id} className="!p-4">
            <div className="flex flex-wrap gap-2 items-center text-[11px] text-slate-500">
              <span className="rounded-full bg-cyan-600/20 px-2 py-0.5 text-cyan-200 capitalize">{a.category}</span>
              {a.is_preprint && <span className="rounded-full bg-amber-600/20 px-2 py-0.5 text-amber-200">preprint</span>}
              <span>{a.source_name}</span><span>·</span><span>{fmtDate(a.published_at)}</span>
              {a.event_date && <><span>·</span><span>Event {fmtDate(a.event_date)}</span></>}
            </div>
            <a href={a.url} target="_blank" rel="noreferrer" className="mt-1.5 block font-semibold text-slate-100 hover:text-cyan-300">{a.title}</a>
            <p className="mt-1 text-sm text-slate-400">{a.summary}</p>
          </Panel>))}
        </div>}
    </div>
  );
}
