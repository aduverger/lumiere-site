# Keybindings

Press <kbd>?</kbd> anywhere inside Lumiere to open the tabbed interactive shortcut sheet (<kbd>Tab</kbd>/<kbd>Shift+Tab</kbd>, <kbd>h</kbd>/<kbd>l</kbd>, arrows, or <kbd>1</kbd>–<kbd>5</kbd> switch categories). On Linux and Windows, `Opt` corresponds to `Alt`.

Every normal-mode shortcut can be rebound or unbound under `[keys]` in `~/.config/lumiere/config.toml` using the action name shown in the **Config action** column. See [Configuration & Themes](configuration.md#keys) for syntax details. The <kbd>?</kbd> modal always reflects your active bindings.

## General

| Key                                                                    | Config action                  | Action                                                                 |
| ---------------------------------------------------------------------- | ------------------------------ | ---------------------------------------------------------------------- |
| <kbd>q</kbd> / <kbd>Ctrl+C</kbd>                                       | `quit`                         | Quit (prompts if queued comments remain or a headless session is busy) |
| <kbd>Tab</kbd>                                                         | `toggle_sidebar`               | Toggle sidebar visibility                                              |
| <kbd>1</kbd> / <kbd>2</kbd>                                            | `focus_sidebar` / `focus_diff` | Focus sidebar / diff view                                              |
| <kbd>{</kbd> / <kbd>}</kbd> or <kbd>Opt+Up</kbd> / <kbd>Opt+Down</kbd> | `prev_file` / `next_file`      | Previous / next file                                                   |
| <kbd>Ctrl+P</kbd>                                                      | `file_picker`                  | Open fuzzy file picker                                                 |
| <kbd>u</kbd>                                                           | `toggle_unviewed_only`         | Toggle unviewed files only / all files                                 |
| <kbd>r</kbd>                                                           | `refresh`                      | Refresh diff or reload PR                                              |
| <kbd>C</kbd>                                                           | `compare`                      | Compare branches, ranges, or commits (`Branches` / `Commits`)          |
| <kbd>R</kbd>                                                           | `switch_repo`                  | Switch repository (in a workspace folder)                              |
| <kbd>A</kbd>                                                           | `choose_agent`                 | Open Agents picker (`Live` panes, `Sessions`, and `+ New`, or detach)  |
| <kbd>e</kbd>                                                           | `edit_file`                    | Open current file in `$EDITOR` (at the focused hunk line)              |
| <kbd>o</kbd>                                                           | `open_in_browser`              | Open current file on GitHub (PR mode)                                  |
| <kbd>Ctrl+H</kbd> / <kbd>Ctrl+L</kbd>                                  | `prev_commit` / `next_commit`  | Previous / next commit (stacked mode)                                  |
| <kbd>?</kbd>                                                           | `help`                         | Show keybindings modal                                                 |

## Diff

| Key                                                               | Config action                     | Action                                                                                                                                    |
| ----------------------------------------------------------------- | --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| <kbd>j</kbd> / <kbd>Down</kbd>                                    | `scroll_down`                     | Scroll down                                                                                                                               |
| <kbd>k</kbd> / <kbd>Up</kbd>                                      | `scroll_up`                       | Scroll up                                                                                                                                 |
| <kbd>h</kbd> / <kbd>l</kbd> or <kbd>Left</kbd> / <kbd>Right</kbd> | `scroll_left` / `scroll_right`    | Scroll horizontally (when `--wrap` is off)                                                                                                |
| <kbd>Ctrl+D</kbd> / <kbd>Ctrl+U</kbd>                             | `half_page_down` / `half_page_up` | Scroll half a page down / up                                                                                                              |
| <kbd>PageDown</kbd> / <kbd>PageUp</kbd>                           | `page_down` / `page_up`           | Scroll a full page down / up                                                                                                              |
| <kbd>gg</kbd> / <kbd>G</kbd> or <kbd>Home</kbd> / <kbd>End</kbd>  | `jump_top` / `jump_bottom`        | Jump to top / bottom of file                                                                                                              |
| <kbd>[</kbd> / <kbd>]</kbd>                                       | `prev_hunk` / `next_hunk`         | Focus previous / next hunk or thread                                                                                                      |
| <kbd>v</kbd> / <kbd>V</kbd>                                       | `line_select`                     | Enter line selection (<kbd>j</kbd>/<kbd>k</kbd> move, <kbd>v</kbd> or <kbd>J</kbd>/<kbd>K</kbd> extend range, <kbd>Tab</kbd> switch side) |
| <kbd>y</kbd>                                                      | `copy`                            | Copy active text selection, or copy current filename                                                                                      |
| <kbd>m</kbd>                                                      | `toggle_hunk_viewed`              | Mark focused hunk viewed and move to the next hunk                                                                                        |
| <kbd>Space</kbd>                                                  | `toggle_viewed`                   | Mark current file viewed and jump to the next unviewed file                                                                               |
| <kbd>z</kbd>                                                      | `toggle_hunks_only`               | Toggle hunks-only / full-file view                                                                                                        |
| <kbd>w</kbd>                                                      | `toggle_watch`                    | Toggle watch mode                                                                                                                         |
| <kbd>0</kbd>                                                      | `old_only`                        | Toggle fullscreen Old panel                                                                                                               |
| <kbd>-</kbd>                                                      | `new_only`                        | Toggle fullscreen New panel                                                                                                               |
| <kbd>=</kbd>                                                      | `side_by_side`                    | Return to side-by-side panels                                                                                                             |
| <kbd>Esc</kbd>                                                    | `clear`                           | Clear active selection, or clear active search highlight                                                                                  |

## Sidebar

| Key                                                               | Config action                  | Action                                                  |
| ----------------------------------------------------------------- | ------------------------------ | ------------------------------------------------------- |
| <kbd>j</kbd> / <kbd>Down</kbd>                                    | `scroll_down`                  | Move down                                               |
| <kbd>k</kbd> / <kbd>Up</kbd>                                      | `scroll_up`                    | Move up                                                 |
| <kbd>h</kbd> / <kbd>l</kbd> or <kbd>Left</kbd> / <kbd>Right</kbd> | `scroll_left` / `scroll_right` | Scroll horizontally                                     |
| <kbd>gg</kbd> / <kbd>G</kbd> or <kbd>Home</kbd> / <kbd>End</kbd>  | `jump_top` / `jump_bottom`     | Jump to first / last item                               |
| <kbd>Enter</kbd>                                                  | `open`                         | Open file in diff view, or collapse and expand a folder |
| <kbd>Space</kbd>                                                  | `toggle_viewed`                | Toggle viewed status for a file or entire folder        |
| <kbd>u</kbd>                                                      | `toggle_unviewed_only`         | Toggle unviewed files only / all files                  |

## Search

| Key                                | Config action               | Action                                                                                         |
| ---------------------------------- | --------------------------- | ---------------------------------------------------------------------------------------------- |
| <kbd>/</kbd>                       | `search`                    | Start in-file incremental search (<kbd>Opt+Backspace</kbd> or <kbd>Ctrl+W</kbd> erases a word) |
| <kbd>Ctrl+F</kbd>                  | `global_search`             | Open global fuzzy search across all changed files with live preview                            |
| <kbd>n</kbd> / <kbd>N</kbd>        | `next_match` / `prev_match` | Jump to next / previous in-file match                                                          |
| <kbd>Esc</kbd> / <kbd>Ctrl+C</kbd> | `clear`                     | Cancel or clear search                                                                         |

## Threads

| Key                                                      | Config action    | Action                                                                                                                                                                                                                                             |
| -------------------------------------------------------- | ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| <kbd>i</kbd>                                             | `comment`        | Comment on selection, hunk, or file, or reply / edit a draft or queued comment                                                                                                                                                                     |
| <kbd>Enter</kbd>                                         | `open`           | Open thread at cursor in focused Thread View modal (<kbd>[</kbd>/<kbd>]</kbd> switches threads), or resume a draft-only thread inline                                                                                                              |
| <kbd>d</kbd>                                             | `discard_draft`  | Discard the draft on the focused thread                                                                                                                                                                                                            |
| <kbd>x</kbd>                                             | `resolve_thread` | Resolve or reopen the thread at cursor                                                                                                                                                                                                             |
| <kbd>I</kbd>                                             | `threads_inbox`  | Open Threads inbox (<kbd>Tab</kbd>/<kbd>h</kbd>/<kbd>l</kbd>/<kbd>1</kbd>–<kbd>3</kbd> switch Open / Unread / Resolved, <kbd>Enter</kbd> opens, <kbd>g</kbd> jumps, <kbd>x</kbd> resolves, <kbd>m</kbd> toggles read/unread, <kbd>d</kbd> deletes) |
| <kbd>s</kbd>                                             | `send_comments`  | Send all queued comments (excludes drafts; exports to stdout when no agent is attached)                                                                                                                                                            |
| <kbd>Enter</kbd> _(in editor)_                           | _(fixed)_        | Save comment and send right away to the attached agent                                                                                                                                                                                             |
| <kbd>Alt+Enter</kbd> / <kbd>Ctrl+S</kbd> _(in editor)_   | _(fixed)_        | Save comment as queued                                                                                                                                                                                                                             |
| <kbd>Shift+Enter</kbd> / <kbd>Ctrl+J</kbd> _(in editor)_ | _(fixed)_        | Insert a new line                                                                                                                                                                                                                                  |
| <kbd>Esc</kbd> _(in editor)_                             | _(fixed)_        | Save draft (or delete cleared draft), or cancel edit on a queued comment                                                                                                                                                                           |
| <kbd>Ctrl+C</kbd> _(in editor)_                          | _(fixed)_        | Discard / revert comment changes                                                                                                                                                                                                                   |
