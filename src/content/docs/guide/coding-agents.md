# Coding Agents & Multiplexers

Lumiere connects to coding agents in two ways so you can review code and discuss fixes in one loop:

- **Live panes:** Attach to a coding agent already running interactively in a nearby terminal or multiplexer pane.
- **Headless sessions:** Attach directly to a local agent conversation (or start a new one) in the background, with no terminal multiplexer and no second TUI pane required.

Outside both, Lumiere still works cleanly through stdout export, and `/lumiere` inside `pi` runs live two-way reviews in place via headless RPC even without a multiplexer.

## Live panes vs. headless sessions

| Mode         | When to use it                                                                                              | Startup behavior                                                                             | Supported hosts / harnesses                                                                                                                                                                 |
| ------------ | ----------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Live**     | You already have a coding agent running beside Lumiere in a terminal or multiplexer                         | Auto-attaches to the most recently active live agent in your repo or workspace               | Rex, Herdr, tmux, Zellij, cmux, Kitty, iTerm2 (all recognized agents)                                                                                                                       |
| **Sessions** | You are outside a supported multiplexer (or over plain SSH), or want to continue a past conversation inline | Never auto-spawns offline sessions; attach from <kbd>A</kbd> or pass `--agent-target` on CLI | **pi** (`pi --mode rpc`), **Claude Code** (`stream-json`), **Codex** (`codex app-server`), **OpenCode** (`opencode acp`), **Mistral Vibe** (`vibe-acp`), opt-in **Antigravity** (`agy acp`) |

Both modes use the exact same inline review threads, queued batches, and live reply pickup.

## Using the Agents picker

Press <kbd>A</kbd> at any time to open the three-tab **Agents** picker (`Live`, `Sessions`, and `+ New`). If a headless session is already attached, or if no live agents are running and sessions exist, the picker opens on `Sessions` automatically. When no live agents or sessions exist yet for the repository and headless harnesses are installed, it opens directly on `+ New`.

- **Switch tabs:** Press <kbd>Tab</kbd> or <kbd>Shift+Tab</kbd> (on the non-typing `Live` and `+ New` tabs you can also use <kbd>h</kbd>/<kbd>l</kbd>, arrow keys, or <kbd>1</kbd>/<kbd>2</kbd>/<kbd>3</kbd>).
- **Filter sessions:** On the `Sessions` tab, start typing immediately to fuzzy-filter by harness, session title, or ID. Matching `+ New <harness> session` targets appear below matching existing sessions so you can start a fresh session from the filter box without crowding the default list. Move with <kbd>Up</kbd>/<kbd>Down</kbd> or <kbd>Ctrl+J</kbd>/<kbd>Ctrl+K</kbd> (<kbd>Ctrl+N</kbd>/<kbd>Ctrl+P</kbd>), press <kbd>Enter</kbd> to attach, or select `none (detach)` to disconnect.
- **Start a new headless session:** Switch to the `+ New` tab and press <kbd>Enter</kbd> on any installed harness (`+ pi`, `+ claude`, `+ codex`, `+ opencode`, `+ vibe`, or opt-in `+ agy`).
- **Read session badges:** Rows on the `Sessions` tab show relative recency (`just now`, `5m ago`, `2h ago`) alongside fork status when relevant:
  - `fork`: Lumiere already has a dedicated review fork for this session and will resume it cleanly.
  - `updated`: The parent session has new activity since Lumiere's last fork; attaching creates a fresh fork from the updated parent.
- **Non-blocking attach:** While a headless session initializes, the footer shows `· <agent> starting` so you can keep navigating the diff right away.

<figure class="screenshot-card">
  <img src="../assets/screenshots/agents.png" alt="Three-tab Agents picker listing live panes, headless sessions, and new session launchers" />
  <figcaption>Press <kbd>A</kbd> to switch between running live panes, local headless sessions, or <code>+ New</code> session launchers.</figcaption>
</figure>

## Headless sessions

Headless sessions let Lumiere talk directly to a coding agent's native protocol in the background, without needing a split pane or terminal multiplexer.

### How your conversations stay safe

Lumiere avoids colliding with your existing conversations, using the strategy that fits each harness:

- **Smart fork-and-reuse (`pi`, `claude`, `opencode`, `vibe`, opt-in `agy`, and `codex` in `read-only` or fallback mode):** Lumiere never modifies an existing session in place. When you attach to a prior conversation, Lumiere creates a Lumiere-owned review fork and tracks it in `headless-forks.json` inside Lumiere's state directory.
  - Re-attaching while the parent session is unchanged resumes that same review fork (`fork` badge) so your previous review context stays intact.
  - If you continue the parent session outside Lumiere, the picker marks it `updated` and creates a fresh fork from the latest parent state the next time you attach.
  - If you later open a Lumiere fork directly in your agent CLI, it surfaces as a standalone session row in the picker.
  - Choosing a harness from the `+ New` tab starts a fresh session owned by Lumiere and resumes it directly on subsequent attaches (unused sessions that never received a prompt are cleaned up on detach).
  - For **Mistral Vibe**, sessions currently open in another Vibe window still appear in `Sessions`; attempting to fork an actively open session surfaces Vibe's lock error in a `Cannot attach agent` dialog.
- **Live shared-daemon attach (`codex` in default `auto` mode on Unix):** Lumiere connects directly to Codex's local `app-server` daemon socket (`thread/resume`) without forking. Your review stays live-synced with any open Codex TUI, Desktop, or IDE window on the same thread, and Lumiere automatically queues comments if an external Codex turn is currently running.

### Supported headless harnesses

| Harness                       | Activation                                                         | Session discovery                                                                              | Attach model                                                                                                                    | CLI `--agent-target` examples           |
| ----------------------------- | ------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- |
| **pi** (`pi --mode rpc`)      | Auto-enabled when `pi` is on `PATH`                                | Scans `PI_CODING_AGENT_SESSION_DIR`, `PI_CODING_AGENT_DIR`, or `~/.pi/agent/sessions`          | Smart fork-and-reuse (`+ New` resumes directly; `/lumiere` in place uses direct RPC in `auto` mode)                             | `pi:new`, `pi:<session-id>`             |
| **Claude Code** (`claude`)    | Auto-enabled when `claude` is on `PATH`                            | Passively scans `$CLAUDE_CONFIG_DIR/projects` (`~/.claude/projects`) and `sessions-index.json` | Smart fork-and-reuse (`--resume --fork-session`; `+ New` resumes directly; `--add-dir` for workspaces)                          | `claude:new`, `claude:<session-id>`     |
| **Codex** (`app-server`)      | Auto-enabled when `codex` is on `PATH`                             | Passively scans `$CODEX_HOME/sessions` (`~/.codex/sessions`) and `session_index.jsonl`         | Shared local daemon in `auto` mode (no fork); isolated forked `--stdio` in `read-only` or fallback                              | `codex:new`, `codex:<thread-id>`        |
| **OpenCode** (`opencode acp`) | Auto-enabled when `opencode` is on `PATH`                          | Paginated `session/list` via a warm `opencode acp` subprocess (hides child subagent sessions)  | Smart fork-and-reuse (`session/fork` / `session/resume`, falling back to `session/load` on v1; `additionalDirectories` support) | `opencode:new`, `opencode:<session-id>` |
| **Mistral Vibe** (`vibe-acp`) | Auto-enabled when `vibe-acp` is on `PATH`                          | Paginated `session/list` via a warm `vibe-acp` subprocess                                      | Smart fork-and-reuse (`session/fork` / `session/resume`; passes `additionalDirectories` for workspaces)                         | `vibe:new`, `vibe:<session-id>`         |
| **Antigravity** (`agy acp`)   | Opt-in: set `headless_agy = true` under `[agent]` in `config.toml` | Paginated `session/list` via a warm `agy acp` subprocess                                       | Smart fork-and-reuse (`+ New` resumes directly; `--add-dir` for multi-repo workspaces)                                          | `agy:new`, `agy:<session-id>`           |

> **Antigravity (`agy`) note:** Live multiplexer pane attachment for `agy` works out of the box without any config change. Only headless `agy acp` sessions require opting in with `headless_agy = true` under `[agent]` in `~/.config/lumiere/config.toml`.

### Headless permission modes

Choose how much access headless sessions have with `--headless-permissions` or `[agent] headless_permissions` in [Configuration & Themes](../reference/configuration.md#agent):

```bash
# Default: allows replying to threads and editing code when you approve a fix
lumiere diff --watch --agent-target pi:new

# Pure review / Q&A: restrict the headless session to reading files and replying to threads
lumiere diff --headless-permissions read-only --agent-target codex:new

# Skip multiplexer probing and use headless session hosts only
lumiere diff --agent-host headless
```

- **`auto` (default):** Pairs with `--watch` so you can approve a fix in a review thread and watch the agent apply it.
  - **Claude Code:** Runs with `--permission-mode auto`, allowing escalated `lumiere thread reply` / `show` commands while denying interactive prompts (`AskUserQuestion`, `ExitPlanMode`) and other classifier-escalated actions so headless turns never stall.
  - **Codex:** On the shared daemon, preserves the thread's existing sandbox and approval policy while ensuring Lumiere's state directory and review roots are writable in `workspace-write` mode.
  - **OpenCode:** Keeps your existing `opencode.json` rules unchanged and replies `allow_once` to permission prompts without saving permanent `allow_always` grants to SQLite.
  - **Mistral Vibe:** Inherits your configured Vibe mode and replies `allow_once` so user deny rules and OS sandbox settings stay intact without creating permanent grants.
  - **Antigravity (`agy`):** Runs `agy acp --sandbox --add-dir <state_dir>` (plus extra workspace roots) in `auto` mode and rejects sandbox bypasses other than `lumiere thread reply` / `show`.
- **`read-only` (opt-in):** Restricts the session to inspecting code and answering review threads, blocking file edits and arbitrary shell commands:
  - **pi:** Works out of the box without `@aduverger/pi-lumiere` and without exposing `bash`. Lumiere injects a local JS tool shim exposing `lumiere_reply` and `lumiere_thread_show` alongside `read`, `grep`, `find`, and `ls`.
  - **Claude Code:** Runs in `default` permission mode with `--tools Read,Grep,Glob,Bash` and `--strict-mcp-config`, forcing every `Bash` call through Lumiere's approval handler (even if `~/.claude/settings.json` allows `Bash(*)`) and allowing only `Read`, `Grep`, `Glob`, and single-command `lumiere thread reply` / `lumiere thread show`.
  - **Codex:** Always uses an isolated forked `codex app-server --stdio` process with `sandbox: "read-only"` so read-only reviews never downgrade a live shared Codex thread, auto-approving only `lumiere thread reply` and `lumiere thread show`.
  - **OpenCode:** Injects `OPENCODE_CONFIG_CONTENT` (denying edits, writes, patches, and subagents; allowing read, search, and web tools; prompting on `bash` and `external_directory`) and approves only `read`, `search`, `fetch`, and single-command `lumiere thread reply` / `lumiere thread show`.
  - **Mistral Vibe:** Switches the session into `ask` mode (`session/set_mode("ask")`) and approves only `read`, `search`, `fetch`, and single-command `lumiere thread reply` / `lumiere thread show`, rejecting edits, subagents (`think`), and other shell commands.
  - **Antigravity (`agy`):** Launches `agy acp` (without `--sandbox`) in `default` mode, approving only read/search/think/fetch tools and `lumiere thread reply` / `lumiere thread show`.

### Starting, sending, errors, and quitting with a headless session

- **While starting:** Sending a comment while a headless session is still starting returns an error instead of dropping your note.
- **Recoverable errors vs. crashes:** If a headless turn fails (for example, an API or tool error) while the underlying process or connection is still alive, Lumiere shows a single-line error notice in the footer and lets you retry or send another comment right away without detaching. If the process or connection exits unexpectedly (a fatal error), Lumiere shows the exit reason in the footer, keeps your comments queued, and waits for you to re-attach from <kbd>A</kbd>.
- **Quitting safely (<kbd>q</kbd>):** If a headless session is still starting or actively replying, Lumiere asks for confirmation before stopping it. If you have queued comments while attached to a headless session, the quit modal lets you exit while keeping them queued or cancel (omitting "Send and exit", since exiting stops the background session before it can answer).

## Live panes and supported multiplexers

When you open `lumiere diff` inside a supported terminal or multiplexer, Lumiere looks for running coding agents in the background without slowing down startup:

1. It detects the terminal or multiplexer you are running inside.
2. It finds coding agents working in the repository or workspace you are reviewing (including agents running in a parent workspace directory when reviewing a single repository).
3. It attaches to the most recently active live agent and displays its name (and live status, when supported) in the footer, such as `· pi idle` or `· claude`.
4. While the review stays open, Lumiere keeps the agent's status updated in the background and emits OSC 7501 program status updates when unread thread replies arrive, so multiplexers that support it can surface unread replies automatically.

### Recognized coding agents

In live panes, Lumiere recognizes **pi**, **Claude Code** (`claude`), **Codex**, **OpenCode**, **Mistral Vibe** (`vibe` / `vibe-rs`), **Antigravity** (`agy`), **Hermes**, and **Grok** (`grok` and `grok-build`). Inside Herdr TUI, it also recognizes any additional agents reported by Herdr (such as Gemini and Cursor).

### Supported terminals and multiplexers

| Host                                            | Setup needed                                                  | Live status (`idle`/`working`/`blocked`) | Waiting-for-input guard         | `/lumiere` in `pi`              |
| ----------------------------------------------- | ------------------------------------------------------------- | ---------------------------------------- | ------------------------------- | ------------------------------- |
| **[Rex](https://rex.dev)**                      | None (supports Rex 1.0+ `REX_BLOCK` and legacy `REX_SESSION`) | Yes                                      | Yes                             | Zoomed split                    |
| **[Herdr Core (`hc`)](https://herdr.dev)**      | None                                                          | Yes                                      | Yes                             | Zoomed split (with `herdr-app`) |
| **[Herdr TUI](https://herdr.dev/tui/)**         | None                                                          | Yes                                      | Yes                             | Zoomed split                    |
| **[tmux](https://github.com/tmux/tmux)**        | None                                                          | No                                       | No                              | Zoomed split                    |
| **[Zellij](https://zellij.dev)** (0.44+)        | None                                                          | Yes on 0.46+                             | Yes on 0.46+                    | Zoomed split                    |
| **[cmux](https://github.com/manaflow-ai/cmux)** | None                                                          | No                                       | Yes                             | Side-by-side split              |
| **[Kitty](https://sw.kovidgoyal.net/kitty/)**   | Enable remote control socket in `kitty.conf` (see below)      | Yes (when agent reports status)          | Yes (when agent reports status) | Side-by-side split              |
| **[iTerm2](https://iterm2.com)** (macOS)        | Approve macOS Automation prompt once                          | No                                       | No                              | Side-by-side split              |

### Setup notes for specific terminals

- **Kitty:** Add two lines to `kitty.conf` and restart Kitty so Lumiere can talk to Kitty over its socket instead of the active terminal:

  ```conf
  allow_remote_control socket-only
  listen_on unix:/tmp/kitty
  ```

- **iTerm2 (macOS):** macOS prompts once for Automation permission so Lumiere can inspect sessions and open splits. Enabling iTerm2 Shell Integration is optional, and makes working-directory lookup faster.
- **Overriding detection:** If you run nested multiplexers, want to target a multiplexer from an external terminal, or want headless sessions only, pass `--agent-host <HOST>` (or set `agent_host` in [configuration](../reference/configuration.md)). You can also pin a specific pane, agent, or headless session at startup with `--agent-target <TARGET>` (for example `--agent-target pi:new`).

## Safety checks before sending

Before Lumiere sends comments to a live agent pane, it checks that the pane is ready to receive them:

- **Exited-agent guard:** On every supported host, Lumiere verifies the agent is still running in the foreground before sending. If the agent exited back to your shell, Lumiere detaches and refuses to paste comments into your shell prompt.
- **Waiting-for-input guard:** On hosts that know whether an agent is waiting on a confirmation or permission prompt, Lumiere keeps your comments queued and shows `<agent> is waiting for you` instead of submitting into the prompt. Answer the agent, then press <kbd>s</kbd> to send.
- **Safe multi-line delivery:** Multi-line comments are pasted as one block and submitted once, rather than sending line by line.

## Working over SSH

Local macOS terminals such as iTerm2, cmux, and Kitty run on your laptop rather than on the remote machine, so a remote `lumiere` process cannot inspect or type into their local panes over plain SSH.

When working on a remote machine, you have two options:

- **Headless sessions directly over SSH:** If `pi`, `claude`, `codex`, `opencode`, `vibe-acp`, or opt-in `agy` is installed on the remote machine, open `lumiere diff`, press <kbd>A</kbd>, and attach from the `Sessions` or `+ New` tab without needing any multiplexer.
- **A multiplexer on the remote host (for live panes):**
  - **Best option in iTerm2:** Use iTerm2's built-in tmux integration (`tmux -CC`):

    ```bash
    ssh -t your-host 'tmux -CC new -A -s dev'
    ```

    iTerm2 renders remote tmux panes as native iTerm2 tabs and split panes on your Mac, while Lumiere on the remote machine auto-detects `tmux` and works end to end (including `/lumiere` splits).
  - **Other remote options:** Plain `tmux`, `zellij`, `herdr`, or `rex` running on the remote host also work natively.

## How agents read and reply to threads

When you send comments, Lumiere delivers a structured message with each thread's ID, file path, line range, anchored code, and the exact command for replying. It instructs the agent to answer in the thread first and wait for your approval before editing code.

Agents interact with review threads through three subcommands:

```bash
# List threads sent to the agent on the current branch
lumiere thread list [--awaiting] [--all] [--json] [--repo PATH]

# View full history and anchored code for one thread
lumiere thread show <thread-id> [--json] [--repo PATH]

# Reply to a thread (shows up live in the open Lumiere window)
lumiere thread reply <thread-id> --body "Agreed, I can extract that helper." [--repo PATH] [--author NAME] [--json]
echo "Multiline reply" | lumiere thread reply <thread-id> --stdin [--repo PATH] [--json]
```

> **Drafts stay private:** Queued comments you have not sent yet are hidden from `lumiere thread list`, `show`, and `reply`. Resolved threads reject new agent replies until you reopen them.

## Harness sandboxes and permissions

Because Lumiere stores review threads outside your repository working tree so `git status` stays clean, commands that write replies (such as `lumiere thread reply`) need write access to Lumiere's state directory:

- **Linux:** `~/.local/state/lumiere` (or `$XDG_STATE_HOME/lumiere` if set)
- **macOS:** `~/Library/Application Support/lumiere`

If your coding agent runs shell commands inside a filesystem sandbox that only mounts your workspace and `/tmp` read-write, `lumiere thread reply` can fail on the first attempt even when `lumiere` commands are allowlisted.

### Antigravity (`agy`)

In Antigravity's terminal sandbox, allowlisting `command(lumiere ...)` only auto-approves running the command without prompting; it does not mount extra directories read-write inside the sandbox. Because Lumiere's state directory is outside your workspace, `/tmp`, and Antigravity's brain/scratch directories, the first sandboxed run fails with `Read-only file system (os error 30)` before the agent retries with `BypassSandbox: true`.

To auto-approve `lumiere` commands and let them write replies directly inside the sandbox, add both rules to `~/.gemini/antigravity-cli/settings.json` (replace `/home/<user>` with your home directory, or use `/Users/<user>/Library/Application Support/lumiere` on macOS):

```json
{
	"permissions": {
		"allow": ["write_file(/home/<user>/.local/state/lumiere)", "command(lumiere)"]
	}
}
```

See Antigravity's [Terminal Sandbox](https://antigravity.google/docs/sandbox) and [Permissions](https://antigravity.google/docs/permissions) documentation for details on allow rules and sandbox mounts.

## Using `/lumiere` in `pi`

After installing `@aduverger/pi-lumiere` (see [Installing the `pi` extension](../getting-started/installation.md#installing-the-pi-extension)):

```text
/lumiere                            # runs: lumiere diff origin/main...- --watch
/lumiere diff HEAD~3..-             # passes any lumiere diff arguments
/lumiere display [natural|raw|off]  # switch transcript display mode
```

- **Inside a supported terminal or multiplexer:** `/lumiere` opens Lumiere in a split pane beside `pi` (zoomed where supported) and attaches it straight to that `pi` session while `pi` keeps running. Unzoom the pane whenever you want to see both side by side. If macOS Automation permission is denied in iTerm2, `/lumiere` falls back to running in place.
- **Outside a supported split host (including headless `hc attach` without `herdr-app`):** `/lumiere` pauses `pi`'s UI while Lumiere owns the terminal and attaches directly to your current `pi` session over headless RPC for live two-way review threads (preserving your active `/tree` branch and forwarding outer `pi` tool, MCP, and project-trust restrictions). When Lumiere exits, `pi` reloads the updated session transcript automatically. In `read-only` headless mode, Lumiere always forks your session so read-only tool restrictions never affect your interactive `pi` session; unpersisted (`--no-session`) runs fall back to a fresh `pi:new` session.
- **Transcript display (`natural` by default):** strips Lumiere CLI boilerplate from incoming review prompts and renders agent replies sent through the `lumiere_reply` tool as clean assistant Markdown. Run `/lumiere display` to cycle between `natural`, `raw`, and `off`.

Set `LUMIERE_BIN=/path/to/lumiere` if `lumiere` is not on your `PATH`. Keep `lumiere` and `@aduverger/pi-lumiere` updated together so Rex 1.0+ `REX_BLOCK` detection, in-place `pi:direct:<path>` RPC, and `lumiere:v1` prompt trailers stay in sync (requiring Pi 0.84 or newer).

For detection order, status protocols, and per-host discovery and delivery internals, see [Threads, Storage & Agent Protocol](../architecture/threads-and-agents.md).
