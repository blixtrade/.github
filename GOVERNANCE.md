# Blix Trade Governance & Contributor Ladder

Blix Trade is an open-source multi-chain toolkit maintained by [@blixvip](https://github.com/blixvip) and community maintainers.

## Role Ladder

| Tier | Team | Criteria | Permissions |
|---|---|---|---|
| **Contributor** | `@blixtrade/contributors` | 1 merged PR on any Blix Trade repo | Org membership, Blix Trade profile badge, release notes credit |
| **Security / Rug Checkers** | `@blixtrade/rug-checkers` | Merged security/scanner PR on any rug checker | Triage across all 6 multi-chain rug checker repos |
| **Triage Lead** | `@blixtrade/triage-leads` | 2+ high-quality merged PRs across repos | Org-wide issue/PR triage (label, assign, review) |
| **Repo Maintainer** | Per-repo maintain | Sustained reviews, bug fixes & release ownership | Co-maintainer review & release sign-off |

## Engineering Principles

1. **Zero external runtime dependencies** wherever possible (Node.js 20/22+ built-ins or Python 3.10+ stdlib).
2. **Zero API keys required** for core multi-chain CLI & MCP scanners.
3. **Offline deterministic unit tests** in CI on every PR (no flaky live-network assertions in `npm test`).
4. **Honest outputs** — never fabricate security scores or hide RPC failures.
