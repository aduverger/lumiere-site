# Threads, Storage & Agent Protocol

Lumiere's review loop is designed so the interactive TUI (`lumiere diff`) and external CLI commands (`lumiere thread ...`, `lumiere review ...`) can read and update the same review concurrently without clobbering each other.

## Data model (`src/review/thread.rs` and `src/review/store.rs`)

Each review session is stored as a `Review` record scoped to `(repository_common_dir, ReviewTarget)` containing both `threads` and `viewed` state:

- **`ReviewTarget`:** `Branch { name }`, `Pr { owner, repo, number }`, `Commit { sha }`, or `Detached`. Reviewing an explicit range such as `main..feat/auth` from `main` resolves to `Branch { name: "feat/auth" }`, sharing the same review as checking out `feat/auth`.
- **`Thread` records:**
  - **`id`:** 8-hex-character identifier (for example, `1a2b3c4d`).
  - **`file` (`filename`):** Repository-relative path.
  - **`target`:** Either `AnnotationTarget::File` or `AnnotationTarget::LineRange { side: Old | New, start_line, end_line }` (1-indexed inclusive).
  - **`anchor_text` / `context_before` / `context_after`:** Exact text of the anchored lines plus up to 2 surrounding lines on the same side, used to relocate threads across edits (including disambiguating duplicate lines) and provide context to agents.
  - **`outdated` / `resolved`:** Lifecycle flags.
  - **`comments`:** Ordered list of `Comment { id, author: Human | Agent, author_name, body, created_at, state: Draft | Queued | Sent, unread }`. New agent replies default to `unread: true` (omitted when `false` for v2 compatibility) and carry the calling harness name via `--author` or parent-process detection.
- **`ViewedState`:**
  - **`files` (`BTreeMap<path, ViewedFileState>`):** Stores a length-prefixed SHA-256 `fingerprint` of `(old_content, new_content)`, a `viewed` boolean, and a `BTreeSet<HunkFingerprint>` (`{ change, context }` text-only hashes without line numbers).
  - **`commits`:** Per-commit map used by `--stacked` so each commit SHA tracks its own viewed files and hunks independently inside the branch's review.

### Visibility, turn-taking, and staleness rules

- **Drafts and queued comments (`state: "draft" | "queued"`):** Pressing `Esc` (or clicking outside) while composing saves a persisted `draft` that stays out of `s` and quit prompts; `Alt+Enter` / `Ctrl+S` saves as `queued` for batch sending with `s`; `Enter` sends immediately. All `lumiere thread` subcommands filter out unsent (`draft` and `queued`) comments, and a thread containing no `sent` comments is invisible to agents.
- **Awaiting agent (`thread.awaiting_agent()`):** True when a thread is open (`!resolved`) and its most recent sent comment was written by `Author::Human`.
- **Outdated anchor refresh (`refresh_anchors`):** On every diff reload:
  - File-level threads become outdated only if the file leaves the diff.
  - Line-range threads check whether `start_line..=end_line` still matches `anchor_text`. If not, Lumiere scans the same panel side for `anchor_text`. A unique match shifts `start_line..=end_line`, multiple matches are disambiguated using `context_before` and `context_after`, and zero or still-ambiguous matches set `outdated = true`.
- **Viewed-file and viewed-hunk staleness (`match_viewed_hunks`):**
  - A file stays marked viewed only if its `(old_content, new_content)` fingerprint still matches.
  - Saved `HunkFingerprint` values match in two passes: (1) exact `(change, context)` match to tell apart duplicate hunks in different functions, then (2) unique `change`-only fallback so edits to an adjacent unchanged line do not unmark a unique hunk. Adding lines or editing another hunk unmarks the file checkbox while keeping untouched hunks dimmed.

## Concurrent persistence (`src/review/store.rs`)

Reviews are saved outside the repository working tree so `git status` stays clean:

```text
<state_dir>/lumiere/<sha256(canonical_common_dir)[..16]>/reviews/<sha256(target_key)[..16]>.json
```

`<state_dir>` is `$XDG_STATE_HOME` (default `~/.local/state`) on Linux and `~/Library/Application Support` on macOS. Hashing the shared VCS common directory (`git --git-common-dir` or `.jj/repo`) lets linked `git worktree` checkouts and Jujutsu workspaces share reviews. Empty reviews (zero threads and zero viewed marks) are never written, and are removed if cleared, so untouched branches leave no files on disk.

### Review file schema (v2)

```json
{
	"version": 2,
	"repository": "/path/to/repo/.git",
	"target": {
		"kind": "branch",
		"name": "feat/auth"
	},
	"last_seen_head": "a1b2c3d4...",
	"updated_at": 1764000000,
	"threads": [
		{
			"id": "1a2b3c4d",
			"file": "src/ui/mod.rs",
			"target": {
				"kind": "line_range",
				"side": "new",
				"start_line": 42,
				"end_line": 48
			},
			"anchor_text": "...",
			"context_before": "...",
			"context_after": "...",
			"created_at": 1764000000,
			"resolved": false,
			"outdated": false,
			"comments": [
				{
					"id": "9f8e7d6c",
					"author": "human",
					"author_name": "you",
					"body": "Should this restore flags on panic?",
					"created_at": 1764000000,
					"state": "sent"
				}
			]
		}
	],
	"viewed": {
		"files": {
			"src/ui/mod.rs": {
				"fingerprint": "9f86d081884c7d659a2feaa0c55ad015",
				"viewed": true,
				"hunks": [{ "change": "4b227777d4dd1fc6", "context": "e3b0c44298fc1c14" }]
			}
		}
	}
}
```

### Lock-and-rename write protocol

Every mutation goes through `ReviewStore::update`:

1. Acquire an exclusive OS advisory lock (`File::lock`, Rust 1.89+) on a sibling `<target-hash>.lock` file.
2. Re-read `<target-hash>.json` from disk inside the lock so concurrent replies from an agent or viewed marks from another window are never lost.
3. Reject files whose `version != 2` without overwriting them.
4. Run the mutation closure. If neither `threads` nor `viewed` changed, skip writing.
5. If the review is now empty, delete `<target-hash>.json`. Otherwise serialize to a sibling temp file (`<target-hash>.json.<pid>.tmp`) and atomically `fs::rename` it over `<target-hash>.json`.

### Live TUI pickup without filesystem watches

On each event-loop tick, `AppState::reload_review_if_changed()` compares `StoreStamp` (`(modified_time, len)` from a single `stat()` call) against the last loaded stamp. Whenever `lumiere thread {new, reply, resolve, reopen}`, `lumiere review clear`, or another Lumiere window updates the review, the stamp changes, Lumiere reloads `threads` and `viewed` state (preserving GitHub-synced `viewed_files` in PR mode), updates scoped OSC 7501 program status (`id=lumiere`) when unread agent replies arrive (`ui/program_status.rs`), and marks the frame `dirty`. This works even when `--watch` is off.

## Agent host architecture (`src/review/agent/`)

Live and headless agent integration share the `AgentHost` trait in `src/review/agent/mod.rs`, following the same boundary pattern as `vcs::VcsBackend`:

- **`AgentHost`** defines core discovery/messaging operations (`list_agents(scope)`, `find_agent(target_hint)`, `inspect_agent(id)`, `send_message(id, message)`) plus default-implemented lifecycle hooks (`attach_agent(id, scope)`, `detach_agent(id)`, and `detach_active()`) used by headless session hosts.
- **`CompositeHost` (`src/review/agent/composite.rs`)** combines one live multiplexer host (prefixing opaque IDs with `live:<id>`) alongside zero or more `HeadlessHarness` slots (`<harness>:<id>`, currently `pi`, `claude`, `codex`, `opencode`, `vibe`, and opt-in `agy`). It owns the single active `HeadlessSession` slot and per-harness `DiscoveredSessionCache`, discovers live and headless candidates in parallel via `std::thread::scope` (skipping thread creation when no headless harnesses are installed), and detaches the active headless session on switch or drop. Passing `--agent-host headless` (or running outside any supported multiplexer) uses `CompositeHost::headless_only(...)`.
- **`AgentTarget`, `AgentTargetKind`, `AgentStatus`, `AgentState`, and `AgentError`** represent an opaque host-owned ID, human-readable location label, working directory, agent name, live vs. `Session` metadata (summary, recency, `is_new`, `parent_id`, `ForkStatus`), semantic state (`Starting`, `Idle`, `Working`, `Blocked`, `Done`, `Error`, `Other`, `Unknown`), and typed error recoverability (`AgentError::{Recoverable(String), Fatal(String)}`).
- **`AgentLink`** owns attachment state, background worker polling, startup auto-attach (auto-attaching live panes only, never auto-spawning offline sessions unless `--agent-target <harness>:<id|new>` is passed), `Blocked` / `Starting` / fatal-error send guards, recoverable retry after non-fatal headless turn errors without detaching, single-line footer error notices (<= 120 chars), prompt formatting (including a `Diff: <label>` header from `ReviewSource::non_working_tree_diff_label` for non-working-tree diffs, dynamic backtick fences for anchored code, and a `<!-- lumiere:v1 {"repo":"..."} -->` trailer for `pi`), and control-character stripping without exposing host-specific types.
- **Shared host primitives (`mod.rs`, `process.rs`, and `headless.rs`):**
  - `run_cli_output`, `run_cli_text`, and `run_cli_json` enforce a 3-second CLI timeout (`CLI_TIMEOUT`) with concurrent stdout/stderr draining and JSON error extraction.
  - `EnvOverride`, `SessionScope` (`Current` vs. `Named` encoded with `TARGET_ID_SEP = '\x1f'`), `any_env_set`, `join_location`, `ReviewScope::match_cwd`, and `bracketed_paste` eliminate boilerplate across live hosts.
  - `process.rs` holds the canonical `KNOWN_AGENTS` alias/package-dir registry (including `vibe`, `vibe-rs`, `vibe-acp`, `vibe-app-server`, and `mistral-vibe`), `ProcessSnapshot` (single `ps -e -ww -o pid=,ppid=,tty=,stat=,args=` snapshot matching foreground `+` processes, native binaries, and Node/Bun/Deno/Python-wrapped CLIs), `is_interactive_shell`, and batched `capture_process_cwds` (`lsof -a -d cwd -Ffn -p <pids>`).
  - `headless.rs` provides the `HeadlessHarness` and `HeadlessSession` traits, `DiscoveredSessionCache`, unified file-backed attach planning and filename-prioritized JSONL lookup, `PipedChild` / `StderrCollector` subprocess lifecycle, bounded NDJSON and `JsonRpc2Client` framing, FIFO `TurnQueue`, and POSIX shell-wrapped `lumiere` CLI allowlist validation (`is_allowed_lumiere_command` / `is_allowed_lumiere_argv`, permitting `lumiere thread list|show|new|reply|resolve|reopen` and `lumiere review list`).

### Host auto-detection and environment variables

`resolve_host()` applies precedence `--agent-host` -> `agent_host` config -> `detect_host_kind_with()` -> `AgentHostKind::Headless` (`CompositeHost::headless_only`). Only explicit `--agent-host none` (or `agent_host = "none"`) selects `NoopHost`. Auto-detection evaluates terminal and multiplexer environment variables in this order:

| Priority | Host             | Environment variables checked                                        | Notes                                                                                                 |
| -------: | ---------------- | -------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
|        1 | `herdr-core`     | `HC_TERMINAL_ID`, `HC_TERMINAL_SOCKET`                               | Checked first unless `HERDR_ENV=1`, because `hc` preserves the outer terminal's `TERM_PROGRAM`        |
|        2 | `herdr` / `tmux` | `TERM_PROGRAM=herdr` or `TERM_PROGRAM=tmux`                          | Explicit inner multiplexer `TERM_PROGRAM`                                                             |
|        3 | `zellij`         | `ZELLIJ`, `ZELLIJ_SESSION_NAME`                                      | Checked ahead of `TERM_PROGRAM=rex`, because Zellij preserves outer `TERM_PROGRAM`                    |
|        4 | `rex`            | `TERM_PROGRAM=rex`                                                   |                                                                                                       |
|        5 | `herdr`          | `HERDR_ENV=1`, `HERDR_PANE_ID`, `HERDR_SOCKET_PATH`, `HERDR_SESSION` | Also honors `HERDR_BIN_PATH` when invoking `herdr`                                                    |
|        6 | `tmux`           | `TMUX`                                                               | Also reads `TMUX_PANE` to exclude Lumiere's own pane                                                  |
|        7 | `cmux`           | `CMUX_SURFACE_ID`, `CMUX_SOCKET_PATH`, `CMUX_WORKSPACE_ID`           |                                                                                                       |
|        8 | `rex`            | `REX_SESSION`, `REX_BLOCK`                                           |                                                                                                       |
|        9 | `kitty`          | `KITTY_LISTEN_ON`                                                    | Requires an exported socket so `kitty @` never collides with `/dev/tty`. Also reads `KITTY_WINDOW_ID` |
|       10 | `iterm2`         | `ITERM_SESSION_ID`, `TERM_PROGRAM=iTerm.app`                         | macOS only                                                                                            |

### Non-blocking `AgentWorker`

Shelling out to a multiplexer CLI or starting a headless agent subprocess can take tens to hundreds of milliseconds. To keep startup and typing responsive, `AgentWorker::spawn` runs a dedicated background thread sharing an `Arc<dyn AgentHost>` over `std::sync::mpsc` channels:

- **`AgentRequest::Attach`:** Dispatched immediately on startup before the first frame (auto-attaching live panes, or attaching an explicit `--agent-target <harness>:<id|new>`) and updates the footer as soon as discovery finishes.
- **`AgentRequest::AttachSession` / `DetachActive`:** Moves headless `attach_agent` and `detach_active` onto the worker with generation tracking and FIFO worker-owned active-session cleanup, showing `starting` in the footer while a subprocess initializes. On `AgentLink::drop`, a `SeqCst` teardown barrier ensures in-flight attaches and detaches finish cleanly without orphaning child processes or dropping final fork snapshots.
- **`AgentRequest::Refresh`:** Dispatched every 250 ms for attached headless sessions (in-memory state) and every 3 seconds for live multiplexer panes without overlapping in-flight refreshes. Stale responses are dropped by opaque `id` and `refresh_generation` comparison so pre-send polls cannot clobber retry state.
- **`AgentRequest::FindCandidates`:** Dispatched when the user presses <kbd>A</kbd>, opening the three-tab `Live` / `Sessions` / `+ New` picker right away with cached candidates and refreshing it live when discovery completes.

### Headless session hosts and `ForkLedger`

#### Smart fork-and-reuse ledger (`src/review/agent/fork_ledger.rs`)

Lumiere tracks forked headless review sessions in `<state_dir>/lumiere/headless-forks.json` (`version: 1`, updated via atomic lock + rename) alongside per-fork non-blocking OS advisory locks (`<state_dir>/lumiere/locks/<harness>-<hash>.lock` via `File::try_lock()`):

- Stores `parent_snapshot` and `fork_snapshot` (`modified_ms` plus optional `byte_len` for file-backed sessions; timestamp-only comparison for server-backed sessions such as AGY ACP).
- When attaching a parent session: if parent and fork snapshots are unchanged and the fork lock is acquired, Lumiere resumes the existing review fork (`ForkStatus::ResumableFork` -> `fork` badge). If the parent moved ahead, Lumiere creates a fresh fork from the updated parent (`ForkStatus::ParentUpdated` -> `updated` badge).
- Lumiere-exclusive child forks stay folded onto their parent row in the `Sessions` tab; once a fork is externally resumed or edited, it surfaces as a standalone session row and the parent stops advertising `fork`. Unused `+ New` sessions that never flushed to disk are pruned on detach.

#### Pi RPC host (`src/review/agent/pi_rpc.rs`, `pi_readonly_shim.mjs`)

- Auto-enabled when `pi` is on `PATH`. Discovers local sessions under `PI_CODING_AGENT_SESSION_DIR`, `PI_CODING_AGENT_DIR`, or `~/.pi/agent/sessions/--<encoded-cwd>--`, ranking direct repository matches ahead of parent workspace matches, and exposes `+ New` (`pi:new`). Attaching uses cached discovery metadata with a single `stat` refresh and filename-prioritized JSONL lookup on cache misses.
- Spawns `pi --mode rpc` with `--fork`, `--session`, or new-session arguments, reads the active `sessionId`/`sessionFile` via `get_state`, sends prompts with `"streamingBehavior": "followUp"`, tracks `agent_start`/`agent_settled` transitions (refreshing fork snapshots on settle and detach), auto-cancels interactive `extension_ui_request` dialogs so headless Pi cannot deadlock, and shuts down cleanly via stdin EOF with a timed kill fallback. Propagates `LUMIERE_BIN` to the running Lumiere executable.
- Supports `pi:direct:<path>` (used by `/lumiere` in-place runs): in `auto` mode, opens the caller's `.jsonl` session directly via `pi --mode rpc --session <path>` without forking or writing `ForkLedger` records while the outer Pi is idle and blocked; in `read-only` mode, always creates a fresh fork (`--fork <path>`, bypassing ledger resume eligibility) so read-only tool restrictions never mutate the caller's interactive session.
- In `read-only` mode, writes a zero-dependency JS shim (`pi_readonly_shim.mjs` materialized to `<state_dir>/lumiere/pi-readonly-tools.js`) registering `lumiere_thread_show` and deferring fallback `lumiere_reply` registration to `session_start` only when no installed extension (such as `@aduverger/pi-lumiere`) already provides it, launches Pi with `-e <shim> --tools read,grep,find,ls,lumiere_reply,lumiere_thread_show --no-mcp`, and omits `bash` while keeping user auth/provider extensions loaded.

#### Claude Code stream-json host (`src/review/agent/claude_stream.rs`)

- Auto-enabled when `claude` is on `PATH`. Passively scans `$CLAUDE_CONFIG_DIR/projects/<encoded-cwd>/*.jsonl` (default `~/.claude/projects/`) and `sessions-index.json`, ranking direct repository matches ahead of parent workspace matches, skipping `agent-*.jsonl` subagents and sidechain-only transcripts, and exposing `+ New` (`claude:new`).
- Spawns `claude -p --input-format stream-json --output-format stream-json --verbose --permission-prompt-tool stdio`, pre-assigning an RFC 4122 v4 UUID (`--session-id`) for new or forked sessions (`--resume <parent> --fork-session --session-id <fork-id>`), completing an `initialize` `control_request` handshake, reusing unchanged unlocked forks via `ForkLedger` (`--resume <fork-id>`), queueing follow-ups in a client-side FIFO across `result` turn boundaries, passing `--add-dir` for extra roots in multi-repo workspaces, and sending an `interrupt` `control_request` on detach if a turn is active. Standalone sessions (`+ New` and parentless resumes) set `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC=1` when unset to cut first-turn startup latency; forks of existing interactive sessions omit it to preserve parent prompt-cache parity.
- In `auto` mode, launches with `--permission-mode auto`, allowing escalated `lumiere thread list|show|new|reply|resolve|reopen` and `lumiere review list` `Bash` commands while denying `AskUserQuestion`, `ExitPlanMode`, and other classifier-escalated `can_use_tool` requests so headless turns cannot stall. In `read-only` mode, launches with `--permission-mode default --tools Read,Grep,Glob,Bash --strict-mcp-config --settings '{"permissions":{"ask":["Bash"]}}' --allowedTools Read,Grep,Glob`, forcing every `Bash` call through `can_use_tool` (even if `~/.claude/settings.json` allows `Bash(*)`) and approving only `Read`, `Grep`, `Glob`, and single-command `lumiere thread list|show|new|reply|resolve|reopen` or `lumiere review list` without shell metacharacters.

#### Codex app-server host (`src/review/agent/codex_app_server.rs`, `codex_ws.rs`)

- Auto-enabled when `codex` is on `PATH`. Passively scans `$CODEX_HOME/sessions/**/*.jsonl` (default `~/.codex/sessions`) and `$CODEX_HOME/session_index.jsonl` directly from disk without spawning `codex app-server` during background discovery (short-circuiting on line 1 `session_meta` for subagent rollouts and out-of-scope CWDs, and prioritizing filename-matching `rollout-...-<id>.jsonl` files on attach). Sends a fire-and-forget `model/list` prewarm right after attach so expired `models_cache.json` refreshes do not block the first comment.
- In `auto` mode on Unix, connects over an in-house zero-dependency RFC 6455 Unix-socket WebSocket client (`codex_ws.rs`) to Codex's shared local daemon socket (`$CODEX_HOME/app-server-control/app-server-control.sock`, starting it idempotently with `codex app-server daemon start` if needed). Attaches directly with `thread/resume` (no fork), isolates notifications and approval requests by `threadId` and Lumiere-owned turn IDs, tracks external TUI/Desktop/IDE turns live, appends Lumiere's state dir and review roots to `workspaceWrite` `writableRoots` on `turn/start` without downgrading `dangerFullAccess` or dropping `networkAccess`, and calls `thread/unsubscribe` on detach without stopping the daemon.
- In `read-only` mode (always, so read-only overrides never downgrade a live shared thread) or when the shared daemon is unavailable, spawns an isolated `codex app-server --stdio` subprocess backed by `ForkLedger` (`thread/fork`, `thread/resume`, `thread/start`). In `auto` fallback, it uses `sandbox: "workspace-write"` and `approvalPolicy: "never"` with `sandbox_workspace_write.writable_roots`; in `read-only` mode, it sets `sandbox: "read-only"`, `approvalPolicy: "on-request"`, and `approvalsReviewer: "user"`, approving only bare or single POSIX shell-wrapped `lumiere thread list|show|new|reply|resolve|reopen` or `lumiere review list` commands without shell metacharacters.

#### Shared ACP v1 host (`src/review/agent/acp.rs`)

Drives **OpenCode** (`opencode acp`, auto-enabled when `opencode` is on `PATH`), **Mistral Vibe** (`vibe-acp`, auto-enabled when `vibe-acp` is on `PATH`), and opt-in **Antigravity** (`agy acp`, via `[agent] headless_agy = true`) over a single warm stdio JSON-RPC 2.0 ACP v1 engine:

- Keeps one initialized subprocess warm per backend across discovery, attach, detach, and session switches (shutting down synchronously on `AgentLink` drop and transparently respawning if it exits or when Antigravity needs a wider sandbox directory set).
- Negotiates `initialize` `agentCapabilities` to choose `session/resume` vs. `session/load` (supporting OpenCode v1 and v2), pass `additionalDirectories` for multi-repo workspaces, and call `session/close` on detach (pruning unused `+ New` sessions from `ForkLedger`).
- Discovers sessions via paginated `session/list` filtered to `ReviewScope` (filtering out OpenCode's `_meta["opencode/child-session"]` subagent rows), supports `+ New` and smart fork/resume (`session/fork` / `session/resume`) via timestamp-only `ForkLedger` snapshots with non-blocking async post-fork snapshot refresh, delivers async `session/prompt` with FIFO follow-up queueing, and awaits `session/cancel` before capturing detach snapshots.
- Merges incremental `session/update` `tool_call` and `tool_call_update` frames into a per-call `(kind, command)` cache so minimal `session/request_permission` payloads (such as `vibe-acp`'s `{ toolCallId }` prompts or OpenCode v1 empty `rawInput`) still enforce `read-only` command allowlisting and fail closed on uncached calls.
- Per-backend permission policies:
  - **OpenCode:** `auto` leaves `opencode.json` intact and replies `allow_once` (never persisting `allow_always` to SQLite). `read-only` sets `OPENCODE_CONFIG_CONTENT` (`permission` map denying edits/writes/patches/subagents, allowing read/search/web tools, asking on `bash` / `external_directory`) and approves only `read`/`search`/`fetch` and verified `lumiere thread list|show|new|reply|resolve|reopen` or `lumiere review list` commands.
  - **Mistral Vibe:** `auto` inherits the user's configured Vibe mode and replies `allow_once`. `read-only` calls `session/set_mode("ask")` and approves only `read`/`search`/`fetch` and verified `lumiere thread list|show|new|reply|resolve|reopen` or `lumiere review list` commands, rejecting edits, subagents (`think`), and other shell commands.
  - **Antigravity (`agy`):** `auto` launches `agy acp --sandbox --add-dir <state_dir>` (plus extra workspace roots) with `session/set_mode("auto")` and rejects `BypassSandbox` requests unless the command is an allowed `lumiere` CLI command (`thread list|show|new|reply|resolve|reopen` or `review list`). `read-only` launches `agy acp` (without `--sandbox`) with `session/set_mode("default")` and approves only `read`/`search`/`think`/`fetch` and verified `lumiere` CLI commands.

### Per-host live multiplexer discovery and delivery internals

#### Rex (`src/review/agent/rex.rs`)

- Discovery runs a Lua script via `rex do -s <session> --json` to read each terminal block's `session`, `process` (foreground PID and CWD), and [OSC 7501 Program Status](https://www.superlogical.com/rex/docs/build/program-status) (`program_status`).
- Supports both Rex 1.0+ (`REX_BLOCK` only) and pre-1.0 (`REX_SESSION`). Direct `--agent-target` lookups query the target block in one `rex do -b <block>` call (passing `-s <block_id>` for full `block:<uuid>` targets so cross-session lookups work without `REX_SESSION`) and read its canonical session from `rex.session_id`.
- Panes qualify only when a known agent's status `owner.pid == foreground.pid` and its CWD falls inside `review_roots`. Candidates are ranked by `updated_at` descending.
- Delivery (`AgentLink::send_comments`) performs a live `inspect_agent` refresh first, aborts on exit or `AgentState::Blocked`, strips non-newline control characters, wraps the payload in bracketed paste (`\x1b[200~...\x1b[201~`), and submits with `rex send-key ... enter`.

#### Herdr TUI (`src/review/agent/herdr.rs`)

- Discovery calls `herdr api snapshot` in one round-trip (targeting the current session via `HERDR_SOCKET_PATH` / `HERDR_SESSION`, or scanning running sessions from `herdr session list --json` when run from outside Herdr).
- Recognized agents in `snapshot.agents` are filtered to `review_roots`, excluding `HERDR_PANE_ID`, and ordered by `(state_change_seq, revision, focused)` descending.
- `inspect_agent` queries `herdr agent get <pane_id>`. Delivery calls `herdr agent prompt <pane_id> <message>`, which applies bracketed paste plus Enter atomically and enforces server-side `agent_blocked` and foreground-process checks.

#### Herdr Core (`src/review/agent/herdr_core.rs`)

- Discovery calls `hc ls --json` for live terminals reporting a known OSC 7501 agent (excluding `HC_TERMINAL_ID`), then calls `hc get --json -- <address>` for foreground process and CWD details, ranking by `status_ms` descending.
- Because `hc` retains the last OSC 7501 status after a program exits back to a shell, both `list_agents` and `inspect_agent` require `state == "live"` and a non-shell `foreground.name`.
- Delivery runs `hc send --json -- <address> <message>` with `HC_TERMINAL_ID` cleared so `hc` applies bracketed paste plus Enter atomically without wrapping the payload in `<hc from="...">` tags (keeping the v1 prompt contract intact), while still refusing `blocked` terminals unless `--force` is passed.

#### tmux (`src/review/agent/tmux.rs`)

- Discovery calls `tmux list-panes -a -F ...`, filters out dead panes, `TMUX_PANE`, and panes outside `review_roots`, and only then captures one `ProcessSnapshot` to match foreground (`+`) coding agents by TTY or PID subtree.
- Candidates rank by `(window_activity, window_active, pane_active)` descending with `AgentState::Unknown`.
- `inspect_agent` re-queries `tmux display-message -p -t <pane_id>` and the live foreground process so exited or suspended agents detach cleanly. Delivery loads a uniquely named buffer via `tmux load-buffer -b <buf> -`, pastes with `tmux paste-buffer -d -p -r -b <buf> -t <pane_id>` (bracketed paste preserving LF newlines and auto-deleting the buffer), and submits with `tmux send-keys -t <pane_id> Enter`.

#### Zellij (`src/review/agent/zellij.rs`)

- Discovery calls `zellij action list-panes --all --json` for the current session (or scans active non-exited sessions from `zellij list-sessions --no-formatting` when outside Zellij), excluding plugins, exited panes, `ZELLIJ_PANE_ID`, and panes outside `review_roots`.
- Uses hybrid detection: when `pane_command` is not an interactive shell, live OSC 7501 `program_status` records (Zellij 0.46+, PascalCase normalized to lowercase) provide full `AgentState` and `blocked` guards. Otherwise `agent_from_cmdline` inspects `pane_command` with `AgentState::Unknown`. Candidates rank by `(updated_ms, is_focused)` descending.
- Delivery pastes with `zellij action paste -p <pane_id> -- <message>` followed by `zellij action write -p <pane_id> 13` (Enter).

#### cmux (`src/review/agent/cmux.rs`)

- Discovery calls `cmux --id-format both tree --all --json` paired with per-window `cmux --id-format both list-workspaces --json` (`current_directory`), filters to terminal surfaces with a TTY (excluding `CMUX_SURFACE_ID`), and then captures one `ProcessSnapshot` to match foreground agents within `review_roots`.
- Candidates rank by `(workspace_selected, focused, selected)` descending with `AgentState::Unknown`. Target hints accept surface UUIDs or refs (such as `surface:2`) and resolve to the canonical UUID. `inspect_agent` queries `tree` only without re-fetching workspace CWDs.
- Delivery pipes the prompt via stdin to `cmux paste --surface <id> --submit -`, using cmux's native bracketed-paste path and server-side Draft/Dialog guard.

#### Kitty (`src/review/agent/kitty.rs`)

- Requires `KITTY_LISTEN_ON` so `kitty @ --to <addr>` talks over its Unix socket rather than racing Lumiere's `/dev/tty`. Parses `kitty @ --to <addr> ls` across OS windows, tabs, and windows, excluding `is_self` and `KITTY_WINDOW_ID`.
- Uses hybrid detection with zero `ps` calls: when `!at_prompt`, live OSC 7501 `program_status` entries (ranking `blocked` > `error` > `done` > `working` > `idle`, ignoring unseen post-exit `done`/`error` records once the foreground process is no longer an agent) provide full `AgentState` and `blocked` guards. Otherwise `agent_from_argv` inspects `foreground_processes[].cmdline` with `AgentState::Unknown`. Effective CWD prefers the matched foreground process's `cwd` over the window's `cwd`.
- Candidates rank by `(os_window_focused || os_window_active, tab_focused || tab_active, is_focused, is_active, last_focused_at_ms)` descending. Targeted lookups (`find_agent` and `inspect_agent`) use `kitty @ --to <addr> ls --match id:<N>`.
- Delivery pipes one `bracketed_paste(message)` payload to `kitty @ --to <addr> send-text --match id:<N> --stdin` (avoiding Kitty's per-1024-byte chunk wrapping in `--bracketed-paste=enable`), followed by a separate `send-text --match id:<N> --stdin` carrying `\r`.

#### iTerm2 (`src/review/agent/iterm2.rs`)

- Discovery runs a JXA script via `osascript -l JavaScript` (checking `app.running()` first so it never launches iTerm2) across windows, tabs, and sessions (`id`, `name`, `tab_title`, `tty`, `variable({ named: "path" })`, `isAtShellPrompt`), paired with one `ProcessSnapshot` to match foreground coding agents by TTY and PID, excluding the normalized `ITERM_SESSION_ID` GUID (`w0t0pN:<UUID>` -> `<UUID>`).
- Sessions missing iTerm2 Shell Integration `path` fall back to one batched `capture_process_cwds` (`lsof`) call restricted to matched agent PIDs. Candidates rank by `(window_active, tab_active, session_active)` descending with `AgentState::Unknown`. `inspect_agent` short-circuits on the matching session ID and skips both `path` lookup and `lsof`.
- Delivery pipes `bracketed_paste(message)` over stdin (read via `NSFileHandle.fileHandleWithStandardInput` to avoid argv limits and script escaping) to `session.write({ text, newline: false })`, followed by a separate write carrying `\r`.

## `pi` extension split lifecycle (`pi-extension/`)

Split orchestration lives in `pi-extension/mux.ts` and transcript rendering / `lumiere_reply` live in `pi-extension/review-display.ts`, wired together by `pi-extension/index.ts`.

Host detection mirrors Rust precedence (`HC_TERMINAL_ID` first unless `HERDR_ENV=1`, then `BASE_MUX_DETECTORS` with `TERM_PROGRAM` promotion for `herdr`, `tmux`, and `rex`). All three execution paths keep `stdout` attached to the real TTY and redirect only `stderr` to a temp file so startup/crash diagnostics surface in `pi` without breaking `$EDITOR` resume (Lumiere also resets its back buffer via `Terminal::resize()` and binds `$EDITOR` stdio to `/dev/tty` when redirected):

1. **Rex native wait:** Detects Rex from `REX_BLOCK` alone (passing `-s <session>` only when legacy `REX_SESSION` is set), calls `rex split ... --wait` directly with `exec` so Rex titles the split pane `lumiere`, zooms the new pane, and captures `stderr` into a temp file.
2. **Shared script-based split (`runScriptSplit`):** Used by Herdr TUI, Herdr Core (`herdr-app`), tmux, Zellij, cmux, Kitty, and iTerm2. Writes a temporary wrapper script (`run.sh`) that runs `lumiere`, redirects `stderr`, and atomically writes the exit status to a temp file, then polls for that status file while checking pane liveness so manually closed panes exit cleanly.
3. **In-place headless RPC (`runInPlace`):** When no split host is available (or macOS Automation permission is denied in iTerm2), requires `pi` to be idle, preserves any active `/tree` leaf, suspends `pi`'s TUI, and runs `lumiere` with `--agent-host headless --agent-target pi:direct:<file>` (or `pi:new` when unpersisted; always freshly forked when `read-only`). On exit, if the session file changed, `pi` reloads it via `switchSession` (or warns to `/resume` if reload is cancelled).

Incoming review prompts (both `ShellCli` and `read-only` `PiTools`) carry the versioned `<!-- lumiere:v1 {...} -->` trailer so `pi` can render them cleanly in `natural` mode (passing non-working-tree `Diff:` context lines to the model while hiding them in transcript display) while `lumiere_reply` posts structured replies via `lumiere thread reply --json`.
