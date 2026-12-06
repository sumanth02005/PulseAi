import { useEffect, useMemo, useState } from 'react';
import { Search, ArrowUpRight, FileText } from 'lucide-react';
import { loadData, fmtDate } from '../lib/data';
import type { PulseData } from '../lib/types';
import { Panel, Empty, PageHead, Reveal, Badge, Skeleton } from '../components/ui';
import { Field, ChipButton } from '../components/ui-extra';

const cats = ['all', 'model', 'release', 'research', 'news'] as const;
const tone = { model: 'accent', release: 'green', research: 'cyan', news: 'neutral' } as const;

export default function News() {
  const [d, setD] = useState<PulseData | null>(null);
  const [cat, setCat] = useState<string>('all');
  const [q, setQ] = useState('');
  useEffect(() => { loadData().then(setD); }, []);
  const rows = useMemo(() => (d?.articles ?? []).filter(a =>
    (cat === 'all' || a.category === cat) &&
    (a.title + a.summary + a.source_name).toLowerCase().includes(q.toLowerCase())), [d, cat, q]);
  if (!d) return <Skeleton />;
  return (
    <div className="space-y-7">
      <PageHead eyebrow="Signal feed" title="News & Research" sub="Official blogs, verified announcements and reputable feeds. Preprints are labelled; event dates stay separate from publication dates." />
      <Panel className="!p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
          <Field label="Search headlines" htmlFor="nq" className="flex-1">
            <div className="relative">
              <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint" aria-hidden />
              <input id="nq" value={q} onChange={e => setQ(e.target.value)} placeholder="Search headlines, sources…" className="field !pl-9" />
            </div>
          </Field>
          <div>
            <p className="mb-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-faint">Category</p>
            <div className="flex flex-wrap gap-1.5">{cats.map(c => <ChipButton key={c} active={cat === c} onClick={() => setCat(c)} label={`Filter ${c}`}>{c}</ChipButton>)}</div>
          </div>
        </div>
      </Panel>
      {rows.length === 0
        ? <Empty title="Nothing here yet" body="Articles and papers will appear after the next verified collection cycle." />
        : <div className="space-y-3">
            {rows.map((a, i) => (
              <Reveal key={a.id} delay={Math.min(i * 0.02, 0.14)}>
                <Panel hover className="!p-4 sm:!p-5">
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <Badge tone={tone[a.category]}>{a.category}</Badge>
                    {a.is_preprint && <Badge tone="amber">preprint</Badge>}
                    <span className="text-muted">{a.source_name}</span>
                    <span className="faint">·</span>
                    <span className="font-mono text-faint">{fmtDate(a.published_at)}</span>
                    {a.event_date && <><span className="faint">·</span><span className="font-mono text-faint">Event {fmtDate(a.event_date)}</span></>}
                  </div>
                  <a href={a.url} target="_blank" rel="noreferrer" className="group mt-2.5 flex items-start gap-2">
                    <FileText size={16} className="mt-1 shrink-0 text-faint transition group-hover:text-accent2" aria-hidden />
                    <span className="font-display text-[17px] font-medium leading-snug text-fg transition group-hover:text-accent2">{a.title}</span>
                    <ArrowUpRight size={15} className="mt-1 shrink-0 text-faint opacity-0 transition group-hover:opacity-100" />
                  </a>
                  <p className="muted mt-2 line-clamp-2 text-sm leading-relaxed sm:pl-6">{a.summary}</p>
                </Panel>
              </Reveal>
            ))}
          </div>}
    </div>
  );
}
