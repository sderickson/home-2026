# Working in this repo

A multi-product SAF repo: TypeScript packages in npm workspaces, with the SAF
framework in `saflib/`. The products are:

- `hub/`: the apex site, sign-in (`auth.`), account, app and admin.
- `recipes/`: the recipes product.
- `notebook/`: the notebook product.
- `clients/`: the static sites (blog, resume).

Each package's docs are in its `docs/` folder (`docs/ref` is generated from
doc comments; don't edit it by hand). saflib's own rules are in
`saflib/AGENTS.md`; never name these products in saflib.

## Use workflows for standard changes

Most changes have a workflow that writes the code the standard way and walks
through the rest (tests, docs, wiring). Before adding a package, page, query,
route, handler, job, export, schema change or env var, find the one that fits:

```bash
npm exec saf-workflow list                                # add -- --details for arguments
npm exec saf-workflow -- kickoff <workflow> --arg=value   # from the package it changes
npm exec saf-workflow next                                # after each step
```

Use one even in the middle of a bigger task: it's the quickest way to get the
conventions right.

## Before calling work done

```bash
npm run verify
```

It runs what CI and land check, scoped to what changed: tsconfig references,
package boundaries, typecheck, the branch review's checks
(`saf-analyze-package --since main`), layout tests when files were added or
moved, the tests the change affects, and changed test files run together in
one worker to catch order-dependent tests. It prints each failure's output
and, where there's a usual one, the fix. Generated reference docs
(`docs/ref`) aren't checked for being current (`--docs` regenerates them for
changed packages). A Claude Code Stop hook runs it at the end of each turn,
and it records each result on the commit for the review.
`npm run verify -- --full` runs every test suite.

## Commits and review

- Commit per fix, each with a `Bundle: <slug>` trailer naming its bundle in
  the branch's review narrative.
- Branch from `origin/main` with `--no-track`.
- The dev site for this repo is at http://localhost:3299. `npm run publish`
  squashes the branch by bundle and opens or updates its PR (saflib's
  first); `npm run land` merges it after `npm run verify` passes. It shows
  each push and waits for Enter in a terminal, so landing is the reviewer's.

## Production

Don't run production deploys or `docker compose` against the `prod*` files
yourself: write down what to run, in order, and what to check after.
