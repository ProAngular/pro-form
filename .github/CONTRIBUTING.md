# Contributing

Thanks for helping out! [Development](../.docs/development.md) explains how to
set up the project, lists its commands and has the code style. By taking part
you agree to the [Code of Conduct](CODE_OF_CONDUCT.md). Report security problems
as described in [SECURITY.md](SECURITY.md), not in an issue.

## Make a change

1. Open an issue first when the change is large, so nobody does the work for
   nothing.
2. Create a branch from `main` with a short kebab-case name. Releases use the
   version as the name, such as `v22.1.0`.
3. Make the change together with its tests. Both test suites need 100 percent
   coverage. Write the missing test instead of lowering a threshold or excluding
   a file.
4. Write commit messages as plain sentences that say what changed, such as
   `Hide the hint while an input is loading.`
5. Open a pull request to `main`. Open it as a draft while you're still working
   on it.

The Verify workflow has to pass before a merge. It runs the audit, the format
check, the linters, the type checks, every test and both builds. A new push
cancels the run before it, and a merge doesn't run the checks again. Pull
requests are squash merged, so `main` has one commit for each of them.

## Dependencies

Dependabot only opens pull requests for security updates. It opens none for new
versions, because each of them would run every check. Look for those yourself:
`npm run update:packages:check` lists them. Nothing is merged automatically. Two
kinds of updates need a hand:

- Angular majors go through `npm run update:angular`, which also changes the
  code.
- npm runs install scripts only for the exact versions in `allowScripts`. When
  an update changes one of those packages, look at the new version and then
  approve it with `npm install-scripts approve <package>`.

GitHub Actions are pinned to a full commit SHA with the version in a comment.
Update them by hand too. A test fails when one isn't pinned, when a job has no
time limit, when a merge repeats the checks, or when `dependabot.yml` allows
pull requests for new versions.

## Releases

[Releasing](../.docs/releasing.md) explains how a release works.
