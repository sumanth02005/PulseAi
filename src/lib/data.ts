import type { PulseData } from './types';

const empty: PulseData = {
  generated_at: new Date(0).toISOString(),
  last_successful_update_at: null,
  counts: { models: 0, repos: 0, articles: 0, briefs: 0, activities: 0 },
  models: [], repos: [], articles: [], briefs: [], activities: [], sources_health: [],
};

export async function loadData(): Promise<PulseData> {
  try {
    const r = await fetch('/data/pulse.json', { cache: 'no-cache' });
    if (!r.ok) return empty;
    const j = await r.json();
    return { ...empty, ...j };
  } catch { return empty; }
}
export const fmtDate = (iso: string | null) => iso ? new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' }) + ' IST' : 'Not disclosed';
export const fmtWhen = (iso: string | null) => iso ? new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' }) + ' IST' : '—';
export const nd = (v: string | number | null | undefined) => (v === null || v === undefined || v === '') ? 'Not disclosed' : String(v);
