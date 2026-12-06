export interface ModelRecord {
  id: string; name: string; provider: string;
  announcement_date: string | null; release_date: string | null;
  description: string; capabilities: string[];
  license: string | null; license_type: 'weights' | 'api' | 'unknown';
  context_tokens: number | null; total_parameters: string | null;
  pricing: { unit: string; input_per_mtok_usd: number | null; output_per_mtok_usd: number | null; provider: string; checked_at: string }[];
  sources: { name: string; url: string; retrieved_at: string }[];
  last_checked_at: string;
}
export interface RepoRecord {
  id: string; full_name: string; description: string; url: string;
  stars: number; language: string | null; topics: string[];
  updated_at: string; observed_at: string; star_delta_24h: number | null;
  forks: number; owner_avatar: string | null;
}
export interface ArticleRecord {
  id: string; title: string; category: 'model' | 'research' | 'news' | 'release';
  summary: string; source_name: string; url: string;
  published_at: string; event_date: string | null; collected_at: string;
  is_preprint: boolean;
}
export interface Brief {
  id: string; date: string; coverage_start: string; coverage_end: string;
  highlights: { title: string; why: string; source_url: string }[];
  trends: string[];
  verified_facts: string[]; interpretation: string[];
  sources: { name: string; url: string }[];
  published_at: string;
}
export interface ActivityRecord {
  id: string; run_id: string; task_type: string;
  started_at: string; finished_at: string | null;
  status: 'success' | 'failure' | 'partial' | 'running' | 'info';
  action_summary: string; evidence_links: { label: string; url: string }[];
  metrics: Record<string, unknown> | null;
}
export interface PulseData {
  generated_at: string;
  last_successful_update_at: string | null;
  counts: { models: number; repos: number; articles: number; briefs: number; activities: number };
  models: ModelRecord[]; repos: RepoRecord[]; articles: ArticleRecord[];
  briefs: Brief[]; activities: ActivityRecord[];
  sources_health: { name: string; status: 'ok' | 'failed' | 'skipped'; detail: string; checked_at: string }[];
}
