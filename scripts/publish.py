"""Orchestrate one collection cycle: collect -> validate -> atomic publish.
Preserves last-known-good on partial/total failure. Logs a sanitized activity.
Usage: .venv/bin/python scripts/publish.py [--brief]
"""
import json, os, sys, uuid
from datetime import datetime, timezone
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'collect'))
sys.path.insert(0, os.path.dirname(__file__))
import yaml
from github import collect as collect_github
from news import collect as collect_news
from validate import validate, dedupe

ROOT = os.path.join(os.path.dirname(__file__), '..')
DATA = os.path.join(ROOT, 'public', 'data', 'pulse.json')
LOCK = os.path.join(ROOT, 'public', 'data', '.publish.lock')

def now(): return datetime.now(timezone.utc).isoformat().replace('+00:00', 'Z')
def load_existing():
    try: return json.load(open(DATA))
    except Exception: return None

def atomic_write(path, obj):
    tmp = path + '.tmp'
    json.dump(obj, open(tmp, 'w'), indent=1, ensure_ascii=False)
    os.replace(tmp, path)

def main():
    if os.path.exists(LOCK):
        print('LOCKED: another publish in progress'); return 2
    open(LOCK, 'w').write(str(os.getpid()))
    started = now()
    cfg = yaml.safe_load(open(os.path.join(ROOT, 'config', 'sources.yaml')))
    existing = load_existing()
    health, repos, articles = [], [], []
    try:
        repos = collect_github(cfg['github'])
        health.append({'name': 'GitHub API', 'status': 'ok', 'detail': f"{len(repos)} repos", 'checked_at': now()})
    except Exception as e:
        health.append({'name': 'GitHub API', 'status': 'failed', 'detail': str(e)[:150], 'checked_at': now()})
        repos = (existing or {}).get('repos', [])
    try:
        articles, nh = collect_news(cfg['news_feeds'])
        health += nh
    except Exception as e:
        health.append({'name': 'News feeds', 'status': 'failed', 'detail': str(e)[:150], 'checked_at': now()})
        articles = (existing or {}).get('articles', [])
    models = cfg.get('models', {}).get('curated', [])
    for m in models:
        m['last_checked_at'] = now()
    data = {
        'generated_at': now(),
        'last_successful_update_at': now() if (repos or articles) else (existing or {}).get('last_successful_update_at'),
        'counts': {}, 'models': dedupe(models), 'repos': dedupe(repos),
        'articles': dedupe(articles), 'briefs': (existing or {}).get('briefs', []),
        'activities': (existing or {}).get('activities', []),
        'sources_health': health,
    }
    errs = validate(data)
    if errs:
        print('VALIDATION FAILED:', errs[:10]); 
        act = {'id': 'act-' + now()[:10] + '-' + uuid.uuid4().hex[:6], 'run_id': 'publish-' + uuid.uuid4().hex[:8],
               'task_type': 'collection', 'started_at': started, 'finished_at': now(), 'status': 'failure',
               'action_summary': 'Collection cycle failed validation; last-known-good dataset preserved.', 'evidence_links': [], 'metrics': {'errors': errs[:5]}}
        data2 = existing or data
        data2['activities'] = [act] + data2.get('activities', [])[:99]
        atomic_write(DATA, data2)
        os.remove(LOCK); return 1
    data['counts'] = {k: len(data[k]) for k in ('models','repos','articles','briefs','activities')}
    # brief generation is agent-driven (see scripts/make_brief.py stub + orchestrator) — preserved here
    if '--brief' in sys.argv and (existing or {}).get('briefs'):
        pass  # handled by agent cron job writing briefs via log_activity
    act = {'id': 'act-' + now()[:10] + '-' + uuid.uuid4().hex[:6], 'run_id': 'publish-' + uuid.uuid4().hex[:8],
           'task_type': 'collection', 'started_at': started, 'finished_at': now(),
           'status': 'success' if all(h['status'] == 'ok' for h in health) else 'partial',
           'action_summary': f"Collected {len(repos)} repos, {len(articles)} articles, {len(models)} curated models. Health: " +
                             ', '.join(f"{h['name']}={h['status']}" for h in health),
           'evidence_links': [{'label': 'GitHub API', 'url': 'https://api.github.com'}],
           'metrics': {'repos': len(repos), 'articles': len(articles), 'models': len(models)}}
    data['activities'] = [act] + data['activities'][:99]
    data['counts']['activities'] = len(data['activities'])
    atomic_write(DATA, data)
    os.remove(LOCK)
    print(f"PUBLISHED repos={len(repos)} articles={len(articles)} models={len(models)} at {data['generated_at']}")
    return 0

if __name__ == '__main__':
    sys.exit(main())
