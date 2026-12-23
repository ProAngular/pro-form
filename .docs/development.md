# Development

Everything you need to change this library and check that it still works.

## Setup

You need Node 24.24.0 or a later 24.x, and npm 12.2.2 or a later 12.x. Node
comes with an older npm, so install the one this repository uses first:

```sh
npm install --global npm@12.2.2
npm ci
```

`npm ci` also points Git at the hooks in `.githooks/`.

## Where things are

- `src/app/public/` is the library. `public.ts` lists what the package exports.
- The rest of `src/` is the example application. It isn't published.
- `src/app/testing/` has the helpers for the tests.
- `.scripts/` has the scripts that set up the hooks and prepare the package, and
  a test that checks the workflows.

## Commands

| Command                 | What it does                                            |
| ----------------------- | ------------------------------------------------------- |
| `npm start`             | Runs the example at http://localhost:4200               |
| `npm test`              | Runs every test and fails below 100% coverage           |
| `npm run test:watch`    | Runs the tests again on every change                    |
| `npm run lint`          | Checks TypeScript and the templates. `lint:fix` fixes   |
| `npm run stylelint`     | Checks the styles. `stylelint:fix` fixes                |
| `npm run format`        | Formats every file. `format:check` only checks          |
| `npm run typecheck`     | Checks the types of the app, the specs and the scripts  |
| `npm run build`         | Builds the example for production into `dist/pro-form/` |
| `npm run build:package` | Builds the package that goes to npm into `dist/npm/`    |

## Hooks

- Before a commit, ESLint, Stylelint and Prettier fix the files you staged. Only
  those files are staged again, so changes you left out stay out.
- Before a push, every test runs.

If a hook fails, fix the cause. Don't skip it with `--no-verify`.

## Code style

The rules come from three shared packages:
[eslint-config](https://github.com/ProAngular/eslint-config),
[stylelint-config](https://github.com/ProAngular/stylelint-config) and
[prettier-config](https://github.com/ProAngular/prettier-config). These are the
ones you notice first:

- Give everything an explicit type: variables, fields, parameters and return
  values. Don't use `any`, `!` or a cast. Check the value instead.
- Import from another folder with `src/app/public/...`, never with `../`.
- Don't use `::ng-deep`. Style your own elements, and use the inputs and tokens
  of Angular Material for the rest.
- Use logical properties such as `margin-inline-start`, so right-to-left pages
  work too.
- Comments that turn a rule off do nothing. If a rule really has to change,
  change it in `eslint.config.js` and write the reason next to it.

Two things in the library look like exceptions. Applications already use them,
so changing them would break those applications:

- The components, directives and pipes keep names such as `InputComponent`, and
  their files keep the matching names. New parts of the example application
  don't get such a suffix.
- The checkbox and the toggle have an output called `change`, which is also the
  name of a native event.

Pass Angular's own validators on as `ANGULAR_VALIDATORS.required`, not
`Validators.required`. It's the same function, but the linter knows it's safe to
pass without its class.

## Tests

Specs sit next to the code they test. Each test builds what it needs through a
`setup()` function, so no test depends on another one. `render()` from
`src/app/testing` puts a component on the page, and `expectAccessibleNames()`
checks that a screen reader finds a name for every control. Every component has
that check.

Overriding a component with `TestBed.overrideComponent()` changes its host
component for the rest of the file, so those tests are in `overrides.spec.ts`.

Coverage leaves out only files without logic. Each one is listed with its reason
in `src/vitest.config.ts` or `.scripts/vitest.config.ts`.

## How the package is built

Angular's library builder takes every import that doesn't start with a dot for
another package. It would leave `src/app/public/...` in the published files,
where nobody can resolve it. So `npm run build:package` first copies the library
to `.cache/library/` with relative imports and builds that copy. It stops when
the library imports something from outside its own folder.

The published `package.json` starts as a copy of the one in the root. The last
step of the build removes the settings from it that only matter here, such as
the npm version.
