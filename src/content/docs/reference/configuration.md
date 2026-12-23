# Configuration & Themes

## Configuration file

Lumiere reads `~/.config/lumiere/config.toml` by default. You can load a different file by passing `--config <PATH>` before `diff`.

```toml
theme = "catppuccin-mocha"
agent_host = "auto"
watch = false
sidebar = true

[diff]
view = "hunks"
layout = "auto"
wrap = false
tab_width = 4
hunk_context = 3
sticky_context = true
sticky_context_max_lines = 5
scroll_lines = 3

[annotations]
max_inline_rows = 10
max_anchor_preview_lines = 8

[agent]
headless_permissions = "auto"
headless_agy = false

[keys]
compare = "C"
next_file = ["}", "alt+down"]
prev_file = ["{", "alt+up"]
```

Every section and field is optional. If `~/.config/lumiere/config.toml` does not exist, Lumiere starts with defaults.

Lumiere validates `config.toml` strictly on startup and fails fast on unknown keys, invalid enum values (`theme`, `agent_host`, `diff.view`, `diff.layout`, `agent.headless_permissions`), out-of-range numbers, conflicting keybindings, or a missing `--config` file.

### Top-level keys

| Key          | Type                                                                                                                                | Default       | Description                                                                   |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------- | ------------- | ----------------------------------------------------------------------------- |
| `theme`      | `string`                                                                                                                            | auto-detected | Color theme name (see [Built-in themes](#built-in-themes))                    |
| `agent_host` | `"auto" \| "rex" \| "herdr" \| "herdr-core" \| "hc" \| "tmux" \| "zellij" \| "cmux" \| "kitty" \| "iterm2" \| "headless" \| "none"` | `"auto"`      | Terminal/multiplexer host or `"headless"`-only mode for coding-agent sessions |
| `watch`      | `boolean`                                                                                                                           | `false`       | Start with file watching enabled (`w` toggles inside the viewer)              |
| `sidebar`    | `boolean`                                                                                                                           | `true`        | Show the file tree sidebar on startup (`Tab` toggles inside viewer)           |

### `[diff]`

| Key                        | Type                             | Default   | Description                                                                        |
| -------------------------- | -------------------------------- | --------- | ---------------------------------------------------------------------------------- |
| `view`                     | `"hunks" \| "full"`              | `"hunks"` | Default diff view mode (`z` toggles inside the viewer)                             |
| `layout`                   | `"auto" \| "split" \| "unified"` | `"auto"`  | Diff layout: `auto` switches at 160 diff-pane cols (`=` toggles inside the viewer) |
| `wrap`                     | `boolean`                        | `false`   | Soft-wrap long diff lines instead of horizontal scrolling                          |
| `tab_width`                | `integer` (`>= 1`)               | `4`       | Spaces per tab character                                                           |
| `hunk_context`             | `integer` (`>= 0`)               | `3`       | Unchanged lines kept around each hunk in `hunks` view                              |
| `sticky_context`           | `boolean`                        | `true`    | Pin enclosing function/type scope headers at the top of the diff pane              |
| `sticky_context_max_lines` | `integer` (`>= 0`)               | `5`       | Maximum number of sticky scope header lines                                        |
| `scroll_lines`             | `integer` (`>= 1`)               | `3`       | Lines scrolled per mouse wheel tick in the diff pane and Thread View modal         |

### `[annotations]`

| Key                        | Type               | Default | Description                                                                                                                       |
| -------------------------- | ------------------ | ------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `max_inline_rows`          | `integer` (`>= 3`) | `10`    | Maximum height (in terminal rows) of an inline thread box inside the diff                                                         |
| `max_anchor_preview_lines` | `integer` (`>= 0`) | `8`     | Maximum anchored code lines shown at the top of Thread View (`0` hides the preview; press `z` in Thread View to toggle all lines) |

### `[agent]`

| Key                    | Type                    | Default  | Description                                                                                                                      |
| ---------------------- | ----------------------- | -------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `headless_permissions` | `"auto" \| "read-only"` | `"auto"` | Tool permission policy for headless agent sessions (`"auto"` allows edits; `"read-only"` restricts to reading & replies)         |
| `headless_agy`         | `boolean`               | `false`  | Opt in to headless Antigravity (`agy acp`) sessions in the <kbd>A</kbd> `Sessions` / `+ New` tabs (live `agy` panes always work) |

### `[keys]`

Override any normal-mode shortcut by action name (listed in [Keybindings](keybindings.md)):

```toml
[keys]
compare = "B"
next_file = ["}", "alt+down"]
jump_top = ["g g", "home"]
open_in_browser = ""
```

- **Format:** Each value can be a single string (`"B"`), a list of strings (`["}", "alt+down"]`), or `""` / `[]` to unbind the action.
- **Modifiers & special keys:** Combine `ctrl+`, `alt+` (or `opt+` / `option+`), and `shift+` with characters or named keys (`space`, `enter`, `tab`, `shift+tab`, `esc`, `backspace`, `del`, `up`, `down`, `left`, `right`, `home`, `end`, `pgup`, `pgdn`, `f1`–`f12`). Use `"space"` for the spacebar (a literal `" "` is rejected).
- **Two-key sequences:** Separate two chords with a space (for example `"g g"` or `"space f"`); `"gg"` is also accepted.
- **Conflicts:** A binding you set in `[keys]` automatically takes over from an unconfigured default action. Binding two actions explicitly to the same key (or conflicting prefix) fails on startup.
- **Scope & help:** Only normal-mode actions are rebindable; modal-internal navigation and inline comment editor keys stay fixed. The <kbd>?</kbd> keybindings modal and empty-state prompt always display your active bindings.

## Precedence rules

Command-line flags always win over `config.toml`:

- **Theme:** `--theme` -> `theme` in config -> `LUMIERE_THEME` -> automatic light or dark terminal detection.
- **Watch:** `--watch` flag or `watch = true` in config.
- **Wrap:** `--wrap` flag or `diff.wrap = true` in config.
- **View mode:** `--view` -> `diff.view` in config -> `"hunks"`.
- **Layout:** `--layout` -> `diff.layout` in config -> `"auto"`.
- **Agent host:** `--agent-host` -> `agent_host` in config -> automatic multiplexer detection -> `"headless"` (headless session hosts only).
- **Headless permissions:** `--headless-permissions` -> `agent.headless_permissions` in config -> `"auto"`.

## Built-in themes

Theme names are case-insensitive, and hyphens and underscores are interchangeable (for example, `catppuccin_mocha` and `catppuccin-mocha` both work):

| Family     | Theme names (and aliases)                                                                            | Mode         |
| ---------- | ---------------------------------------------------------------------------------------------------- | ------------ |
| Default    | `dark` (`default-dark`), `light` (`default-light`). Inherits your terminal background and foreground | Dark / Light |
| Lumiere    | `lumiere-dark`, `lumiere-light`                                                                      | Dark / Light |
| Catppuccin | `catppuccin-mocha` (`mocha`), `catppuccin-latte` (`latte`)                                           | Dark / Light |
| Dracula    | `dracula`                                                                                            | Dark         |
| Nord       | `nord`                                                                                               | Dark         |
| One Dark   | `one-dark` (`onedark`)                                                                               | Dark         |
| Gruvbox    | `gruvbox-dark`, `gruvbox-light`                                                                      | Dark / Light |
| Solarized  | `solarized-dark`, `solarized-light`                                                                  | Dark / Light |
| Flexoki    | `flexoki-dark`, `flexoki-light`                                                                      | Dark / Light |

## Environment variables

| Variable         | Effect                                                                                                  |
| ---------------- | ------------------------------------------------------------------------------------------------------- |
| `LUMIERE_THEME`  | Default theme when neither `--theme` nor `theme` in `config.toml` is set                                |
| `EDITOR`         | External editor opened by <kbd>e</kbd>. Supports arguments such as `code --wait` (default: `vim`)       |
| `XDG_STATE_HOME` | Base directory for saved review files on Linux (default: `~/.local/state`)                              |
| `LUMIERE_BIN`    | Override the `lumiere` binary path used by `/lumiere` in `pi` and propagated to headless agent sessions |

Lumiere also reads standard terminal and multiplexer environment variables for automatic agent host detection. See [Threads, Storage & Agent Protocol](../architecture/threads-and-agents.md#host-auto-detection-and-environment-variables) for the full detection list and precedence order.
