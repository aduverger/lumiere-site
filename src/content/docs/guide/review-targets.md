# Review Targets & References

`lumiere diff` works on local Git and Jujutsu repositories as well as GitHub pull requests. You can run it from any subdirectory of a repository.

## Choosing what to compare

| Reference      | What it compares                                                          | Common use                                                                            |
| -------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| _(none)_       | Working tree against your current commit (`HEAD` in Git, `@-` in Jujutsu) | Review uncommitted changes                                                            |
| `SHA` or `REF` | One commit against its parent                                             | Inspect a single commit                                                               |
| `A..B`         | Commit `A` to commit `B`                                                  | Compare two commits or branches directly                                              |
| `A...B`        | Common ancestor of `A` and `B` to `B`                                     | Compare a branch tip against where it forked                                          |
| `A..-`         | Commit `A` to your working tree                                           | Compare from `A` including uncommitted edits                                          |
| `A...-`        | Common ancestor of `A` and `HEAD` to your working tree                    | **Best for feature branches.** Ignores new commits merged into `A` after you branched |

> **Why `origin/main...-`?**
> If teammates merge new commits into `origin/main` while you work on a feature branch, `origin/main..-` starts showing their changes alongside yours. Three dots (`origin/main...-`) measure from where your branch split off and include your uncommitted edits, so you only see your own work.

## Switching targets live (`C`)

Press <kbd>C</kbd> (or click the branch/ref badge in the footer) inside any local or GitHub PR review to open the **Compare** modal without restarting (switch tabs with <kbd>Tab</kbd> / <kbd>Shift+Tab</kbd>, <kbd>Left</kbd> / <kbd>Right</kbd>, or by clicking a tab):

- **`Branches` tab:** Pick `Working tree`, the default base branch, any branch or Jujutsu bookmark (`<branch>...-`), or type a custom ref/range (`main..HEAD`, `HEAD~3..HEAD`, or a commit SHA). When reviewing a PR, the active PR stays listed at the top so you can switch back or compare local branches.
- **`Commits` tab:** When reviewing a range or GitHub PR, pick any commit to enter stacked mode, or `All changes` to return to the combined diff.
- In multi-repo workspaces, each repository remembers its own compare target.

## Watch mode (`--watch` / `-w`)

Pass `--watch` on the CLI, or press <kbd>w</kbd> inside Lumiere, to reload automatically on file edits, commits, rebases, and branch switches:

```bash
lumiere diff origin/main...- --watch
```

- Rapid saves are debounced into one reload, and files that revert to zero diff disappear automatically.
- Editing a viewed file unmarks its file checkbox while untouched hunks stay dimmed.
- Switching branches switches to the new branch's saved review without touching the previous one.
- On Linux, watch mode skips gitignored folders (`node_modules/`, `.venv/`, `target/`) so idle CPU stays at 0%. Not available in GitHub PR mode.

## Stacked commit review (`--stacked`)

Step through a multi-commit branch or GitHub pull request one commit at a time, either from the CLI with `--stacked` or live inside the viewer via <kbd>C</kbd> → **Commits**:

```bash
lumiere diff main..feature --stacked
lumiere diff main...feature --stacked
lumiere diff origin/main...- --stacked
lumiere diff --pr 123 --stacked
```

- A header bar shows the VCS (`git` or `jj`), commit position (`1/6`), commit ID (plus short change ID in Jujutsu), and commit summary. On `-` ranges with uncommitted edits, a trailing `working tree` step is included.
- Press <kbd>Ctrl+L</kbd> and <kbd>Ctrl+H</kbd> (or click `‹` and `›` in the header) to move forward and backward through commits.
- Empty commits are skipped automatically.
- Viewed-file and viewed-hunk marks are saved independently for each commit and persist across restarts.

## GitHub pull requests (`--pr` / `--detect-pr`)

Review a GitHub PR without checking out its branch locally. This requires an authenticated [GitHub CLI (`gh`)](https://cli.github.com/).

```bash
# By PR number (uses the origin remote, or pass --origin owner/repo or workspace repo name)
lumiere diff --pr 123
lumiere diff 123

# By full PR URL
lumiere diff --pr https://github.com/owner/repo/pull/123
lumiere diff https://github.com/owner/repo/pull/123

# Auto-detect the PR for the current branch
lumiere diff --detect-pr

# Step through PR commits one at a time
lumiere diff --pr 123 --stacked
```

- Lumiere fetches the PR's base and head commits into the local Git object database (`git fetch` without creating local branches or refs, skipping the network when commits are already local) and runs the PR through the same local VCS diff pipeline.
- Fork PRs work even if the fork repository has already been deleted.
- PRs support `--stacked`, live <kbd>C</kbd> (`Branches` / `Commits`) switching, and multi-repo workspaces (pass a PR URL or `--origin <repo>` to match a workspace repository).
- Marking a file or folder viewed with <kbd>Space</kbd> syncs both ways with GitHub's "Viewed" checkboxes in batches (skipped while stepping through individual commits in stacked PR mode). Your threads and viewed hunks are saved locally under that PR.
- Press <kbd>o</kbd> to open the current file on GitHub in your browser.

## Filtering and focusing files

Limit the review to specific files, or start with a particular file open:

```bash
# Show only matching paths
lumiere diff -f src/lib.rs -f src/ui/mod.rs

# Open with a specific file selected first
lumiere diff --focus src/ui/mod.rs
```

## Git and Jujutsu (`--vcs`)

Lumiere detects whether you are inside a Jujutsu repository (`.jj`), a colocated Jujutsu and Git repository (defaulting to Jujutsu), or a Git repository (`.git`, including SHA-256 Git repositories). To override auto-detection, pass `--vcs` before `diff`:

```bash
lumiere --vcs git diff
lumiere --vcs jj diff @---..@
```

If you accidentally pass a Git-style ref like `HEAD~2` inside a Jujutsu repository, Lumiere suggests the Jujutsu equivalent (`@---`).
