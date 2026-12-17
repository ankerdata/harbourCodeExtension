# How to contribute

Thank you for wanting to help! Fixes, new features, translations and better documentation are all
welcome. This page explains the path from an idea to a merged pull request.

## The path of a change

1. **Open an issue** in [the repository](https://github.com/ankerdata/harbourCodeExtension/issues)
   describing the problem or the idea, before writing much code. Someone may already be working on
   it, or have a hint.
2. **Fork** the repository on GitHub and clone your fork.
3. **Create a branch** from `master`, named after the kind of change and the issue:
   `bugfix/80-short-description` or `feature/40-short-description`. One branch per change.
4. **Write the change**, with tests ([Development setup](./development)).
5. **Update the documentation**: the page of the feature in `docs/` and its translations
   ([Writing the documentation](./docs)), and an entry in `client/CHANGELOG.md` saying the problem,
   the cause and the solution.
6. **Open a pull request** from your branch to `master` of the original repository, linking the
   issue (`Closes #80`).
7. The CI runs the type checks and the tests on Linux, Windows and macOS. A maintainer reviews it.

[![The path of a change: issue, fork, branch, change with tests, documentation, pull request, CI and review, merged](/images/contributing-path-en.svg)](/images/contributing-path-en.svg)

## Rules of the project

- **English** in code, comments, commit messages, pull requests, README and CHANGELOG. Texts shown to
  the user are translated ([Translating](./translating)).
- **Generic**: nothing specific to one company or project in the code. What is specific goes in the
  settings of that project.
- **Tests** for every fix and feature: they live in `client/test` and `server/test` (Jest).
- **Small pull requests** are reviewed faster: one subject each.
- **Commit messages** start with a verb in the imperative and say what changes:
  *Skip unreadable workspace entries instead of crashing*.

## Branches of a fork with many changes

When you keep several pull requests open at once, an integration branch helps to test them together
before they are merged:

```
master ─┬─ bugfix/...  ─┐
        ├─ feature/... ─┼─► staging   (all of them merged, to try the extension as a whole)
        └─ docs/...    ─┘
```

- Each pull request is opened from its own branch, never from `staging`.
- `staging` only receives merges of those branches; `git config rerere.enabled true` makes git
  remember how each conflict was solved, so merging again is quick.
- When a pull request is merged upstream, update your `master` and rebuild `staging` on top of it.
