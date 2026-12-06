import { Panel } from '../components/Layout';
export default function About() {
  return (
    <div className="space-y-5 max-w-3xl">
      <h1 className="text-3xl font-extrabold text-white">About Pulse AI</h1>
      <Panel>
        <p className="text-slate-300 text-sm leading-relaxed"><strong className="text-white">Pulse AI</strong> is a static-first intelligence dashboard for the AI ecosystem — models, repositories, research and news — collected from primary sources, validated, and published by Hermes Agent on a schedule. It keeps serving its last verified snapshot when the agent is offline.</p>
        <ul className="mt-4 list-disc pl-5 text-sm text-slate-400 space-y-1.5">
          <li><strong className="text-slate-200">Methodology:</strong> official APIs and reputable RSS only; deduplication by stable ID; unknown fields shown as “Not disclosed”, never guessed.</li>
          <li><strong className="text-slate-200">Transparency:</strong> the Agent Observatory publishes sanitized evidence of runs, tests and deployments.</li>
          <li><strong className="text-slate-200">Limits:</strong> star growth needs timestamped history; MCP usage counts are unavailable until reliably instrumented; preprints are labelled as such.</li>
        </ul>
        <p className="mt-4 text-sm text-slate-400">Tagline: Built by an AI. Maintained by an AI. All about AI.</p>
      </Panel>
    </div>
  );
}
