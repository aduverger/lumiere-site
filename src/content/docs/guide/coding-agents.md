# Coding Agents & Multiplexers

Lumiere connects to coding agents in two ways so you can review code and discuss fixes in one loop:

- **Live panes:** Attach to an agent already running in a nearby terminal or multiplexer pane.
- **Headless sessions:** Attach directly to a local agent conversation (or start a new one) in the background, with no multiplexer or second pane needed.

Both modes use the same inline threads, queued batches, and live replies.

## Switching agents (`A`)

Press <kbd>A</kbd> (or click the agent name in the footer) to open the **Agents** picker with three tabs:

- **`Live`:** Running coding agents discovered in your current repo or workspace. Lumiere auto-attaches to the most recently active live pane on startup.
- **`Sessions`:** Past local conversations for installed headless harnesses. Type to fuzzy-filter by harness, title, or ID. Badges show whether Lumiere has an existing review `fork` to resume or if the parent session was `updated` since the last fork.
- **`+ New`:** Start a fresh headless session for any installed harness (`+ pi`, `+ claude`, `+ codex`, `+ opencode`, `+ vibe`, or opt-in `+ agy`).

Switch tabs with <kbd>Tab</kbd> / <kbd>Shift+Tab</kbd>, <kbd>Left</kbd> / <kbd>Right</kbd>, or by clicking a tab, press <kbd>Enter</kbd> to attach, or pick `none (detach)` to disconnect. Headless sessions attach in the background (`· <agent> starting`) so you can keep reading the diff right away.

<figure class="screenshot-card">
  <img src="../assets/screenshots/agents.png" alt="Three-tab Agents picker listing live panes, headless sessions, and new session launchers" />
  <figcaption>Press <kbd>A</kbd> to switch between running live panes, local headless sessions, or <code>+ New</code> session launchers.</figcaption>
</figure>

## Headless sessions

Headless sessions connect straight to an agent's native protocol in the background, making Lumiere work from any terminal or over plain SSH.

### Supported headless harnesses

| Harness          | Activation                                              | How it attaches                                                                   | CLI `--agent-target` example    |
| ---------------- | ------------------------------------------------------- | --------------------------------------------------------------------------------- | ------------------------------- |
| **pi**           | Auto-enabled when `pi` is on `PATH`                     | Forks existing sessions safely (reuses unchanged forks); `+ New` resumes directly | `pi:new`, `pi:<id>`             |
| **Claude Code**  | Auto-enabled when `claude` is on `PATH`                 | Forks existing sessions safely; `+ New` resumes directly                          | `claude:new`, `claude:<id>`     |
| **Codex**        | Auto-enabled when `codex` is on `PATH`                  | Shares Codex's live daemon in `auto` mode (no fork); forks in `read-only` mode    | `codex:new`, `codex:<id>`       |
| **OpenCode**     | Auto-enabled when `opencode` is on `PATH`               | Forks existing sessions via ACP; `+ New` resumes directly                         | `opencode:new`, `opencode:<id>` |
| **Mistral Vibe** | Auto-enabled when `vibe-acp` is on `PATH`               | Forks existing sessions via ACP; `+ New` resumes directly                         | `vibe:new`, `vibe:<id>`         |
| **Antigravity**  | Opt-in: `headless_agy = true` under `[agent]` in config | Forks existing sessions via ACP; `+ New` resumes directly                         | `agy:new`, `agy:<id>`           |

- **Safe forking:** Except for Codex's shared live daemon in `auto` mode, Lumiere never mutates an existing conversation in place. If you continue the parent session outside Lumiere, the picker marks it `updated` and creates a fresh fork next time you attach. For **Mistral Vibe**, attempting to fork a session currently open in another Vibe window opens a `Cannot attach agent` dialog with Vibe's lock error.
- **Errors:** Recoverable turn errors show in the footer and let you retry immediately without detaching; fatal process crashes keep your comments queued until you re-attach from <kbd>A</kbd>.

### Permission modes

Control what headless sessions can do with `--headless-permissions` or `[agent] headless_permissions` in [config](../reference/configuration.md#agent):

```bash
# Default: lets the agent reply and apply edits when you approve a fix
lumiere diff --watch --agent-target pi:new

# Pure Q&A: restricts the agent to reading files and replying to threads
lumiere diff --headless-permissions read-only --agent-target codex:new

# Skip multiplexer probing and use headless sessions only
lumiere diff --agent-host headless
```

- **`auto` (default):** Allows replies and code edits when you approve a fix in a thread, while preventing interactive prompts from stalling headless turns.
- **`read-only`:** Restricts the agent across every harness to inspecting files and answering review threads, blocking file edits and arbitrary shell commands.

## Live panes and multiplexers

Inside a supported terminal or multiplexer, Lumiere automatically discovers running agents in your repository or workspace (**pi**, **Claude Code**, **Codex**, **OpenCode**, **Mistral Vibe**, **Antigravity**, **Hermes**, **Grok**, plus any extra agents reported by Herdr), shows live status in the footer (`· pi idle`), and emits OSC 7501 updates when unread replies arrive.

| Host                                            | Setup needed                             | Live status   | Waiting-for-input guard | `/lumiere` in `pi` |
| ----------------------------------------------- | ---------------------------------------- | ------------- | ----------------------- | ------------------ |
| **[Rex](https://rex.dev)**                      | None                                     | Yes           | Yes                     | Zoomed split       |
| **[Herdr Core (`hc`)](https://herdr.dev)**      | None                                     | Yes           | Yes                     | Zoomed split       |
| **[Herdr TUI](https://herdr.dev/tui/)**         | None                                     | Yes           | Yes                     | Zoomed split       |
| **[tmux](https://github.com/tmux/tmux)**        | None                                     | No            | No                      | Zoomed split       |
| **[Zellij](https://zellij.dev)** (0.44+)        | None                                     | 0.46+         | 0.46+                   | Zoomed split       |
| **[cmux](https://github.com/manaflow-ai/cmux)** | None                                     | No            | Yes                     | Side-by-side split |
| **[Kitty](https://sw.kovidgoyal.net/kitty/)**   | Enable remote control socket (see below) | When reported | When reported           | Side-by-side split |
| **[iTerm2](https://iterm2.com)** (macOS)        | Approve macOS Automation prompt once     | No            | No                      | Side-by-side split |

- **Kitty setup:** Add `allow_remote_control socket-only` and `listen_on unix:/tmp/kitty` to `kitty.conf` and restart Kitty.
- **Safety guards:** Lumiere checks that the agent is still running in the foreground before sending (never pasting into a plain shell prompt), pauses if the agent is blocked on a confirmation prompt (`<agent> is waiting for you`), and pastes multi-line comments as a single block.
- **Overriding detection:** Pass `--agent-host <HOST>` or `--agent-target <TARGET>` (or set `agent_host` in [config](../reference/configuration.md)).

## Working over SSH

Local macOS terminals (iTerm2, cmux, Kitty) cannot be inspected from a remote SSH host. Over SSH, either:

- **Use headless sessions directly** via <kbd>A</kbd> (`Sessions` / `+ New`) with no multiplexer required, or
- **Run a multiplexer on the remote host** (`tmux`, `zellij`, `herdr`, `rex`, or iTerm2's `ssh -t your-host 'tmux -CC new -A -s dev'`).

## Agent CLI and built-in skill

Install the built-in `lumiere` skill into detected coding agents (Claude Code, Codex, OpenCode, Pi, Antigravity, and Mistral Vibe) so agents can inspect, create, reply to, resolve, and reopen threads without running `--help`:

```bash
lumiere skill setup                         # install/update for all detected agents
lumiere skill setup --agent claude --project # install into the current project only
lumiere skill remove                        # remove installed Lumiere skills
lumiere skill show                          # print the embedded SKILL.md
```

When you send a comment, Lumiere passes the thread ID, file location, anchored code, diff context (`Diff: ...` when reviewing a non-working-tree target such as a PR, commit range, or stacked commit), and reply command to the agent, asking it to answer in the thread before editing code. Agents use:

```bash
lumiere thread list [--target TARGET | --all] [--awaiting] [--json] [--repo PATH]
lumiere thread show <thread-id> [--json] [--repo PATH]
lumiere thread new [REFERENCE | --pr N|URL [--origin REPO]] --file PATH [--line N[-M]] [--side new|old] (--body TEXT | --stdin) [--author NAME] [--json] [--repo PATH]
lumiere thread reply <thread-id> (--body TEXT | --stdin) [--author NAME] [--json] [--repo PATH]
lumiere thread resolve <thread-id>... [--json] [--repo PATH]
lumiere thread reopen <thread-id>... [--json] [--repo PATH]
```

Unsent drafts and queued comments stay hidden from these commands, resolved threads reject replies until reopened, and agent-created threads (`lumiere thread new`) appear unread in Lumiere without marking themselves `--awaiting` until you reply.

## Sandbox permissions

Lumiere stores threads outside your repository so `git status` stays clean:

- **Linux:** `~/.local/state/lumiere` (or `$XDG_STATE_HOME/lumiere`)
- **macOS:** `~/Library/Application Support/lumiere`

If your agent runs shell commands inside a filesystem sandbox limited to your workspace and `/tmp`, grant write access to that directory so `lumiere thread reply` works on the first try.

### Antigravity (`agy`)

Live panes for `agy` work out of the box (only headless `agy acp` requires `headless_agy = true`). To avoid a first-run `Read-only file system (os error 30)` inside Antigravity's terminal sandbox, add both allow rules to `~/.gemini/antigravity-cli/settings.json` (on macOS, use `/Users/<user>/Library/Application Support/lumiere`):

```json
{
	"permissions": {
		"allow": ["write_file(/home/<user>/.local/state/lumiere)", "command(lumiere)"]
	}
}
```

## Using `/lumiere` in `pi`

After installing `@aduverger/pi-lumiere` (see [Installation](../getting-started/installation.md#installing-the-pi-extension)):

```text
/lumiere                            # opens lumiere diff origin/main...- --watch
/lumiere diff HEAD~3..-             # passes any lumiere diff arguments
/lumiere display [natural|raw|off]  # switch transcript display mode
```

- **Inside a supported multiplexer/terminal:** Opens Lumiere in a split pane attached to your live `pi` session.
- **Outside a supported host:** Runs Lumiere in place over headless Pi RPC, reusing your persisted session in `auto` mode (reloading it on exit) or creating a fresh fork in `read-only` mode.
- **Clean transcripts (`natural` mode):** Strips Lumiere prompt boilerplate and renders `lumiere_reply` tool calls as normal Markdown replies.

Set `LUMIERE_BIN=/path/to/lumiere` if `lumiere` is not on your `PATH`. For per-host protocol and implementation details, see [Threads, Storage & Agent Protocol](../architecture/threads-and-agents.md).
