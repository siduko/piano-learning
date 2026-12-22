---
name: piano-release
description: Cut a release of the Piano Học app — verify, bump version, update CHANGELOG, tag, push, and follow the GitHub Actions (CI, Pages deploy, Release with zip assets). Use when asked to release, publish, ship, tag a version, deploy to GitHub Pages, or fix a failed release/deploy workflow.
---

# Releasing Piano Học

Pipeline (all in `.github/workflows`):
- `ci.yml` — PRs and non-main pushes: typecheck, lint, tests, catalog freshness, build.
- `deploy.yml` — every push to `main`: tests, static export with `NEXT_PUBLIC_BASE_PATH=/<repo>`, deploy to **GitHub Pages**.
- `release.yml` — tag `vX.Y.Z`: checks tag == `package.json` version, tests, builds `…-github-pages.zip`, `…-selfhost.zip`, `…-library.zip`, creates the GitHub Release with notes from `git log`.

## One-time repo setup (tell the user if missing)
1. Push the repo to GitHub. 2. *Settings → Pages → Build and deployment → Source: **GitHub Actions***. 3. Workflow permissions: default is fine (release workflow requests `contents: write` itself).

## Release steps
1. Confirm the user really wants a release and which bump (`patch` bug fixes / `minor` features / `major` breaking). Releasing publishes — don't do it unprompted.
2. Work from an up-to-date, clean `main`:
   ```powershell
   git status --porcelain; git fetch; git checkout main; git pull --ff-only
   ```
3. Dry run first, show the generated changelog to the user:
   ```powershell
   node scripts/release.mjs minor --dry-run --skip-verify
   ```
4. Real run (runs `pnpm verify` = typecheck + lint + test + build, bumps `package.json`, prepends `CHANGELOG.md`, commits `chore(release): vX.Y.Z`, creates annotated tag):
   ```powershell
   node scripts/release.mjs minor
   ```
   Fix any failure and re-run — the script refuses a dirty tree and an existing tag.
5. Push (this triggers deploy + release; ask the user before pushing if they haven't said to):
   ```powershell
   git push origin HEAD vX.Y.Z
   ```
   or pass `--push` to the script.
6. Follow the runs and report real status:
   ```powershell
   gh run list --limit 5
   gh run watch
   gh release view vX.Y.Z --json url,assets --jq '.url, (.assets[].name)'
   ```
7. Verify the site: open `https://<user>.github.io/<repo>/`, check `/library/index.json` loads (200) and `/practice/?piece=ode-to-joy` renders. Static-export gotchas: missing `basePath` ⇒ blank page with 404 on `_next/static`; missing `.nojekyll` ⇒ `_next` folders ignored.

## Failure playbook
| Symptom | Fix |
|---|---|
| `Tag … không khớp package.json` | Delete tag (`git tag -d vX; git push origin :refs/tags/vX`), run the script rather than tagging by hand. |
| CI "Catalog is up to date" fails | `pnpm library:build`, commit `public/library/index.json`. |
| `pnpm install --frozen-lockfile` fails | Lockfile out of sync: `pnpm install`, commit `pnpm-lock.yaml`. |
| Pages shows old content | Check the *Deploy to GitHub Pages* run on main; hard-refresh (service worker caches: bump `CACHE` in `public/sw.js`). |
| Bad release shipped | Do not rewrite tags. Fix forward with a patch release; mark the bad GitHub Release as pre-release/delete the release (ask the user first). |

Never use `--no-verify`, force-push `main`, or move published tags.
