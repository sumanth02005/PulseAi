"""Lightweight HTTP health check of the live site (agent: run every 30m via cron script wrapper)."""
import json, os, sys
import requests
URL = os.environ.get('PULSEAI_URL', '')
if not URL:
    print('PULSEAI_URL not set — health check skipped (no deployment yet)'); sys.exit(0)
try:
    r = requests.get(URL, timeout=15)
    print(f"health {r.status_code} {URL}")
    sys.exit(0 if r.status_code == 200 else 1)
except Exception as e:
    print(f"health FAILED {URL}: {e}"); sys.exit(1)
