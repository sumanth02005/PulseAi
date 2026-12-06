import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Boxes, GitFork, Newspaper, ScrollText, Sparkles, Activity, CheckCircle2, XCircle, MinusCircle } from 'lucide-react';
import { loadData, fmtWhen } from '../lib/data';
import type { PulseData } from '../lib/types';
import { Panel, Reveal, Stat, Badge, Skeleton } from '../components/ui';
import { ActivityChart, BarRow, shortNum } from '../components/charts';
import { SectionTitle, Meter } from '../components/ui-extra';

export default function Overview() {
  const [d, setD] = useState<PulseData | null>(null);
  useEffect(() => { loadData().then(setD); }, []);
  const series = useMemo(() => {
    if (!d) return { days: [] as string[], values: [] as number[] };
    const map = new Map<string, number>();
    for (const a of d.activities) {
      const k = new Date(a.started_at).toISOString().slice(0, 10);
      map.set(k, (map.get(k) ?? 0) + 1);
    }
    const days = [...map.keys()].sort().slice(-14);
    return { days, values: days.map(x => map.get(x) ?? 0) };
  }, [d]);
  if (!d) return <Skeleton />;

  const has = d.counts.models + d.counts.repos + d.counts.articles > 0;
  const brief = d.briefs[0];
  const topRepos = d.repos.slice(0, 6);
  const okSources = d.sources_health.filter(s => s.status === 'ok').length;
  const latest = d.activities[0];

  return (
    <div className="space-y-10">
      <Reveal>
        <section className="relative overflow-hidden rounded-[1.75rem] border border-line/70 px-6 py-10 sm:px-10 sm:py-14">
          <div className="absolute inset-0 -z-10 bg-gradient-to-br from-accent/15 via-transparent to-accent2/10" aria-hidden />
          <div className="absolute -right-24 -top-24 -z-10 h-72 w-72 rounded-full bg-accent/20 blur-3xl" aria-hidden />
          <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <p className="eyebrow"><span className="live-dot h-2 w-2 rounded-full bg-emerald-400" aria-hidden />Live intelligence surface</p>
              <h1 className="mt-4 font-display text-[2.6rem] font-semibold leading-[1.04] tracking-tight sm:text-6xl">
                <span className="text-gradient">Stay ahead of AI.</span>
              </h1>
              <p className="muted mt-4 max-w-xl text-[15px] leading-relaxed">
                Verified models, repositories, research and news — collected, checked and published by an autonomous agent. Every figure links to its source.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link to="/models" className="btn-primary">Explore models <ArrowUpRight size={16} /></Link>
                <Link to="/brief" className="btn-ghost">Read today's brief</Link>
              </div>
            </div>
            <div className="glass w-full max-w-sm rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <p className="eyebrow"><Activity size={13} />Pulse status</p>
                <Badge tone="green"><span className="live-dot h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden />online</Badge>
              </div>
              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex justify-between gap-3"><dt className="text-muted">Last verified</dt><dd className="font-mono text-xs text-fg">{fmtWhen(d.last_successful_update_at)}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-muted">Snapshot</dt><dd className="font-mono text-xs text-fg">{fmtWhen(d.generated_at)}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-muted">Sources healthy</dt><dd className="font-mono text-xs text-fg">{okSources}/{d.sources_health.length}</dd></div>
              </dl>
              <div className="mt-4 border-t border-line/60 pt-4">
                <Meter label="Source reliability" value={d.sources_health.length ? Math.round((okSources / d.sources_health.length) * 100) : 0} />
              </div>
              <p className="faint mt-3 truncate font-mono text-[10px]">last run: {latest?.task_type ?? 'none'} · {latest?.status ?? '—'}</p>
            </div>
          </div>
        </section>
      </Reveal>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Models tracked" value={d.counts.models} hint="Verified model records" icon={<Boxes size={16} />} to="/models" />
        <Stat label="Repositories" value={d.counts.repos} hint="Tracked AI projects" icon={<GitFork size={16} />} to="/github" />
        <Stat label="News & research" value={d.counts.articles} hint="Deduplicated articles" icon={<Newspaper size={16} />} to="/news" />
        <Stat label="Daily briefs" value={d.counts.briefs} hint="Evidence-based digests" icon={<ScrollText size={16} />} to="/brief" />
      </div>

      {!has && <Panel><p className="card-title">No verified records yet</p><p className="muted mt-1 text-sm">The collection pipeline has not published its first snapshot. This page populates automatically once collectors run — nothing here is fabricated.</p></Panel>}

      <div className="grid gap-4 lg:grid-cols-3">
        <Reveal className="lg:col-span-2">
          <Panel>
            <SectionTitle title="Agent activity" sub="Runs recorded per day (last 14 active days)" right={<Badge tone="accent"><Sparkles size={12} />autonomous</Badge>} />
            {series.values.length ? <ActivityChart values={series.values} /> : <p className="faint py-10 text-center text-sm">No activity recorded yet.</p>}
            <div className="mt-4 flex items-center justify-between border-t border-line/60 pt-3 text-xs">
              <span className="faint font-mono">{series.days[0] ?? '—'} → {series.days.at(-1) ?? '—'}</span>
              <Link to="/observatory" className="inline-flex items-center gap-1 text-accent2 hover:underline">Open observatory <ArrowUpRight size={13} /></Link>
            </div>
          </Panel>
        </Reveal>
        <Reveal delay={0.06}>
          <Panel className="h-full">
            <SectionTitle title="Latest brief" sub={brief ? brief.date : 'No brief yet'} right={<Link to="/brief" className="text-xs text-accent2 hover:underline">Read all</Link>} />
            {brief ? (
              <ul className="space-y-3">
                {brief.highlights.slice(0, 4).map((h, i) => (
                  <li key={i} className="border-l-2 border-accent/40 pl-3 text-sm">
                    <p className="font-medium leading-snug text-fg">{h.title}</p>
                    <p className="muted mt-1 line-clamp-2 text-xs leading-relaxed">{h.why}</p>
                  </li>
                ))}
              </ul>
            ) : <p className="faint py-8 text-center text-sm">The first evidence-based brief appears after a full collection cycle.</p>}
          </Panel>
        </Reveal>
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <Reveal className="lg:col-span-3">
          <Panel>
            <SectionTitle title="Popular AI repositories" sub="Ranked by total stars · growth only from timestamped snapshots" right={<Link to="/github" className="text-xs text-accent2 hover:underline">View all</Link>} />
            <div className="space-y-3">
              {topRepos.map((r, i) => (
                <BarRow key={r.id} label={`${i + 1}. ${r.full_name.split('/')[1] ?? r.full_name}`} value={r.stars} max={topRepos[0]?.stars ?? 1} tone={i % 2 ? 'cyan' : 'accent'} />
              ))}
            </div>
          </Panel>
        </Reveal>
        <Reveal className="lg:col-span-2" delay={0.06}>
          <Panel className="h-full">
            <SectionTitle title="Source health" sub="Live collector status" right={<Badge tone={okSources === d.sources_health.length ? 'green' : 'amber'}>{okSources}/{d.sources_health.length}</Badge>} />
            <ul className="divide-line">
              {d.sources_health.map((s, i) => (
                <li key={i} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <span className="flex min-w-0 items-center gap-2 text-muted">
                    {s.status === 'ok' ? <CheckCircle2 size={14} className="shrink-0 text-emerald-400" /> : s.status === 'failed' ? <XCircle size={14} className="shrink-0 text-rose-400" /> : <MinusCircle size={14} className="shrink-0 text-amber-400" />}
                    <span className="truncate">{s.name}</span>
                  </span>
                  <span className={`font-mono text-[11px] ${s.status === 'ok' ? 'text-emerald-300' : s.status === 'failed' ? 'text-rose-300' : 'text-amber-300'}`}>{s.status}</span>
                </li>
              ))}
            </ul>
            <p className="faint mt-3 border-t border-line/60 pt-3 text-[11px]">{shortNum(d.counts.repos)} repos · {shortNum(d.counts.articles)} articles tracked</p>
          </Panel>
        </Reveal>
      </div>
    </div>
  );
}
