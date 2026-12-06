"""Append a sanitized activity record (used by agent jobs)."""
import json, os, sys, uuid
from datetime import datetime, timezone
ROOT = os.path.join(os.path.dirname(__file__), '..')
DATA = os.path.join(ROOT, 'public', 'data', 'pulse.json')
def now(): return datetime.now(timezone.utc).isoformat().replace('+00:00', 'Z')
def log(task_type, status, summary, evidence=None):
    data = json.load(open(DATA)) if os.path.exists(DATA) else {'activities': [], 'briefs': [], 'models': [], 'repos': [], 'articles': [], 'sources_health': [], 'generated_at': now(), 'last_successful_update_at': None, 'counts': {}}
    # secret scrub (defense in depth)
    for bad in ('ghp_', 'gho_', 'github_pat_', 'sk-', 'Bearer '):
        if bad in summary: summary = summary.replace(bad, '[REDACTED]')
    rec = {'id': 'act-' + now()[:10] + '-' + uuid.uuid4().hex[:6], 'run_id': 'job-' + uuid.uuid4().hex[:8],
           'task_type': task_type, 'started_at': now(), 'finished_at': now(), 'status': status,
           'action_summary': summary[:500], 'evidence_links': evidence or [], 'metrics': None}
    data['activities'] = [rec] + data.get('activities', [])[:99]
    data['counts'] = {k: len(data.get(k, [])) for k in ('models','repos','articles','briefs','activities')}
    data['generated_at'] = now()
    tmp = DATA + '.tmp'; json.dump(data, open(tmp, 'w'), indent=1, ensure_ascii=False); os.replace(tmp, DATA)
    print('logged', rec['id'])
if __name__ == '__main__':
    log(sys.argv[1], sys.argv[2], sys.argv[3])
