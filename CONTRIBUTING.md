# Contributing to ccc

First off, thank you for considering contributing to ccc! We appreciate your help in making ccc a better tool.

## Where do I go from here?

If you've noticed a bug or have a feature request, we'd appreciate it if you [make one](https://github.com/ckb-devrel/ccc/issues/new)! It's generally best if you get confirmation of your bug or approval for your feature request this way before starting to code.

## Guiding Principles

When contributing to ccc, please keep the following principles in mind. These guidelines are designed to ensure that ccc is not only a powerful tool but also a pleasure to use for developers.

*   **Design for the Majority**: Prioritize the most common use cases. Strive to make these scenarios as intuitive and frictionless as possible.
*   **Usability Over Performance**: While performance is important, the ease of use and overall developer experience should always be the primary consideration. A slight performance trade-off is acceptable if it leads to a more intuitive API or a clearer development process.
*   **Good Developer Experience is Key**: Code that simply "works" is not enough. Aim to write code that is a joy to work with. This includes clear naming, comprehensive documentation, and a logical, predictable API. A positive developer experience is a feature in itself.

In summary, our goal is to create a tool that is both powerful and developer-friendly. By focusing on the most common use cases, prioritizing usability, and striving for a great developer experience, we can build a better ccc for everyone.

### Fork & create a branch

If you'd like to contribute a fix, you can [fork ccc](https://github.com/ckb-devrel/ccc/fork) and create a branch with a descriptive name.

A good branch name would be in the format of `<type>/<description>`, for example:

```sh
git checkout -b feat/add-new-api
```

Or for a bug fix:

```sh
git checkout -b fix/resolve-memory-leak
```

### Get the project running

To get the project running on your local machine, please run:
```sh
pnpm install
```

### Make your changes

Now you can modify the code to fix the bug or add the feature.

### Run tests

Please make sure the tests pass before you commit your changes.

```sh
pnpm test
```

### Lint and format your code

We use ESLint for linting and Prettier for formatting. Please ensure your code is clean before committing.

```sh
pnpm lint
pnpm format
```

### Commit your changes

Please add a changeset when your changes require a package release. This is how we track released changes and generate changelogs. Changes that do not require a release do not need a changeset.

```sh
pnpm changeset
```

This will ask you a few questions and then generate a file in the `.changeset` directory. Please add this file to your commit.

### Commit Message Format

We use the [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/) specification for our commit messages. This allows for easier automation of changelog generation and versioning.

Here are a few examples of good commit messages:

- A commit that fixes a bug:
  ```
  fix(parser): handle multi-byte characters
  ```
- A commit that adds a new feature:
  ```
  feat(api): add new endpoint for user profiles
  ```
- A commit that includes a breaking change:
  ```
  feat(auth)!: remove support for deprecated authentication method

  BREAKING CHANGE: The old authentication method is no longer supported. Please upgrade to the new method.
  ```

### Push to your fork and submit a pull request

After pushing your changes to your fork, please submit a pull request to the `dev` branch of the `ckb-devrel/ccc` repository.

After submitting the pull request, our team will review it. We may suggest some changes or improvements or alternatives.

### Keep Pull Requests Small and Focused

We prefer small, atomic pull requests over large ones. This makes them easier to review, test, and merge, which means your contributions can be integrated faster. A good pull request is like a single, logical commit.

Here are some more detailed tips for keeping your pull requests small and focused:

*   **One PR, One Concern:** Each pull request should address a single, well-defined issue or feature. Avoid mixing bug fixes, new features, and refactoring in the same pull request. For example, if you find a bug while working on a new feature, first create a PR to fix the bug, and then create a separate PR for the feature.

*   **Break Down Large Features:** If you're implementing a complex feature, don't try to do it all in one giant PR. Instead, break it down into smaller, incremental steps. For example, if you're adding a new UI component, you could have separate PRs for:
    1.  The basic component structure and styling.
    2.  The component's state management.
    3.  The component's integration with the rest of the application.

*   **Separate Refactoring from Features/Fixes:** If you need to refactor existing code to implement your change, do it in a separate PR *before* you start working on the feature or fix. This makes it clear what changes are refactoring and what changes are new functionality, making the review process much smoother. For example, if you need to rename a function that your new feature will use, submit a PR with just the rename first.

*   **Keep an Eye on the Diff:** As you work, regularly check the size of your diff (`git diff`). If it's getting too large (e.g., more than a few hundred lines of changes), it's a good sign that you should probably split your work into multiple PRs.

By following these guidelines, you'll not only make the review process easier for us, but you'll also likely find it easier to manage your own work.

### Interacting with the Gemini Review Bot

We use a Gemini-powered bot to help with pull request reviews. Here's how to interact with it:

*   **Read Gemini's review comments:** The bot will often provide useful suggestions for improving your code. Please read its comments carefully.
*   **Request a re-review:** After you've updated your pull request based on the feedback, you can ask the bot to review your changes again by leaving a comment with `/gemini review`.

To help your pull request get accepted, please consider the following:

- Write tests.
- Follow our existing style.
- Write a good commit message.

### Contributing a connector language

The connector UI (`@ckb-ccc/connector`) ships its translations in `packages/connector/src/i18n/locales/` as a flat key-value map. `en.ts` is the source of truth and `types.ts` documents the naming rules. To add a language:

1. Copy `en.ts` to `<bcp47-tag>.ts` (for example `ja-JP.ts`) and translate every value. Keep `{name}`-style placeholders and leave wallet / chain brand names untranslated.
2. Register it in `locales/index.ts`; `ConnectorLocale` (`keyof typeof locales`) picks it up automatically. Compilation fails if any key is missing or extra.
3. Run `pnpm test` in `packages/connector`; the locale test verifies the key set and placeholders match `en`.
4. Run `pnpm build` and `pnpm lint` in `packages/connector` to make sure it compiles and lints cleanly.
5. Verify in the app: run `pnpm dev` in `packages/app`, open the dev server in a browser, and check the language dropdown in the header — the new language shows up automatically because the list is built from `ccc.connectorLocales`, which is derived from the `locales` registry. Then select it and walk through the connect, connected, fee rate and Khie pairing dialogs to check for overflow.

To fix a wrong translation, edit the value in the locale file directly; never reuse a key for a different meaning — add a new key instead.

### Publishing a Canary Release (for maintainers)

Maintainers can publish a canary release to npm by commenting `/canary` on a pull request. This will trigger a workflow that builds and publishes a new version to npm with the `canary` tag.

### Synchronizing master into next-major (for maintainers)

Run **Prepare master to next-major sync** from the default branch. It prepares
a draft PR; there is no separate dry-run option in Actions. To validate without
writing to GitHub, fetch both branches and run locally:

```sh
python3 .github/scripts/sync-next-major.py \
  --next "$(git rev-parse origin/next-major)" \
  --master "$(git rev-parse origin/master)"
```

The script leaves the checkout unchanged and reports the candidate SHA or
the files needing manual resolution. Use the repository's pinned pnpm.
It preserves the target's `next` prerelease mode, keeps both changelog histories,
and takes the higher SemVer for matching packages without choosing either
side's non-version manifest edits. If a public package adopts a stable
version, it adds one coordinated patch changeset for every public package.
Otherwise, it adds a patch changeset for packages that import a new stable
release's contents while keeping their higher next version. The dry run
verifies that Changesets actually schedules all those packages.
Source conflicts and overlapping dependency edits need manual resolution.
If the dependency inputs are resolved, the read-only preparation job uses
pinned pnpm to try to merge a conflicting lockfile with scripts and pnpmfile
hooks disabled, then checks the result in frozen mode. An unsuccessful repair
leaves the original lockfile conflict in the draft.
A blocked run lists the files in the Actions summary. Whitespace checks apply
only to files rewritten by the sync; cleanly merged files are kept as-is.
A frozen install, Changesets simulation, and inspection of packed workspace
dependencies validate the candidate; normal CI still runs on the PR.

The `open-pr` job uses the built-in `GITHUB_TOKEN` with contents and pull
requests write access; no custom secret is needed. GitHub must allow
**Allow GitHub Actions to create and approve pull requests** in the repository
or organization Actions settings. The workflow only opens or updates a draft;
it never approves or merges it. Manual dispatch is the approval to open or
update the draft; required reviewers on the `ccc-sync-pr` environment would
add a separate approval. GitHub puts CI triggered by an open or update from
the built-in token in an approval-required state. Use **Approve workflows to
run** when the draft is ready for CI. Local checks need no write credential.

The draft job reconstructs the exact merge from the pinned refs without any
package commands. When preparation repairs the lockfile, this job downloads
only that file from the same run, verifies its SHA-256, and checks the resulting
merge commit against the prepared SHA. If the refs move, run again.
When conflicts remain, the draft contains the actual two-parent merge:
automatically merged changes plus the conflict markers Git wrote. The PR
body lists every unresolved path, including binary or structural conflicts
that have no text markers. Release validation is skipped; if a package
manifest or the Changesets config conflicts, finish the release changeset
after resolving it. An unrelated validation failure stops the run without
updating the PR.

The workflow reuses the open draft from the dedicated `sync-master-next-major`
branch. Each run can replace that branch, including manual fixes; it aborts
if the branch changes during the update. To resolve a conflict, fetch the draft
branch, fix the listed files, and commit the fixes. No need to redo the merge.
Push to the draft or use a new branch and open a replacement PR into
`next-major` to keep your edits separate from automation. Run normal CI
before review and use **Create a merge commit** to preserve both histories.
The workflow never merges or publishes packages.
