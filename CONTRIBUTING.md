# Contributing to Blix Trade

Thanks for stopping by. Every repo under [blixtrade](https://github.com/blixtrade) is small and zero-dependency (Node.js 20/22+ or Python 3.10+ stdlib only), so you can clone, test offline, and ship a PR in minutes.

## Setup

### JavaScript / Node.js repos

```bash
git clone https://github.com/<your-username>/<repo>.git
cd <repo>
npm test
```

No `npm install` and no API keys required for tests — all tests run offline against fixtures or mocked `fetch`.

### Python repos (`memecoin-api-python`)

```bash
git clone https://github.com/<your-username>/memecoin-api-python.git
cd memecoin-api-python
python -m unittest discover -s tests
```

## Picking an issue

1. Browse [`good first issue`](https://github.com/search?q=org%3Ablixtrade+is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22&type=issues) (small, 1–3 files) or [`help wanted`](https://github.com/search?q=org%3Ablixtrade+is%3Aissue+is%3Aopen+label%3A%22help+wanted%22&type=issues) (bigger features).
2. Comment on the issue to claim it so two contributors do not duplicate work.
3. Every issue names the exact files to change and has a **Done when** section. That is the definition of finished.

Have a new idea not listed in issues? Open an issue first so we can agree on scope before you spend time coding.

## Rules of the codebase

- **Zero runtime dependencies.** Stick to built-ins (`fetch`, `node:test`, `node:assert`, `WebSocket`, or Python stdlib `urllib`/`json`/`unittest`).
- **Offline tests only.** Never call live RPCs or `api.memecoinapi.com` inside default test suites; stub `globalThis.fetch` / `urlopen` instead.
- **Keep diffs focused.** One issue per PR.

## Pull requests

- Link the issue with `Fixes #<number>` in the PR body.
- Add or update an offline test covering the new behaviour or fix.
- Run `npm test` (or `python -m unittest`) before pushing.
- Paste real CLI output if your change affects terminal formatting.

By contributing, you agree your contribution is licensed under the repository's MIT License.
