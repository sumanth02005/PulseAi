"""Deterministic brief assembler: agent (Hermes) supplies highlights via JSON stdin,
this script validates + prepends. Keeps the LLM editorial step explicit and auditable."""
import json, sys, os
from datetime import datetime, timezone
ROOT = os.path.join(os.path.dirname(__file__), '..')
DATA = os.path.join(ROOT, 'public', 'data', 'pulse.json')
def now(): return datetime.now(timezone.utc).isoformat().replace('+00:00', 'Z')
def main():
    payload = json.load(sys.stdin)  # {highlights:[{title,why,source_url}], trends:[], verified_facts:[], interpretation:[], coverage_start, coverage_end}
    data = json.load(open(DATA))
    brief = {'id': 'brief-' + payload['date'], 'date': payload['date'],
             'coverage_start': payload['coverage_start'], 'coverage_end': payload['coverage_end'],
             'highlights': payload['highlights'], 'trends': payload.get('trends', []),
             'verified_facts': payload.get('verified_facts', []), 'interpretation': payload.get('interpretation', []),
             'sources': payload.get('sources', []), 'published_at': now()}
    data['briefs'] = [b for b in data.get('briefs', []) if b['id'] != brief['id']]
    data['briefs'].insert(0, brief)
    data['briefs'] = data['briefs'][:30]
    data['counts'] = {k: len(data.get(k, [])) for k in ('models','repos','articles','briefs','activities')}
    data['generated_at'] = now()
    tmp = DATA + '.tmp'; json.dump(data, open(tmp, 'w'), indent=1, ensure_ascii=False); os.replace(tmp, DATA)
    print(f"brief {brief['id']} published with {len(brief['highlights'])} highlights")
if __name__ == '__main__':
    main()
