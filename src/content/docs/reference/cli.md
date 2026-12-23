# CLI Reference

```text
lumiere [GLOBAL OPTIONS] <COMMAND>
```

## Global options

Pass global options **before** the subcommand (`diff`, `thread`, `review`, or `skill`):

| Flag              | Description                                                            |
| ----------------- | ---------------------------------------------------------------------- |
| `--config <PATH>` | Path to a TOML config file (overrides `~/.config/lumiere/config.toml`) |
| `--vcs <git\|jj>` | Force the version control backend instead of auto-detecting            |
| `-h`, `--help`    | Print help                                                             |
| `-V`, `--version` | Print version                                                          |

---

## `lumiere diff`

Launch the interactive diff viewer.

```text
lumiere diff [OPTIONS] [REFERENCE]
```

### Positional argument

| Argument      | Description                                                                                                                                 |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `[REFERENCE]` | Revision or range (`SHA`, `A..B`, `A...B`, `A..-`, `A...-`), or a GitHub PR number or URL. Omit to review uncommitted working-tree changes. |

### Options

| Option                            | Description                                                                                                                                                                                     |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--pr <PR>`                       | Review a GitHub pull request by number or URL (cannot be combined with `--detect-pr`)                                                                                                           |
| `--detect-pr`                     | Auto-detect the GitHub PR for the current branch                                                                                                                                                |
| `-f`, `--file <PATH>`             | Limit the diff to specific file paths (repeatable)                                                                                                                                              |
| `-w`, `--watch`                   | Watch the repository and reload automatically on file or VCS changes                                                                                                                            |
| `-t`, `--theme <NAME>`            | Override the color theme (see [Configuration & Themes](configuration.md))                                                                                                                       |
| `--stacked`                       | Step through a commit range (`A..B`, `A...B`, `A..-`, `A...-`) or GitHub PR (`--pr` / `--detect-pr`) one commit at a time                                                                       |
| `--focus <PATH>`                  | Open with the specified file selected first                                                                                                                                                     |
| `--origin <OWNER/REPO>`           | GitHub `owner/repo` override, or workspace repository name, when `--pr` is given as a number                                                                                                    |
| `--wrap`                          | Soft-wrap long diff lines instead of horizontal scrolling                                                                                                                                       |
| `--view <hunks\|full>`            | Initial view mode (`hunks` by default, or `full` for whole files)                                                                                                                               |
| `--layout <auto\|split\|unified>` | Diff layout: `auto` (default, switches between split and unified at 160 diff-pane cols), `split`, or `unified`                                                                                  |
| `--agent-host <HOST>`             | Agent host mode (`auto`, `rex`, `herdr`, `herdr-core`, `hc`, `tmux`, `zellij`, `cmux`, `kitty`, `iterm2`, `headless`, `none`) [default: `auto`]                                                 |
| `--agent-target <TARGET>`         | Specific pane ID, terminal ID, or headless session (`<harness>:<id\|new>`, such as `pi:new`, `claude:<session-id>`, `codex:<thread-id>`, `opencode:new`, `vibe:new`, or `agy:new`) to attach to |
| `--headless-permissions <MODE>`   | Tool permission policy for headless agent sessions (`auto` or `read-only`) [default: `auto`]                                                                                                    |

---

## `lumiere thread`

Inspect, create, reply to, resolve, and reopen review threads. Works from a single repository or from a multi-repository workspace folder.

All `lumiere thread` subcommands hide unsent queued and draft comments so work-in-progress comments stay private until you send them.

### `lumiere thread list`

```text
lumiere thread list [--target <TARGET> | --all] [--awaiting] [--json] [--repo <PATH>]
```

Lists threads for the active branch's review by default.

| Option              | Description                                                                                                                                                                                      |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `--target <TARGET>` | Filter to a persisted review target label (branch name, `branch:<name>`, `pr:owner/repo#N`, `#N`, commit SHA prefix, or `detached`; cannot be combined with `--all`). Does not take a diff range |
| `--awaiting`        | Show only open threads whose last sent comment is the reviewer's                                                                                                                                 |
| `--all`             | Include threads from all stored reviews in the repository, not just the active branch                                                                                                            |
| `--json`            | Emit structured JSON instead of plain text                                                                                                                                                       |
| `--repo <PATH>`     | Repository or workspace folder path (default: current directory)                                                                                                                                 |

### `lumiere thread show`

```text
lumiere thread show <THREAD_ID> [--json] [--repo <PATH>]
```

Displays metadata, anchored code, and all sent comments for one thread. Checks the active branch's review first, then searches other stored reviews in the repository (prefixing plain-text output with `[<target>]` when the thread belongs to a non-active review target).

| Option          | Description                                                      |
| --------------- | ---------------------------------------------------------------- |
| `--json`        | Emit structured JSON instead of plain text                       |
| `--repo <PATH>` | Repository or workspace folder path (default: current directory) |

### `lumiere thread new`

```text
lumiere thread new [REFERENCE | --pr <PR> [--origin <REPO>]] --file <PATH> [--line <N[-M]>] [--side <new|old>] (--body <TEXT> | --stdin) [--author <NAME>] [--json] [--repo <PATH>]
```

Starts a new anchored review thread (for example, an agent-initiated code review or walkthrough comment). New agent threads appear unread in Lumiere and stay excluded from `lumiere thread list --awaiting` until the reviewer replies.

| Option            | Description                                                                                                                                                                  |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `[REFERENCE]`     | Diff reference using the same syntax as `lumiere diff` (omitted for working tree, `origin/main...-`, `A..B`, `SHA`, or a GitHub PR URL; cannot be combined with `--pr`)      |
| `--pr <PR>`       | Anchor directly on a GitHub PR review target (`pr:owner/repo#N`) by PR number or URL (cannot be combined with `[REFERENCE]`)                                                 |
| `--origin <REPO>` | GitHub `owner/repo` override or workspace repository name (requires `--pr`)                                                                                                  |
| `--file <PATH>`   | Path of a file present in the diff (repo-relative, cwd-relative, or absolute)                                                                                                |
| `--line <N[-M]>`  | 1-based line or inclusive line range (`N` or `N-M`); omit for a file-level thread (required for binary files)                                                                |
| `--side <SIDE>`   | Diff side for `--line`: `new` (default, right/target) or `old` (left/base, for deleted lines/files). Requires `--line`                                                       |
| `--body <TEXT>`   | Comment body text (cannot be combined with `--stdin`)                                                                                                                        |
| `--stdin`         | Read comment body from standard input                                                                                                                                        |
| `--repo <PATH>`   | Repository path, or workspace folder when using `--pr` / PR URL (default: current directory; non-PR workspace calls require `--repo <path>` pointing to a single repository) |
| `--author <NAME>` | Author name recorded on the comment (auto-detected from the calling agent if omitted, falling back to `agent`; known harness aliases are normalized)                         |
| `--json`          | Emit the created thread in the same JSON object format as `lumiere thread show --json`                                                                                       |

### `lumiere thread reply`

```text
lumiere thread reply <THREAD_ID> (--body <TEXT> | --stdin) [--repo <PATH>] [--author <NAME>] [--json]
```

Appends a reply to an open thread. If Lumiere is open, the reply appears live in the UI.

| Option            | Description                                                                                                                                        |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--body <TEXT>`   | Reply body text (cannot be combined with `--stdin`)                                                                                                |
| `--stdin`         | Read reply body from standard input                                                                                                                |
| `--repo <PATH>`   | Repository or workspace folder path (default: current directory)                                                                                   |
| `--author <NAME>` | Author name recorded on the reply (auto-detected from the calling agent if omitted, falling back to `agent`; known harness aliases are normalized) |
| `--json`          | Emit structured JSON describing the thread metadata and newly appended comment                                                                     |

Returns an error for unknown thread IDs, resolved threads, empty replies, or threads that only contain unsent drafts.

### `lumiere thread resolve` and `lumiere thread reopen`

```text
lumiere thread resolve <THREAD_ID>... [--json] [--repo <PATH>]
lumiere thread reopen <THREAD_ID>... [--json] [--repo <PATH>]
```

Marks one or more threads as resolved or reopens resolved threads across stored targets and workspace repositories. Duplicate thread IDs are deduplicated, and both commands are idempotent.

| Option          | Description                                                                         |
| --------------- | ----------------------------------------------------------------------------------- |
| `--repo <PATH>` | Repository or workspace folder path (default: current directory)                    |
| `--json`        | Emit a JSON array of thread resolution status objects (even for a single thread ID) |

### Thread JSON format

`lumiere thread list --json` returns a JSON array of thread objects. `lumiere thread show --json` and `lumiere thread new --json` return a single thread object:

```json
{
	"id": "1a2b3c4d",
	"repository": "api",
	"repository_path": "/path/to/api",
	"review_target": "branch:feat/auth",
	"file": "src/api.rs",
	"side": "new",
	"start_line": 42,
	"end_line": 48,
	"anchored_code": "    run();",
	"resolved": false,
	"outdated": false,
	"awaiting_agent": true,
	"comments": [
		{
			"author": "human",
			"author_name": "you",
			"body": "Why not make this async?",
			"created_at": 1764000000
		}
	]
}
```

`lumiere thread reply --json` returns the thread location metadata alongside the newly created `comment` object:

```json
{
	"id": "1a2b3c4d",
	"repository": "api",
	"repository_path": "/path/to/api",
	"review_target": "branch:feat/auth",
	"file": "src/api.rs",
	"side": "new",
	"start_line": 42,
	"end_line": 48,
	"comment": {
		"id": "9f8e7d6c",
		"author": "agent",
		"author_name": "pi",
		"body": "Agreed, I can extract that helper.",
		"created_at": 1764000060
	}
}
```

For file-level threads, `side`, `start_line`, and `end_line` are `null` (and `anchored_code` is `null` in `list`, `show`, and `new`).

`lumiere thread resolve --json` and `lumiere thread reopen --json` always return a JSON array of resolution objects:

```json
[
	{
		"id": "1a2b3c4d",
		"repository": "api",
		"repository_path": "/path/to/api",
		"review_target": "branch:feat/auth",
		"file": "src/api.rs",
		"side": "new",
		"start_line": 42,
		"end_line": 48,
		"resolved": true,
		"changed": true
	}
]
```

---

## `lumiere review`

Inspect and clear saved reviews (threads and viewed file or hunk marks). Works from a single repository or from a multi-repository workspace folder.

### `lumiere review list`

```text
lumiere review list [--json] [--repo <PATH>]
```

Lists stored reviews for the repository (or every child repository in a workspace), marking `(current)` on the active target and showing thread and viewed-file counts.

| Option          | Description                                                      |
| --------------- | ---------------------------------------------------------------- |
| `--json`        | Emit structured JSON instead of plain text                       |
| `--repo <PATH>` | Repository or workspace folder path (default: current directory) |

With `--json`, returns an array of review summary objects:

```json
[
	{
		"repository": "api",
		"repository_path": "/path/to/api",
		"target": "branch:feat/auth",
		"current": true,
		"threads": 2,
		"open_threads": 1,
		"awaiting_agent": 1,
		"viewed_files": 4,
		"last_seen_head": "a1b2c3d4...",
		"updated_at": 1764000000
	}
]
```

### `lumiere review clear`

```text
lumiere review clear [--target <TARGET> | --all] [--repo <PATH>]
```

Clears saved threads and viewed marks for the current branch's review by default.

| Option              | Description                                                                                                                                           |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--target <TARGET>` | Clear a specific review target, such as `feat/auth`, `branch:feat/auth`, `pr:owner/repo#42`, or a commit SHA prefix (cannot be combined with `--all`) |
| `--all`             | Clear all saved reviews in the repository or workspace                                                                                                |
| `--repo <PATH>`     | Repository or workspace folder path (default: current directory)                                                                                      |

---

## `lumiere skill`

Install, remove, or inspect the built-in `lumiere` coding-agent skill (`SKILL.md`) so agents know how to use `lumiere thread` and `lumiere review` commands without running `--help`.

### `lumiere skill setup`

```text
lumiere skill setup [--agent <AGENT>]... [--project]
```

Writes or updates the embedded `lumiere` skill for every detected coding agent (`claude`, `codex`, `opencode`, `pi`, `agy`, `vibe`), reporting `created`, `updated`, or `unchanged` for each target.

- **Global install (default):** Writes `~/.claude/skills/lumiere/SKILL.md` for Claude Code (honoring `$CLAUDE_CONFIG_DIR`) and `~/.agents/skills/lumiere/SKILL.md` for Codex, OpenCode, Pi, Antigravity, and Mistral Vibe. If no supported agent is detected, falls back to `~/.agents/skills/lumiere/SKILL.md`.
- **Project install (`--project`):** Writes `.claude/skills/lumiere/SKILL.md` and/or `.agents/skills/lumiere/SKILL.md` inside the current directory.

| Option            | Description                                                                                  |
| ----------------- | -------------------------------------------------------------------------------------------- |
| `--agent <AGENT>` | Target specific agent(s): `claude`, `codex`, `opencode`, `pi`, `agy`, or `vibe` (repeatable) |
| `--project`       | Install into the current directory instead of your home directory                            |

### `lumiere skill remove`

```text
lumiere skill remove [--agent <AGENT>]... [--project]
```

Removes the installed `lumiere` skill file (and its empty `lumiere/` folder) from all supported agents, or only the named `--agent` values.

| Option            | Description                                                                                |
| ----------------- | ------------------------------------------------------------------------------------------ |
| `--agent <AGENT>` | Remove only from the named agent(s): `claude`, `codex`, `opencode`, `pi`, `agy`, or `vibe` |
| `--project`       | Remove from the current directory instead of your home directory                           |

### `lumiere skill show`

```text
lumiere skill show
```

Prints the built-in `SKILL.md` content to stdout.
