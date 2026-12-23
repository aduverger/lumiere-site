# Review Threads

Review threads anchor discussions directly to the code so you never have to copy file paths or line numbers into a separate chat window. Your comments attach to the diff, and your agent's replies show up in the same thread inside Lumiere.

## Anchoring a comment

Press <kbd>i</kbd> to comment. Lumiere picks the anchor automatically:

1. **Selected lines** (from <kbd>v</kbd> or mouse drag)
2. **Focused hunk** (when nothing is selected)
3. **Whole file** (when no hunk is focused)

Pressing <kbd>i</kbd> on an existing open thread replies to it, or reopens your draft/queued comment for editing.

## Writing, drafting, queueing, and sending

Inside the comment box (supports bracketed paste):

| Key                                          | Action                                                       |
| -------------------------------------------- | ------------------------------------------------------------ |
| <kbd>Enter</kbd>                             | Send right away to the attached agent                        |
| <kbd>Alt+Enter</kbd> or <kbd>Ctrl+S</kbd>    | Queue comment to send later in a batch                       |
| <kbd>Esc</kbd>                               | Save non-empty text as a **draft** (or cancel editing queue) |
| <kbd>Ctrl+C</kbd>                            | Discard changes without saving                               |
| <kbd>Shift+Enter</kbd> or <kbd>Ctrl+J</kbd>  | Insert a new line                                            |
| <kbd>Ctrl+U</kbd> / <kbd>Cmd+Backspace</kbd> | Delete back to start of line                                 |

- **Drafts (`· draft`)** are saved on disk across restarts, stay private from your agent, and are never sent by <kbd>s</kbd>. Resume with <kbd>i</kbd> or discard with <kbd>d</kbd>.
- **Queued comments (`· queued`)** stay private until you press <kbd>s</kbd> to send them all in one message (or export them to stdout in Markdown when no agent is attached).
- Pressing <kbd>q</kbd> prompts before dropping queued comments or interrupting an active headless session.

## Reading long threads

Inline thread boxes stay compact and fold long replies into `⋯ N earlier comments (enter to view)`.

Press <kbd>Enter</kbd> on a thread (or click it) to open **Thread View**:

- Displays anchored code at the top and renders full Markdown replies (including syntax-highlighted code blocks). When a long anchor is truncated (`⋯ N more anchored lines (z)`), press <kbd>z</kbd> to expand all anchored lines and press <kbd>z</kbd> again to collapse back to your previous scroll position.
- Press <kbd>[</kbd> / <kbd>]</kbd> to step between threads, or press <kbd>i</kbd> / <kbd>Enter</kbd> to reply with the history visible above.

<div class="screenshot-grid">
  <figure class="screenshot-card">
    <img src="../assets/screenshots/thread.png" alt="Inline review thread with live Markdown agent reply" />
    <figcaption>Inline thread anchored to a hunk with live Markdown formatting.</figcaption>
  </figure>
  <figure class="screenshot-card">
    <img src="../assets/screenshots/thread-modal.png" alt="Focused Thread View modal with anchored code and reply box" />
    <figcaption>Focused Thread View (<kbd>Enter</kbd>) showing anchored code, full history, and the reply box.</figcaption>
  </figure>
</div>

## Resolving and browsing threads

- Press <kbd>x</kbd> to **resolve** or **reopen** a thread. Resolved threads collapse to a single muted line (`✓ resolved · author: ...`).
- Press <kbd>I</kbd> (or click the unread/queued/draft badge in the footer) to open the **Threads inbox** with `Open`, `Unread`, and `Resolved` tabs (switch with <kbd>Tab</kbd>, <kbd>h</kbd>/<kbd>l</kbd>, <kbd>1</kbd>–<kbd>3</kbd>, or by clicking a tab):
  - Agent replies arrive unread (`●` in the inbox, `· N unread` in the footer, and OSC 7501 status on supporting multiplexers) and clear automatically when you open, reply to, or resolve the thread.
  - Press <kbd>Enter</kbd> to open, <kbd>g</kbd> to jump to the lines in the diff, <kbd>x</kbd> to resolve, <kbd>m</kbd> to toggle read/unread, or <kbd>d</kbd> to delete.

<figure class="screenshot-card">
  <img src="../assets/screenshots/thread-view.png" alt="Threads inbox modal with Open, Unread, and Resolved tabs" />
  <figcaption>Press <kbd>I</kbd> to open the live Threads inbox with Open, Unread, and Resolved tabs.</figcaption>
</figure>

## How reviews are saved

Lumiere stores threads and viewed marks outside your repository so `git status` stays clean:

- **Per branch or PR:** Each branch, PR, or commit target keeps its own review, shared across linked `git worktree` checkouts and Jujutsu workspaces.
- **Tracks edits:** When the diff reloads, threads follow moved lines automatically and mark themselves `outdated` if the anchored code disappears.
- **Live updates:** Replies, new agent-initiated threads, and resolve/reopen changes from `lumiere thread` commands appear immediately even when watch mode is off.
- **CLI cleanup:** Run `lumiere review list` to inspect stored reviews and `lumiere review clear` (`--target` or `--all`) to reset them.

For storage layout and JSON schema, see [Threads, Storage & Agent Protocol](../architecture/threads-and-agents.md).
