import { useEffect, useMemo, useState } from 'react';
import { loadData, fmtDate, nd } from '../lib/data';
import type { PulseData } from '../lib/types';
import { Panel, Empty } from '../components/Layout';

export default function Models() {
  const [d, setD] = useState<PulseData | null>(null);
  const [q, setQ] = useState(''); const [provider, setProvider] = useState('all');
  useEffect(() => { loadData().then(setD); }, []);
  const providers = useMemo(() => ['all', ...new Set((d?.models ?? []).map(m => m.provider))], [d]);
  const rows = (d?.models ?? []).filter(m =>
    (provider === 'all' || m.provider === provider) &&
    (m.name + m.provider + m.description).toLowerCase().includes(q.toLowerCase()));
  if (!d) return <p className="text-slate-400">Loading…</p>;
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-extrabold text-white">AI Model Explorer</h1>
      <p className="text-sm text-slate-400">Unknown fields show “Not disclosed” — never guessed. Weights license and API availability are kept distinct.</p>
      <div className="flex flex-wrap gap-2">
        <label className="sr-only" htmlFor="mq">Search models</label>
        <input id="mq" value={q} onChange={e => setQ(e.target.value)} placeholder="Search models, providers…" className="w-full sm:w-72 rounded-xl border border-slate-700 bg-[#0d1220] px-3 py-2 text-sm text-slate-100" />
        <label className="sr-only" htmlFor="mp">Provider</label>
        <select id="mp" value={provider} onChange={e => setProvider(e.target.value)} className="rounded-xl border border-slate-700 bg-[#0d1220] px-3 py-2 text-sm">
          {providers.map(p => <option key={p} value={p}>{p === 'all' ? 'All providers' : p}</option>)}
        </select>
      </div>
      {rows.length === 0
        ? <Empty title="No models match" body="No verified model records match this filter yet. Try clearing the search." />
        : <div className="grid gap-4 md:grid-cols-2">{rows.map(m => (
          <Panel key={m.id}>
            <div className="flex items-start justify-between gap-3">
              <h2 className="font-bold text-white">{m.name}</h2>
              <span className="rounded-full bg-violet-600/20 px-2 py-0.5 text-[11px] font-medium text-violet-200">{m.provider}</span>
            </div>
            <p className="mt-2 text-sm text-slate-400">{m.description}</p>
            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
              <dt className="text-slate-500">Announced</dt><dd className="text-slate-300">{fmtDate(m.announcement_date)}</dd>
              <dt className="text-slate-500">Released</dt><dd className="text-slate-300">{fmtDate(m.release_date)}</dd>
              <dt className="text-slate-500">Context</dt><dd className="text-slate-300">{m.context_tokens ? `${m.context_tokens.toLocaleString()} tokens` : 'Not disclosed'}</dd>
              <dt className="text-slate-500">Parameters</dt><dd className="text-slate-300">{nd(m.total_parameters)}</dd>
              <dt className="text-slate-500">License ({m.license_type})</dt><dd className="text-slate-300">{nd(m.license)}</dd>
              <dt className="text-slate-500">Checked</dt><dd className="text-slate-300">{fmtDate(m.last_checked_at)}</dd>
            </dl>
            {m.capabilities.length > 0 && <div className="mt-3 flex flex-wrap gap-1.5">{m.capabilities.map(c => <span key={c} className="rounded-full border border-slate-700 px-2 py-0.5 text-[11px] text-slate-300">{c}</span>)}</div>}
            {m.pricing.length > 0 && <p className="mt-3 text-xs text-slate-400">{m.pricing.map(p => `${p.provider}: ${p.input_per_mtok_usd ?? '?'} in / ${p.output_per_mtok_usd ?? '?'} out USD per 1M tokens (${fmtDate(p.checked_at)})`).join(' · ')}</p>}
            <div className="mt-3 space-x-3 text-xs">{m.sources.map((s, i) => <a key={i} href={s.url} target="_blank" rel="noreferrer" className="text-cyan-300 underline">{s.name}</a>)}</div>
          </Panel>))}
        </div>}
    </div>
  );
}
