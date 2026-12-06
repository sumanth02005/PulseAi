import { useEffect, useMemo, useState } from 'react';
import { Star, GitFork, ExternalLink, Search, TrendingUp } from 'lucide-react';
import { loadData, fmtDate } from '../lib/data';
import type { PulseData } from '../lib/types';
import { Panel, Empty, PageHead, Reveal, Badge, Skeleton } from '../components/ui';
import { Field, ChipButton, SectionTitle } from '../components/ui-extra';
import { BarRow, shortNum } from '../components/charts';

export default function GithubTrends() {
  const [d, setD] = useState<PulseData | null>(null);
  const [q, setQ] = useState('');
  const [lang, setLang] = useState('all');
  useEffect(() => { loadData().then(setD); }, []);
  const langs = useMemo(() => {
    const counts = new Map<string, number>();
    for (const r of d?.repos ?? []) if (r.language) counts.set(r.language, (counts.get(r.language) ?? 0) + 1);
    return ['all', ...[...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k]) => k)];
  }, [d]);
  const rows = (d?.repos ?? []).filter(r =>
    (lang === 'all' || r.language === lang) &&
    (r.full_name + r.description + r.topics.join(' ')).toLowerCase().includes(q.toLowerCase()));
  if (!d) return <Skeleton />;
  const withDelta = d.repos.some(r => r.star_delta_24h !== null);
  const top = d.repos.slice(0, 5);

  return (
    <div className="space-y-7">
      <PageHead eyebrow="Ecosystem radar" title="GitHub Trends" sub={withDelta ? 'Star deltas are computed from timestamped snapshots.' : 'Ranked by total stars. Daily growth appears once snapshot history exists — totals are never relabelled as growth.'} />
      {d.repos.length > 0 && (
        <Reveal>
          <Panel>
            <SectionTitle title="Top by stars" sub="Share of the leader's total" right={<Badge tone="cyan"><TrendingUp size={12} />{d.repos.length} tracked</Badge>} />
            <div className="space-y-2.5">
              {top.map((r, i) => <BarRow key={r.id} label={`${i + 1}. ${r.full_name.split('/')[1]}`} value={r.stars} max={top[0]?.stars ?? 1} tone={i % 2 ? 'cyan' : 'accent'} />)}
            </div>
          </Panel>
        </Reveal>
      )}
      <Panel className="!p-4">
        <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
          <Field label="Search repositories" htmlFor="gq">
            <div className="relative">
              <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint" aria-hidden />
              <input id="gq" value={q} onChange={e => setQ(e.target.value)} placeholder="Search repos, topics…" className="field !pl-9" />
            </div>
          </Field>
          <div>
            <p className="mb-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-faint">Language</p>
            <div className="flex flex-wrap gap-1.5">{langs.map(l => <ChipButton key={l} active={lang === l} onClick={() => setLang(l)}>{l === 'all' ? 'All' : l}</ChipButton>)}</div>
          </div>
        </div>
      </Panel>
      {rows.length === 0
        ? <Empty title="No repositories yet" body="Repository snapshots will appear after the next collection cycle against the GitHub API." />
        : <div className="grid gap-3 md:grid-cols-2">
            {rows.map((r, i) => (
              <Reveal key={r.id} delay={Math.min(i * 0.03, 0.18)}>
                <Panel hover className="h-full !p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2.5">
                      {r.owner_avatar
                        ? <img src={r.owner_avatar} alt="" loading="lazy" className="h-8 w-8 shrink-0 rounded-lg border border-line" />
                        : <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-line bg-panel2 text-muted"><GitFork size={14} /></span>}
                      <a href={r.url} target="_blank" rel="noreferrer" className="group inline-flex min-w-0 items-center gap-1 font-semibold text-fg hover:text-accent2">
                        <span className="truncate">{r.full_name}</span><ExternalLink size={12} className="shrink-0 opacity-0 transition group-hover:opacity-100" />
                      </a>
                    </div>
                    <span className="flex shrink-0 items-center gap-1 font-mono text-sm text-fg"><Star size={13} className="text-amber-300" />{shortNum(r.stars)}</span>
                  </div>
                  <p className="muted mt-2.5 line-clamp-2 text-sm leading-relaxed">{r.description || 'No description'}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    {r.language && <Badge tone="cyan">{r.language}</Badge>}
                    {r.topics.slice(0, 3).map(t => <Badge key={t}>{t}</Badge>)}
                  </div>
                  <div className="faint mt-3 flex items-center justify-between border-t border-line/60 pt-2.5 font-mono text-[10px]">
                    <span>Updated {fmtDate(r.updated_at)}</span>
                    {r.star_delta_24h !== null
                      ? <span className={r.star_delta_24h >= 0 ? 'text-emerald-300' : 'text-rose-300'}>{r.star_delta_24h >= 0 ? '+' : ''}{r.star_delta_24h}/24h</span>
                      : <span>growth pending history</span>}
                  </div>
                </Panel>
              </Reveal>
            ))}
          </div>}
    </div>
  );
}
