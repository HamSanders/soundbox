# Governance

Mirli has one maintainer, Anthony Saviano ([@HamSanders](https://github.com/HamSanders)).
He decides what goes into the project, reviews and merges pull requests,
publishes releases and handles security reports. Contact: anthony@mirli.app.

## How decisions are made

- **Day-to-day changes** go through pull requests. Anyone can open one, and
  [CONTRIBUTING.md](CONTRIBUTING.md) says what a good one looks like.
- **Bigger changes**, such as a new model family, a new network call or a change
  to the public API or MCP tools, start as an issue so the approach can be
  agreed before the code is written.
- **Disagreements** are settled by discussion on the issue or pull request.
  If that doesn't settle it, the maintainer makes the call and says why.

## How code gets into `main`

- Every change lands through a pull request. Direct pushes to `main` and force
  pushes are blocked.
- Pull requests are squash-merged, so `main` stays a linear history with one
  commit per change.
- The required checks (the Node 22 and Node 24 builds and tests, and the
  desktop shell `cargo check`) must pass before a merge. Secret scanning, the
  dependency audits and CodeQL also run on every pull request.
- Dependabot opens dependency updates, and they go through the same checks.

## Releases

Releases are cut from `main` by the release workflows in `.github/workflows/`.
[docs/RELEASING.md](docs/RELEASING.md) covers versions, release pull requests and
hotfixes. Each release is listed in [CHANGELOG.md](CHANGELOG.md).

## Security

Vulnerabilities are reported privately through GitHub's private vulnerability
reporting, as [SECURITY.md](SECURITY.md) describes. The maintainer acknowledges
the report in the advisory thread, and the fix and any credit are agreed there
before anything is made public.

## Conduct

Everyone in the project follows the [Code of Conduct](CODE_OF_CONDUCT.md). The
maintainer enforces it.

## Name and licence

The code is MIT licensed ([LICENSE](LICENSE)). The Mirli name and logo are
covered by [TRADEMARK.md](TRADEMARK.md). Model weights carry their own licences
([MODEL-WEIGHTS.md](MODEL-WEIGHTS.md)).

## Changing this document

As more people contribute regularly, the plan is to add maintainers with merge
rights and write down how they are chosen. Changes to this file go through a
pull request like any other change.
