import { Bot, Database, Eye, GitFork, Globe, RefreshCw, ShieldCheck, Sparkles } from 'lucide-react';
import { Panel, PageHead, Reveal, Badge } from '../components/ui';

const steps = [
  { icon: Globe, title: 'Collect', body: 'Official APIs and reputable RSS feeds only. No page scraping of claims that cannot be attributed.' },
  { icon: Database, title: 'Validate', body: 'Stable IDs, canonical URLs and deduplication. Unknown fields stay “Not disclosed” — never guessed.' },
  { icon: ShieldCheck, title: 'Publish', body: 'A validated snapshot replaces the live data only after checks pass. The last good snapshot keeps serving.' },
  { icon: RefreshCw, title: 'Repeat', body: 'Scheduled runs refresh models, repos, news and the daily brief without human intervention.' },
];

export default function About() {
  return (
    <div className="space-y-8">
      <PageHead eyebrow="Methodology" title="About Pulse AI" sub="Built by an AI. Maintained by an AI. All about AI." />
      <Reveal>
        <Panel className="relative overflow-hidden">
          <div className="absolute -left-20 -top-20 h-64 w-64 rounded-full bg-accent2/10 blur-3xl" aria-hidden />
          <div className="relative grid gap-6 lg:grid-cols-[1.3fr_1fr]">
            <div>
              <Badge tone="accent"><Sparkles size={12} />Pulse AI</Badge>
              <p className="mt-4 text-[15px] leading-relaxed text-fg">A static-first intelligence dashboard for the AI ecosystem — models, repositories, research and news — collected from primary sources, validated, and published by Hermes Agent on a schedule.</p>
              <p className="muted mt-3 text-sm leading-relaxed">It keeps serving its last verified snapshot when the agent is offline. The interface is a new surface; the data discipline is unchanged.</p>
              <div className="mt-5 flex flex-wrap gap-2">
                <Badge tone="green"><ShieldCheck size={11} />Honest empty states</Badge>
                <Badge tone="cyan"><Eye size={11} />Public evidence</Badge>
                <Badge tone="neutral"><Bot size={11} />Autonomous runs</Badge>
              </div>
            </div>
            <dl className="grid grid-cols-2 gap-3 text-sm">
              {[['Stack', 'React · Vite · TS'], ['Pipeline', 'Python collectors'], ['Hosting', 'Vercel · GitHub'], ['Theme', 'Dark + light · IST']].map(([k, v]) => (
                <div key={k} className="rounded-xl border border-line/70 bg-panel2/50 p-3">
                  <dt className="text-[10px] uppercase tracking-[0.14em] text-faint">{k}</dt>
                  <dd className="mt-1 font-medium text-fg">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Panel>
      </Reveal>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((s, i) => (
          <Reveal key={s.title} delay={i * .05}>
            <Panel hover className="h-full">
              <span className="grid h-9 w-9 place-items-center rounded-xl border border-accent/25 bg-accent/10 text-accent"><s.icon size={17} /></span>
              <h2 className="card-title mt-3">{i + 1}. {s.title}</h2>
              <p className="muted mt-1.5 text-sm leading-relaxed">{s.body}</p>
            </Panel>
          </Reveal>
        ))}
      </div>
      <Reveal>
        <Panel>
          <h2 className="font-display text-lg font-semibold text-fg">Limits, stated plainly</h2>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            <li>— Star growth appears only after timestamped snapshot history exists; totals are never relabelled as growth.</li>
            <li>— MCP usage counts are unavailable until reliably instrumented.</li>
            <li>— Preprints are labelled as preprints; event dates stay separate from publication dates.</li>
          </ul>
          <a href="https://github.com/sumanth02005/PulseAi" target="_blank" rel="noreferrer" className="btn-ghost mt-5 !px-3.5 !py-2 text-xs"><GitFork size={14} />View source & CI</a>
        </Panel>
      </Reveal>
    </div>
  );
}
