# Installed skills — provenance (audited 2026-12-19)

| Skill(s) | Source | Commit | License |
|---|---|---|---|
| frontend-design | github.com/anthropics/skills | c82f95b | Apache-2.0 |
| impeccable | github.com/pbakaus/impeccable (plugin/skills/impeccable, v4.13.16) | 46fe6de | Apache-2.0 |
| writing-plans, executing-plans, subagent-driven-development, finishing-a-development-branch, requesting-code-review, systematic-debugging, test-driven-development, using-git-worktrees, verification-before-completion | github.com/obra/superpowers | 522986d | MIT |

Audit notes: no credential/env-secret access, no outbound network except
impeccable's launcher, which downloads its engine binary only from
github.com/pbakaus/impeccable/releases and verifies it against the pinned
engine-checksums.txt. Impeccable's auto-run hooks (SessionStart/PostToolUse/Stop)
were intentionally NOT installed. Superpowers scripts are local git/bash only.
