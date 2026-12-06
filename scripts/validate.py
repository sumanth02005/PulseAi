"""Validate candidate dataset; raise on schema violations. Also unit-testable helpers."""
REQUIRED = {
    'models': ['id','name','provider','description','capabilities','sources','last_checked_at'],
    'repos': ['id','full_name','url','stars','observed_at'],
    'articles': ['id','title','summary','source_name','url','published_at','collected_at'],
    'briefs': ['id','date','highlights','published_at'],
    'activities': ['id','run_id','task_type','started_at','status','action_summary'],
}
def validate(data):
    errors = []
    for section, fields in REQUIRED.items():
        seen = set()
        for i, rec in enumerate(data.get(section, [])):
            for f in fields:
                if f not in rec: errors.append(f"{section}[{i}] missing {f}")
            rid = rec.get('id')
            if rid in seen: errors.append(f"{section}[{i}] duplicate id {rid}")
            seen.add(rid)
            url = rec.get('url')
            if url and not str(url).startswith(('http://','https://')):
                errors.append(f"{section}[{i}] unsafe url {url}")
    return errors

def dedupe(records, key='id'):
    """Conservative dedupe by key, preserving order."""
    seen, out = set(), []
    for r in records:
        k = r.get(key)
        if k in seen: continue
        seen.add(k); out.append(r)
    return out
