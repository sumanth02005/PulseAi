import { useEffect, useState } from 'react';
import { loadData, fmtDate } from '../lib/data';
import type { PulseData } from '../lib/types';
import { Panel, Empty } from '../components/Layout';

export default function GithubTrends() {
  const [d, setD] = useState<PulseData | null>(null);
  useEffect(() => { loadData().then(setD); }, []);
  if (!d) return <p className="text-slate-400">Loading…</p>;
  const withDelta = d.repos.some(r => r.star_delta_24h !== null);
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-extrabold text-white">GitHub Trends</h1>
      <p className="text-sm text-slate-400">{withDelta ? 'Star deltas are computed from timestamped snapshots.' : 'Ranked by total stars. Daily growth appears here once snapshot history exists — totals are never relabelled as growth.'}</p>
      {d.repos.length === 0
        ? <Empty title="No repositories yet" body="Repository snapshots will appear after the next collection cycle against the GitHub API." />
        : <div className="space-y-3">{d.repos.map((r, i) => (
          <Panel key={r.id} className="!p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <span className="text-slate-500 text-sm">{i + 1}. </span>
                <a href={r.url} target="_blank" rel="noreferrer" className="font-semibold text-cyan-300 hover:underline">{r.full_name}</a>
                <p className="mt-1 text-sm text-slate-400">{r.description || 'No description'}</p>
                <div className="mt-2 flex flex-wrap gap-1.5 text-[11px]">
                  {r.language && <span className="rounded-full bg-slate-800 px-2 py-0.5 text-slate-300">{r.language}</span>}
                  {r.topics.slice(0, 4).map(t => <span key={t} className="rounded-full border border-slate-700 px-2 py-0.5 text-slate-400">{t}</span>)}
                </div>
              </div>
              <div className="text-right text-sm">
                <div className="font-bold text-white">★ {r.stars.toLocaleString()}</div>
                {r.star_delta_24h !== null
                  ? <div className={r.star_delta_24h >= 0 ? 'text-emerald-300 text-xs' : 'text-rose-300 text-xs'}>{r.star_delta_24h >= 0 ? '+' : ''}{r.star_delta_24h} / 24h</div>
                  : <div className="text-[11px] text-slate-500">growth pending history</div>}
                <div className="text-[11px] text-slate-500">Updated {fmtDate(r.updated_at)}</div>
              </div>
            </div>
          </Panel>))}
        </div>}
    </div>
  );
}
