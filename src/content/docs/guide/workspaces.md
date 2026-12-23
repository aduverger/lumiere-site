# Multi-Repository Workspaces

When a change spans several repositories, such as an `api/` backend and a `web/` frontend under one parent folder, you can review them together in a single Lumiere session.

## Opening a workspace

Run `lumiere diff` from a parent folder that is **not** itself a Git or Jujutsu repository, but holds repositories as immediate subdirectories:

```bash
cd ~/code/my-project     # contains api/, web/, shared/
lumiere diff origin/main...- --watch
```

### How repositories are found

- Lumiere discovers immediate subdirectories that contain `.git` or `.jj`, sorted alphabetically.
- Regular folders without version control and symlinked directories are ignored.
- Lumiere opens the first repository that has changes for your requested reference, or the first reviewable repository if all are clean.
- If one repository does not have the requested reference (for example, `origin/main` does not exist there), it still appears in the repository picker and shows the error if selected.

## Switching repositories

- Press <kbd>R</kbd> (or click the repository name in the footer) to open the **Repositories** picker, which marks the current repository, shows thread counts, and flags any repository that could not be opened.
- The footer prefixes the branch or reference with the repository name (`api · origin/main...-`).
- Switching repositories preserves each repo's threads, viewed marks, collapsed folders, and scroll position. Watch mode (<kbd>w</kbd>) tracks whichever repository is on screen.

## Threads and coding agents across a workspace

- **Standard per-repository storage:** Each repository saves its own review state independently. Opening a single repository directly with `lumiere diff` later shows the exact same threads and viewed marks from your workspace session.
- **One message across all repositories:** Pressing <kbd>s</kbd> sends (or exports) queued comments across every repository you opened in the session, grouped under `# Repository: <name> (<path>)` headings.
- **Workspace-wide agent discovery:** Lumiere finds live coding agents running in the workspace folder or inside any discovered child repository, and ranks local [headless sessions](coding-agents.md#headless-sessions) matching the workspace or its repositories in the <kbd>A</kbd> picker.
- **Workspace-aware CLI commands:** `lumiere thread {list, show, reply, resolve, reopen}` and `lumiere review` commands accept the workspace folder (via `--repo ~/code/my-project` or from inside it) and scan across all child repositories. `lumiere thread new` matches the repository automatically for PR URLs and `--pr N --origin <repo>`, and otherwise takes `--repo <path>` pointing to a single repository.

## Limitations

- `--pr` / PR URLs match the corresponding repository in the workspace (pass a PR URL or `--origin <repo>` when multiple repositories are present, and combine with `--stacked` if desired). `--detect-pr` and standalone `--stacked` apply to a single repository and return an error if run from a workspace folder.
- The threads list (<kbd>I</kbd>) shows threads for the repository currently on screen.
