# Branches of a fork with many pull requests

The work is done in a fork of the original repository, with several pull requests open at the same
time. They are tested together in an integration branch before the original project merges them.

```
master ─┬─ bugfix/...   ─┐
        ├─ feature/...  ─┼─► staging   (all of them merged; builds the test VSIX and the site)
        ├─ docs/...     ─┤
        └─ docs/agents  ─┘
```

## Rules

- `master` follows the original repository; never commit to it. Each change has its own branch from
  `master` (`bugfix/<issue>-<short-name>`, `feature/<short-name>`, `docs/<subject>`), and each
  pull request is opened from that branch. A branch that depends on another starts from it and says
  so in the pull request.
- `staging` only receives merges of those branches. It never becomes a pull request. Turn on
  `git config rerere.enabled true`: git remembers how each conflict was solved, so merging again
  is quick.
- A change to an open pull request: commit on its branch, push, then merge the branch into
  `staging` again.
- When a pull request is merged upstream, update `master` from the original repository and rebuild
  `staging` on top of it.
- One working copy per branch is practical: `git worktree add ../<repo>-<branch> <branch>`.
- Branches only for the fork (not meant for the original project, such as a new icon of the fork)
  are merged into `staging` only, and into the fork's `master` only if the original project declines
  the related pull requests.

## Conflicts that come back

- `client/CHANGELOG.md`: several branches add a heading for the next version. In `staging`, keep one
  heading and every bullet below it.
- `client/README.md`: the settings list was replaced by a link to the site in one branch while other
  branches edited it. Keep the version of `staging` and apply the change of the branch to it.
- `client/package.json`, `client/package.nls*.json`: several branches add settings or texts. Keep
  every key; the JSON must stay valid (check with a parser after resolving).
- Pages of `docs/` touched by a docs branch and by a feature branch: keep both (for example an image
  added by one and a renamed example in the other).

## Test VSIX and site

- Every push to a branch other than `master` runs CI, which uploads the VSIX of each OS as an
  artifact: that is the test build of `staging` (Actions → run → `harbour-extension-windows-latest`).
- The site is published from the branch of `DOCS_SOURCE_BRANCH` (in the fork, `staging`), with the
  VSIX of the same code on the download button (see [docs-site.md](docs-site.md)).

## Before pushing a branch

1. Type checks and tests of server and client pass.
2. CHANGELOG entry, translated texts, docs page in the 4 languages when the change is visible.
3. No real project names in the added lines ([generic-names.md](generic-names.md)).
4. Commit only when the person you work with asks.
