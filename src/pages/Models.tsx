import { useEffect, useMemo, useState } from 'react';
import { Search, ExternalLink, Cpu, CalendarDays, ShieldCheck } from 'lucide-react';
import { loadData, fmtDate, nd } from '../lib/data';
import type { PulseData } from '../lib/types';
import { Panel, Empty, PageHead, Reveal, Badge, Skeleton, SourceLink } from '../components/ui';
import { Field, ChipButton } from '../components/ui-extra';

export default function Models() {
  const [d, setD] = useState<PulseData | null>(null);
  const [q, setQ] = useState('');
  const [provider, setProvider] = useState('all');
  useEffect(() => { loadData().then(setD); }, []);
  const providers = useMemo(() => ['all', ...new Set((d?.models ?? []).map(m => m.provider))], [d]);
  const rows = (d?.models ?? []).filter(m =>
    (provider === 'all' || m.provider === provider) &&
    (m.name + m.provider + m.description).toLowerCase().includes(q.toLowerCase()));
  if (!d) return <Skeleton />;
  return (
    <div className="space-y-7">
      <PageHead eyebrow="Model intelligence" title="AI Model Explorer" sub="Unknown fields show “Not disclosed” — never guessed. Weights license and API availability are kept distinct." />
      <Panel className="!p-4">
        <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
          <Field label="Search models" htmlFor="mq">
            <div className="relative">
              <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint" aria-hidden />
              <input id="mq" value={q} onChange={e => setQ(e.target.value)} placeholder="Search models, providers…" className="field !pl-9" />
            </div>
          </Field>
          <div>
            <p className="mb-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-faint">Provider</p>
            <div className="flex flex-wrap gap-1.5">{providers.map(p => <ChipButton key={p} active={provider === p} onClick={() => setProvider(p)}>{p === 'all' ? 'All' : p}</ChipButton>)}</div>
          </div>
        </div>
      </Panel>
      {rows.length === 0
        ? <Empty title="No models match" body="No verified model records match this filter yet. Try clearing the search." />
        : <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {rows.map((m, i) => (
              <Reveal key={m.id} delay={Math.min(i * 0.04, 0.2)}>
                <Panel hover className="flex h-full flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-accent/25 bg-accent/10 font-display text-sm font-semibold text-accent">{m.name.slice(0, 2).toUpperCase()}</span>
                      <h2 className="card-title">{m.name}</h2>
                    </div>
                    <Badge tone="accent">{m.provider}</Badge>
                  </div>
                  <p className="muted mt-3 line-clamp-3 text-sm leading-relaxed">{m.description}</p>
                  <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 border-t border-line/60 pt-4 text-xs">
                    <dt className="faint flex items-center gap-1"><CalendarDays size={11} />Announced</dt><dd className="font-mono text-fg">{fmtDate(m.announcement_date)}</dd>
                    <dt className="faint">Released</dt><dd className="font-mono text-fg">{fmtDate(m.release_date)}</dd>
                    <dt className="faint flex items-center gap-1"><Cpu size={11} />Context</dt><dd className="font-mono text-fg">{m.context_tokens ? `${m.context_tokens.toLocaleString()}` : '—'}</dd>
                    <dt className="faint">Parameters</dt><dd className="truncate text-fg">{nd(m.total_parameters)}</dd>
                    <dt className="faint flex items-center gap-1"><ShieldCheck size={11} />License</dt><dd className="truncate text-fg">{nd(m.license)}</dd>
                    <dt className="faint">Checked</dt><dd className="font-mono text-fg">{fmtDate(m.last_checked_at)}</dd>
                  </dl>
                  {m.capabilities.length > 0 && <div className="mt-4 flex flex-wrap gap-1.5">{m.capabilities.map(c => <Badge key={c}>{c}</Badge>)}</div>}
                  {m.pricing.length > 0 && <p className="faint mt-3 font-mono text-[10px] leading-relaxed">{m.pricing.map(p => `${p.provider}: $${p.input_per_mtok_usd ?? '?'} in / $${p.output_per_mtok_usd ?? '?'} out per 1M`).join(' · ')}</p>}
                  <div className="mt-auto flex flex-wrap gap-x-3 gap-y-1 border-t border-line/60 pt-3 text-xs">
                    {m.sources.map((s, k) => <SourceLink key={k} href={s.url}>{s.name}<ExternalLink size={11} /></SourceLink>)}
                  </div>
                </Panel>
              </Reveal>
            ))}
          </div>}
    </div>
  );
}
