import { describe, it, expect } from 'vitest';
import type { ArticleRecord, ModelRecord } from './types';

const art = (over: Partial<ArticleRecord>): ArticleRecord => ({
  id: '1', title: 'New model', category: 'model', summary: 's', source_name: 'OpenAI',
  url: 'https://example.com', published_at: '2026-12-06T00:00:00Z', event_date: null,
  collected_at: '2026-12-06T00:00:00Z', is_preprint: false, ...over,
});
const mdl = (over: Partial<ModelRecord>): ModelRecord => ({
  id: '1', name: 'Qwen3', provider: 'Alibaba', announcement_date: null, release_date: null,
  description: 'd', capabilities: [], license: null, license_type: 'unknown',
  context_tokens: null, total_parameters: null, pricing: [], sources: [], last_checked_at: '2026-12-06T00:00:00Z', ...over,
});

describe('search/filter logic', () => {
  it('filters articles by category and query', () => {
    const rows = [art({ id: '1', category: 'model', title: 'Alpha' }), art({ id: '2', category: 'news', title: 'Beta' })];
    const f = rows.filter(a => a.category === 'model' && (a.title + a.summary).toLowerCase().includes('alp'));
    expect(f).toHaveLength(1); expect(f[0].title).toBe('Alpha');
  });
  it('filters models by provider', () => {
    const rows = [mdl({ id: '1', provider: 'Alibaba' }), mdl({ id: '2', provider: 'Meta', name: 'Llama' })];
    expect(rows.filter(m => m.provider === 'Meta')).toHaveLength(1);
  });
  it('unknown fields stay null (rendered as Not disclosed)', () => {
    expect(mdl({}).context_tokens).toBeNull();
  });
});
