"""Collect articles from configured RSS feeds + arXiv API."""
import hashlib, re
from datetime import datetime, timezone
import feedparser, requests

def now(): return datetime.now(timezone.utc).isoformat().replace('+00:00', 'Z')
def soup_text(s, n=320):
    s = re.sub(r'<[^>]+>', ' ', s or '')
    s = re.sub(r'\s+', ' ', s).strip()
    return s[:n]

def collect(feeds):
    out, health = [], []
    for f in feeds:
        try:
            if f.get('format') == 'arxiv':
                r = requests.get(f['url'], headers={'User-Agent': 'pulseai/1.0'}, timeout=30)
                r.raise_for_status()
                entries = feedparser.parse(r.text).entries
            else:
                entries = feedparser.parse(f['url']).entries
            for e in entries[:12]:
                link = e.get('link', '')
                if not link.startswith(('http://', 'https://')): continue
                aid = hashlib.sha1(link.encode()).hexdigest()[:16]
                pub = None
                for k in ('published_parsed', 'updated_parsed'):
                    if e.get(k):
                        pub = datetime(*e[k][:6], tzinfo=timezone.utc).isoformat().replace('+00:00', 'Z'); break
                out.append({
                    'id': aid, 'title': e.get('title', 'Untitled').strip(),
                    'category': f.get('category', 'news'),
                    'summary': soup_text(e.get('summary', '')),
                    'source_name': f['name'], 'url': link,
                    'published_at': pub or now(), 'event_date': None,
                    'collected_at': now(),
                    'is_preprint': f.get('format') == 'arxiv',
                })
            health.append({'name': f['name'], 'status': 'ok', 'detail': f"{len(entries)} entries", 'checked_at': now()})
        except Exception as ex:
            health.append({'name': f['name'], 'status': 'failed', 'detail': str(ex)[:120], 'checked_at': now()})
    # dedupe by url
    seen, dedup = set(), []
    for a in out:
        if a['url'] in seen: continue
        seen.add(a['url']); dedup.append(a)
    dedup.sort(key=lambda x: x['published_at'], reverse=True)
    return dedup[:40], health

if __name__ == '__main__':
    import yaml, json
    cfg = yaml.safe_load(open('config/sources.yaml'))['news_feeds']
    arts, health = collect(cfg)
    print(json.dumps({'articles': len(arts), 'health': health}, indent=1))
