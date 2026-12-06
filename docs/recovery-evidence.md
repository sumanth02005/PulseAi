# Recovery demo evidence (controlled, 2026-12-06)

- **Fault introduced:** Models-page search predicate replaced with `true` (search disabled).
- **Detection:** `npx playwright test -g "models page search"` → 1 failed (Llama 4 heading still visible after typing "qwen").
- **Diagnosis:** filter predicate regression in `src/pages/Models.tsx`.
- **Fix:** restored the predicate. Re-run → 1 passed.
- **Full suite after fix:** Playwright 9/9, Vitest 3/3, pipeline tests 4/4, production build OK.
- This was a deliberate local exercise on a preview-quality build, never production. Distinguished from real incidents.
