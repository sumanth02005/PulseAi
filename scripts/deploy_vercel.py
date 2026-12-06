"""Deploy current dist/ to Vercel (upload missing files + create deployment).
Used by Hermes cron jobs to publish refreshed data. Token read from env
VERCEL_TOKEN or from the Hermes MCP token store (never printed)."""
import json, os, sys, urllib.request, urllib.error, base64, hashlib

TEAM = 'team_2bSniZCQc4zYPV2CxL4OAKxy'
PROJECT = 'prj_zh2KwpzSlxIzbc1aOzctDkV098Ws'
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
DIST = os.path.join(ROOT, 'dist')

def get_token():
    t = os.environ.get('VERCEL_TOKEN', '')
    if t: return t
    p = '/home/ubuntu/.hermes/mcp-tokens/vercel.json'
    return json.load(open(p))['access_token']

def api(method, url, body=None, headers=None, raw=None):
    h = {'Authorization': f'Bearer {get_token()}'}
    if headers: h.update(headers)
    data = raw if raw is not None else (json.dumps(body).encode() if body is not None else None)
    if body is not None: h['Content-Type'] = 'application/json'
    req = urllib.request.Request(url, data=data, headers=h, method=method)
    with urllib.request.urlopen(req, timeout=90) as r:
        return json.load(r)

def main():
    files = []
    for dp, _, fns in os.walk(DIST):
        for fn in fns:
            p = os.path.join(dp, fn)
            rel = os.path.relpath(p, DIST)
            data = open(p, 'rb').read()
            files.append({'file': rel, 'sha': hashlib.sha1(data).hexdigest(), 'size': len(data), '_path': p})
    body = {'name': 'pulse-ai', 'project': PROJECT, 'target': 'production',
            'files': [{'file': f['file'], 'sha': f['sha'], 'size': f['size']} for f in files],
            'projectSettings': {'framework': None, 'outputDirectory': '.'}}
    url = f'https://api.vercel.com/v13/deployments?teamId={TEAM}&forceNew=1&skipAutoDetectionConfirmation=1'
    try:
        resp = api('POST', url, body)
        print('DEPLOYED', resp.get('id'), resp.get('url'))
        return 0
    except urllib.error.HTTPError as e:
        payload = json.loads(e.read().decode())
        missing = payload.get('error', {}).get('missing', [])
        if not missing:
            print('deploy failed:', payload); return 1
        by_sha = {f['sha']: f for f in files}
        for sha in missing:
            f = by_sha[sha]
            data = open(f['_path'], 'rb').read()
            api('POST', f'https://api.vercel.com/v2/now/files?teamId={TEAM}', raw=data,
                headers={'x-vercel-digest': sha, 'Content-Type': 'application/octet-stream'})
            print('uploaded', f['file'])
        resp = api('POST', url, body)
        print('DEPLOYED', resp.get('id'), resp.get('url'))
        return 0

if __name__ == '__main__':
    sys.exit(main())
