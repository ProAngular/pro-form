# Releasing

Merging a pull request that changes the version in `package.json` releases the
package. Nobody tags or publishes by hand.

## Making a release

1. Work on a branch named for the version, such as `v22.1.0`.
2. Set the version with `npm version 22.1.0 --no-git-tag-version`, which updates
   `package.json` and `package-lock.json`.
3. Open a pull request to `main` titled `vX.Y.Z - Short description` and wait
   for the Verify workflow to pass.
4. Squash merge it.

The Release workflow then runs the checks again and creates the `vX.Y.Z` tag. It
publishes that tag to npm with provenance, and to GitHub Packages. If the tag
already exists it stops without publishing.

If publishing fails after the tag was created, fix the cause and use "Re-run
failed jobs" on that run. A new run finds the tag and publishes nothing.

The major version matches the Angular major, so `22.x.x` goes with Angular 22.

## Trusted publishing

The workflow signs in to npm through
[trusted publishing](https://docs.npmjs.com/trusted-publishers), so the
repository stores no npm token. npm trusts one workflow file by its name, which
is `on-merge-main-deploy-npmjs.yml`. Before you rename that file, tell npm the
new name, or the next release can't publish:

```sh
npm trust github @proangular/pro-form --repo ProAngular/pro-form --file new-name.yml --allow-publish
```

GitHub Packages needs no setup. The workflow uses its own token there.
