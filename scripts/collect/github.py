"""Collect AI repos from GitHub REST search. Computes 24h delta from local snapshot."""
import json, os, sys
from datetime import datetime, timezone
import requests

def now(): return datetime.now(timezone.utc).isoformat().replace('+00:00', 'Z')

def collect(cfg):
    token = os.environ.get(cfg.get('token_env', 'GITHUB_TOKEN'), '')
    headers = {'Accept': 'application/vnd.github+json', 'User-Agent': 'pulseai-collector'}
    if token: headers['Authorization'] = f"Bearer {token}"
    seen = {}
    for s in cfg.get('searches', []):
        r = requests.get(cfg['api_base'] + '/search/repositories',
                         params={'q': s['query'], 'sort': 'stars', 'order': 'desc', 'per_page': s.get('limit', 10)},
                         headers=headers, timeout=30)
        r.raise_for_status()
        for it in r.json().get('items', []):
            rid = str(it['id'])
            if rid in seen: continue
            seen[rid] = {
                'id': rid, 'full_name': it['full_name'], 'description': it.get('description') or '',
                'url': it['html_url'], 'stars': it['stargazers_count'],
                'language': it.get('language'), 'topics': it.get('topics') or [],
                'updated_at': it.get('updated_at'), 'observed_at': now(),
                'star_delta_24h': None, 'forks': it.get('forks_count', 0),
                'owner_avatar': (it.get('owner') or {}).get('avatar_url'),
            }
    repos = sorted(seen.values(), key=lambda x: -x['stars'])
    # delta from previous snapshot if present
    snap = os.path.join(os.path.dirname(__file__), '..', '..', 'public', 'data', 'repo-history.json')
    try:
        hist = json.load(open(snap))
        for r in repos:
            prev = hist.get(r['id'])
            if prev and prev.get('stars_24h_ago') is not None:
                r['star_delta_24h'] = r['stars'] - prev['stars_24h_ago']
    except Exception:
        pass
    # write history (24h-ago anchor + current)
    hist_out = {}
    try: hist = json.load(open(snap))
    except Exception: hist = {}
    ts = datetime.now(timezone.utc).timestamp()
    for r in repos:
        h = hist.get(r['id'], {'points': []})
        h['points'] = [p for p in h.get('points', []) if ts - p['t'] < 48 * 3600]
        h['points'].append({'t': ts, 'stars': r['stars']})
        old = [p for p in h['points'] if ts - p['t'] >= 23 * 3600]
        h['stars_24h_ago'] = old[0]['stars'] if old else (h['points'][0]['stars'] if len(h['points']) > 1 and ts - h['points'][0]['t'] >= 23*3600 else None)
        hist_out[r['id']] = h
    for k, v in hist.items():
        if k not in hist_out: hist_out[k] = v
    json.dump(hist_out, open(snap, 'w'), indent=1)
    return repos

if __name__ == '__main__':
    import yaml
    cfg = yaml.safe_load(open('config/sources.yaml'))['github']
    print(json.dumps(collect(cfg), indent=1)[:2000])
