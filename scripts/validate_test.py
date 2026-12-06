import sys; sys.path.insert(0, 'scripts')
from validate import validate, dedupe

def test_missing_field_caught():
    errs = validate({'models': [{'id': 'x'}], 'repos': [], 'articles': [], 'briefs': [], 'activities': []})
    assert any('missing' in e for e in errs), errs

def test_duplicate_caught():
    errs = validate({'models': [], 'repos': [{'id':'1','full_name':'a','url':'https://x','stars':1,'observed_at':'t'},{'id':'1','full_name':'b','url':'https://y','stars':2,'observed_at':'t'}], 'articles': [], 'briefs': [], 'activities': []})
    assert any('duplicate' in e for e in errs), errs

def test_unsafe_url_caught():
    errs = validate({'models': [], 'repos': [{'id':'1','full_name':'a','url':'javascript:alert(1)','stars':1,'observed_at':'t'}], 'articles': [], 'briefs': [], 'activities': []})
    assert any('unsafe' in e for e in errs), errs

def test_dedupe_preserves_order():
    assert [r['id'] for r in dedupe([{'id':'a'},{'id':'b'},{'id':'a'}])] == ['a','b']

if __name__ == '__main__':
    for f in [test_missing_field_caught, test_duplicate_caught, test_unsafe_url_caught, test_dedupe_preserves_order]:
        f(); print('PASS', f.__name__)
    print('ALL PIPELINE TESTS PASSED')
