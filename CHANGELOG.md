# Changelog

## [1.4.2] - 2026-12-16

### Removed
- **The GitHub Action (`action/action.yml`) is removed.** It could not run: its `main` pointed at a build output that was never committed, and it did not read its `min-score` and `github-token` inputs. Run dep-oracle in CI with `npx dep-oracle scan`, as the "GitHub Actions (CI)" section of the README shows. The npm package no longer ships the `action` folder or its bundle.

## [1.4.1] - 2026-12-16

### Fixed
- **One set of default weights everywhere.** The CLI commands `scan`, `check`, `compare` and `fix` now start from the same default weights as the MCP server, the programmatic API, the `badge` command and the GitHub Action (Security 25%, Maintainer 25%, Activity 20%, Popularity 15%, Funding 10%, License 5%). Before this, the CLI started from Security 30%, Maintainer 20%, Activity 15%, Popularity 15%, Funding 10%, License 10%, so the same package could score a few points apart on the two paths.
- **`"githubToken": "$GITHUB_TOKEN"` now works.** A `githubToken` value written as `$NAME` or `${NAME}`, as in `.dep-oraclerc.example`, is read from that environment variable. Before this, the text itself was sent to GitHub as the token and the environment variable was not used. If the variable is not set or is empty, dep-oracle falls back to `GITHUB_TOKEN`, then `DEP_ORACLE_GITHUB_TOKEN`, as before. Any other value is used as written.
- **`--format html` and `--format sarif` now work.** `dep-oracle scan` printed the table for both. It now writes a self-contained HTML report or a SARIF 2.1.0 log for GitHub code scanning. Each SARIF finding points at the line of the package in its manifest, as a path relative to the directory the scan runs from (`package.json`, `packages/app/package.json`) instead of an absolute path.
- A project with no dependencies to scan now gets an empty but valid JSON, HTML or SARIF document instead of a plain-text message.

### Changed
- **An unknown `--format` value is now an error (behavior change).** `dep-oracle scan --format xml` used to print the table. It now stops before any network request, lists the supported formats and exits with code `4`. Format names are no longer case-sensitive, so `--format SARIF` works.

### Upgrade notes
- No `weights` key in `.dep-oraclerc.json`: CLI scores may move by a few points. Nothing to change.
- Only some `weights` keys set: the keys you left out now take the new defaults, so the six weights may no longer add up to 1.0. dep-oracle then stops with `Trust score weights must sum to 1.0, got <total>`. Set all six keys, or adjust the ones you set, so they add up to 1.0 again.
- Scripts that pass an unsupported `--format` value now fail with exit code `4`. Use `table`, `json`, `html` or `sarif`.

## [1.4.0] - 2026-03-14

### Added
- **`dep-oracle fix` command** — Scans your project, identifies risky dependencies that have known safer alternatives, and can automatically replace them. Run `dep-oracle fix` to see what can be improved, `dep-oracle fix --apply --yes` to auto-install easy replacements.
- **`dep-oracle compare` command** — Compare two packages side-by-side with trust scores, metrics breakdown, zombie status, and trend direction. Example: `dep-oracle compare express fastify`.
- **30+ new migration mappings** (161 total, 220+ alternatives) — Added modern replacements:
  - `express` -> hono, fastify, elysia
  - `jest` -> vitest
  - `create-react-app` / `react-scripts` -> vite, next
  - `redux` -> zustand, jotai
  - `joi` / `yup` -> zod, valibot
  - `styled-components` / `@emotion/react` -> tailwindcss, vanilla-extract
  - `eslint` / `prettier` -> biome, oxlint
  - `lerna` -> turborepo, nx
  - `cross-env` / `env-cmd` -> native `node --env-file`
  - `fs-extra` -> native `node:fs/promises`
  - And more...

### Changed
- Migration advisor now covers 161 package mappings with 220+ alternatives (was 131/192).

## [1.3.0] - 2026-03-10

### Added
- Python ecosystem support (pip, poetry, pyproject.toml)
- Rate limiting for GitHub, npm, and PyPI APIs
- Honesty audit: trust score accuracy improvements

## [1.2.0] - 2026-02-22

### Added
- Programmatic API: `import { scan, checkPackage } from 'dep-oracle'`
- 3 new MCP tools (8 total): compare, report, typosquat_check
- GitHub Action improvements

### Security
- Path traversal protection
- Package name validation
- HTML XSS defense-in-depth
- GitHub URL validation

## [1.1.0] - 2026-02-18

### Added
- Typosquat registry expansion (1,847 packages)
- Migration advisor (131 mappings, 192 alternatives)
- Poetry.lock support
- Comprehensive test suite (144 tests)

## [1.0.0] - 2026-02-15

### Added
- Initial release
- Trust score engine (6 weighted metrics)
- npm + Python parsers
- Zombie detection, blast radius, typosquat detection
- Trend prediction, migration advisor
- Terminal, HTML, JSON, SARIF output formats
- MCP server for Claude Code
- GitHub Action for CI/CD
- Offline cache with SQLite
- SVG badge generator
