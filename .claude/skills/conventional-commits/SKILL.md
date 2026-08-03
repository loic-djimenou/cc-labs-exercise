---
name: conventional-commits
description: Commit message format and commit workflow for this repo. Use this skill whenever creating a git commit, amending a commit message, writing a PR title, or when a commit is rejected by the conventional-commit hook.
---

# Conventional Commits

Every commit in this repo follows the [Conventional Commits](https://www.conventionalcommits.org/) spec. This is enforced by hooks, not honour system — see the Enforcement section below.

## Format

```
<type>(<scope>)?!?: <description>

[optional body]

[optional footer(s)]
```

Only `<type>`, the colon-space, and `<description>` are required.

## Types

| Type | Use for | SemVer |
|---|---|---|
| `feat` | A new user-facing capability | MINOR |
| `fix` | A bug fix | PATCH |
| `docs` | Documentation only | — |
| `style` | Whitespace, formatting, semicolons. **Not** visual design | — |
| `refactor` | Behaviour-preserving restructuring | — |
| `perf` | A change that improves performance | — |
| `test` | Adding or correcting tests | — |
| `build` | Build system, bundler, or dependency changes | — |
| `ci` | CI configuration and scripts | — |
| `chore` | Maintenance that fits nothing above | — |
| `revert` | Reverting a previous commit | — |

Two traps specific to this project:

- **`style` is not CSS.** A change to how the UI *looks* is `feat` (new appearance) or `fix` (broken appearance). `style` is reserved for formatting that a linter would make.
- **Adding a mock data field** in `server/data/*.json` plus its Pydantic model is `feat` if the frontend surfaces it, `chore` if it is groundwork.

## Scopes

Scope is optional but strongly preferred — it is the fastest signal in `git log --oneline`. Use the narrowest one that is still true.

| Scope | Covers |
|---|---|
| `client` | Anything under `client/src/` when no narrower scope fits |
| `dashboard`, `inventory`, `orders`, `spending`, `demand`, `reports` | A single view in `client/src/views/` |
| `filters` | `useFilters.js` + `FilterBar.vue` |
| `i18n` | `useI18n.js` + `client/src/locales/` |
| `theme` | `styles/theme.css`, `useTheme.js`, `ThemeToggle.vue` |
| `server` | `server/main.py`, endpoints, Pydantic models |
| `data` | `server/data/*.json`, `mock_data.py` |
| `tests` | `tests/backend/`, frontend tests |
| `deps` | Dependency bumps in `package.json` / `pyproject.toml` |
| `claude` | `.claude/` skills, hooks, agents, settings |

Lowercase; `.`, `-`, `_`, `/` are allowed inside. Omit the parentheses entirely rather than leaving them empty.

## Description

- **Imperative mood** — "add dark mode toggle", not "added" or "adds". The test: it should complete the sentence *"this commit will ___"*.
- **Lowercase first letter**, no trailing period.
- **Subject line ≤ 72 characters** including the type and scope.
- Say what changes for a reader of the code, not which files moved.

```
feat(theme): add dark mode with persisted toggle
fix(orders): validate date before calling getMonth
refactor(dashboard): move KPI maths into computed properties
chore(deps): bump vite to 5.4.20
docs(claude): document the conventional-commit hooks
```

## Body

Optional, separated from the subject by a blank line. Use it for **why**, not what — the diff already shows what. Wrap at ~72 columns.

Worth a body when: the change is not self-evident, you rejected an obvious alternative, or there is context a reader six months out will not have.

```
fix(spending): compute monthly totals from filtered orders

The monthly chart read from allOrders rather than the filtered
computed, so selecting a warehouse changed the table but not the
chart. Both now derive from the same source.
```

## Breaking changes

Either mark the subject with `!` before the colon, or add a `BREAKING CHANGE:` footer — both trigger a MAJOR bump. Prefer the footer when the break needs explaining, and use both together for anything consumers must act on.

```
feat(server)!: require warehouse param on /api/inventory

BREAKING CHANGE: GET /api/inventory now returns 422 without a
warehouse query param. Callers passing no filter should send
warehouse=all.
```

## Footers

Git trailer format, `Token: value`, one per line, after a blank line.

```
Refs: #142
Co-Authored-By: Claude Opus 5 (1M context) <noreply@anthropic.com>
```

`BREAKING CHANGE` is the only token allowed to contain a space.

## One commit, one change

If a message needs "and" to describe it, it is usually two commits. This is the main discipline the convention buys you — the format is cheap, the atomicity is what pays off during a bisect or a revert.

Staging part of a file is fine: `git add -p`.

## Workflow

1. `git status` and `git diff` to see what is actually staged.
2. Pick the type from the *primary* intent of the change. A `feat` that necessarily touches tests is still one `feat`.
3. Pick the narrowest true scope from the table above.
4. Write the subject, then check it against `git log --oneline -10` for consistency.
5. Commit. If the hook rejects it, fix the message — do not reach for `--no-verify`.

Per this project's root `CLAUDE.md`: commit only when asked, branch first if on `main`, use GitHub MCP tools for remote operations, and end commit messages with the `Co-Authored-By` trailer.

## Enforcement

Two hooks share one validator, `.claude/hooks/lib/conventional_commit.py`:

| Hook | Catches | Wired up by |
|---|---|---|
| `.claude/hooks/pre-tool-use-commit.sh` | `git commit -m` run by Claude Code | `PreToolUse` in `.claude/settings.json` |
| `.githooks/commit-msg` | Every commit, including hand-typed ones | `git config core.hooksPath .githooks` (once per clone) |

Exempt by design: merge commits, `revert` commits generated by git, and `fixup!`/`squash!` commits. Messages written in an editor or passed via `-F` skip the PreToolUse check and are caught by `commit-msg` instead.

Check a message without committing:

```bash
python3 .claude/hooks/lib/conventional_commit.py --message "feat(theme): add toggle"
```
