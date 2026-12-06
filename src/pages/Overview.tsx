import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { loadData, fmtWhen } from '../lib/data';
import type { PulseData } from '../lib/types';
import { Panel, Empty } from '../components/Layout';

export default function Overview() {
  const [d, setD] = useState<PulseData | null>(null);
  useEffect(() => { loadData().then(setD); }, []);
  if (!d) return <p className="text-slate-400">Loading verified snapshot…</p>;
  const has = d.counts.models + d.counts.repos + d.counts.articles > 0;
  const latestBrief = d.briefs[0];
  const topRepos = d.repos.slice(0, 5);
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl">Stay ahead of AI.</h1>
        <p className="mt-2 max-w-2xl text-slate-400">Verified AI ecosystem intelligence — models, repositories, research and news — collected, checked and published by an autonomous agent. Every figure links to its source.</p>
        <p className="mt-3 text-xs text-slate-500">Last verified update: <span className="text-cyan-300">{fmtWhen(d.last_successful_update_at)}</span> · Snapshot generated {fmtWhen(d.generated_at)}</p>
      </header>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {([['Models tracked', d.counts.models, '/models'], ['Repositories', d.counts.repos, '/github'], ['News & research', d.counts.articles, '/news'], ['Daily briefs', d.counts.briefs, '/brief']] as const).map(([label, n, to]) => (
          <Link key={label} to={to} className="rounded-2xl border border-slate-800 bg-[#0d1220] p-4 hover:border-violet-500">
            <div className="text-2xl font-bold text-white">{n}</div><div className="text-xs text-slate-400">{label}</div>
          </Link>
        ))}
      </div>

      {!has && <Empty title="No verified records yet" body="The collection pipeline has not published its first snapshot. This page will populate automatically once collectors run against live sources — nothing here is fabricated." />}

      {latestBrief && (
        <Panel>
          <div className="flex items-baseline justify-between"><h2 className="text-lg font-bold text-white">Latest intelligence brief</h2><span className="text-xs text-slate-500">{latestBrief.date}</span></div>
          <ul className="mt-3 space-y-2">
            {latestBrief.highlights.slice(0, 3).map((h, i) => (
              <li key={i} className="text-sm text-slate-300"><span className="font-medium text-slate-100">{h.title}</span> — {h.why} <a className="text-cyan-300 underline" href={h.source_url} target="_blank" rel="noreferrer">source</a></li>
            ))}
          </ul>
          <Link to="/brief" className="mt-3 inline-block text-sm text-violet-300 underline">Read the brief →</Link>
        </Panel>
      )}

      {topRepos.length > 0 && (
        <Panel>
          <h2 className="text-lg font-bold text-white">Popular AI repositories</h2>
          <p className="text-xs text-slate-500">Ranked by total stars. Star growth is only shown when computed from timestamped snapshots.</p>
          <ol className="mt-3 space-y-2">
            {topRepos.map((r, i) => (
              <li key={r.id} className="flex items-center justify-between gap-3 text-sm">
                <span className="text-slate-300"><span className="text-slate-500">{i + 1}.</span> <a className="font-medium text-cyan-300 hover:underline" href={r.url} target="_blank" rel="noreferrer">{r.full_name}</a></span>
                <span className="text-slate-400">★ {r.stars.toLocaleString()}{r.star_delta_24h !== null && <span className="text-emerald-300"> ({r.star_delta_24h >= 0 ? '+' : ''}{r.star_delta_24h}/24h)</span>}</span>
              </li>
            ))}
          </ol>
        </Panel>
      )}

      {d.sources_health.length > 0 && (
        <Panel>
          <h2 className="text-lg font-bold text-white">Source health</h2>
          <ul className="mt-2 grid gap-1 text-sm sm:grid-cols-2">
            {d.sources_health.map((s, i) => (
              <li key={i} className="flex justify-between text-slate-400"><span>{s.name}</span><span className={s.status === 'ok' ? 'text-emerald-300' : s.status === 'failed' ? 'text-rose-300' : 'text-amber-300'}>{s.status}</span></li>
            ))}
          </ul>
        </Panel>
      )}
    </div>
  );
}
