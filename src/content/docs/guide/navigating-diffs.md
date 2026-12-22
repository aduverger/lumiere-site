# Navigating Diffs

Lumiere splits the screen into a collapsible file tree on the left (`[1] Files`), the diff pane on the right, and an interactive status bar along the bottom.

## Split, unified, and hunks-only views

By default, Lumiere opens in **hunks-only** view with three lines of context around each change and collapses unchanged stretches (`⋯ 63 unchanged lines`).

- **Hunks vs. full file:** Press <kbd>z</kbd> to toggle between hunks-only and full-file view without losing your scroll position. Lines with [review threads](review-threads.md) are never folded away.
- **Split vs. unified:** By default (`--layout auto`), Lumiere uses **side-by-side** split view when the diff pane is at least 160 columns wide and switches to **unified** view (`[2] Diff`) on narrower terminals. Press <kbd>=</kbd> to toggle between split and unified at any time, or pass `--layout split` / `--layout unified` (or set `layout` under `[diff]` in [config](../reference/configuration.md)).
- **Single-panel focus:** Press <kbd>0</kbd> for Old only, <kbd>-</kbd> for New only, and <kbd>=</kbd> to return to your active layout. Newly added and deleted files automatically render in a single panel.
- **Line wrapping:** Pass `--wrap` (or set `wrap = true` in config) to wrap long lines instead of scrolling horizontally with <kbd>h</kbd> and <kbd>l</kbd>.

<div class="screenshot-grid">
  <figure class="screenshot-card">
    <img src="../assets/screenshots/hunks-only.png" alt="Hunks-only view folding unchanged code with the file tree hidden" />
    <figcaption>Hunks-only view by default. Press <kbd>Tab</kbd> to toggle the file tree and <kbd>z</kbd> to expand the full file.</figcaption>
  </figure>
  <figure class="screenshot-card">
    <img src="../assets/screenshots/diff.png" alt="Side-by-side diff view in full-file mode with file tree sidebar" />
    <figcaption>Full-file side-by-side diff with a file tree sidebar, syntax highlighting, and word-level change highlights.</figcaption>
  </figure>
</div>

## Moving through files and hunks

- **Sidebar & panes:** Press <kbd>Tab</kbd> to toggle the sidebar, <kbd>1</kbd> / <kbd>2</kbd> to switch panes, or drag the sidebar border with the mouse to resize it.
- **Switch files:** Press <kbd>{</kbd> / <kbd>}</kbd>, or <kbd>Ctrl+P</kbd> for the fuzzy file picker.
- **Jump between hunks:** Press <kbd>]</kbd> and <kbd>[</kbd> to step across hunks and threads (highlighted by a vertical `▎` bar).
- **Track reviewed progress:**
  - <kbd>m</kbd> marks the focused hunk viewed (dimming its highlight) and advances to the next hunk.
  - <kbd>Space</kbd> marks the current file viewed (`✓`) and jumps to the next unviewed file (or toggles a file/folder in the sidebar).
  - <kbd>u</kbd> filters the file tree and <kbd>{</kbd> / <kbd>}</kbd> navigation to unviewed files only.
  - Viewed state is saved per branch or PR. Editing a file unmarks its file checkbox while untouched hunks stay dimmed.

## Syntax highlighting and sticky scopes

Lumiere highlights 18 languages with Tree-sitter (matching both file extensions and common dotfiles/lockfiles like `Cargo.lock`, `Gemfile`, `.zshrc`, and `.eslintrc`), including inline Markdown styling and syntax-highlighted fenced code blocks inside Markdown files.

As you scroll inside a function, class, or impl block in Rust, TypeScript/JavaScript, Python, Go, or C#, Lumiere pins the enclosing scope headers at the top of the diff pane (`12 ~ fn render_diff(...)`).

> **Large files (over 1 MB):** Lumiere skips sticky headers and highlights only visible rows on demand (`large file: colours are approximate`).

## Searching the diff

| Mode                    | Shortcut          | Scope                         | Navigation                                                                                 |
| ----------------------- | ----------------- | ----------------------------- | ------------------------------------------------------------------------------------------ |
| **In-file search**      | <kbd>/</kbd>      | Visible lines in current file | <kbd>Enter</kbd> confirms, <kbd>n</kbd> / <kbd>N</kbd> step matches, <kbd>Esc</kbd> clears |
| **Global fuzzy search** | <kbd>Ctrl+F</kbd> | Every line in changed files   | Fuzzy list + live preview; <kbd>Enter</kbd> jumps (expanding hunks-only if needed)         |

## Selecting lines, mouse actions, and `$EDITOR`

- **Keyboard selection:** Press <kbd>v</kbd> (or <kbd>V</kbd>) for a 1-line cursor, press <kbd>v</kbd> again (or <kbd>J</kbd>/<kbd>K</kbd>) to extend a range, and press <kbd>Tab</kbd> to switch sides in split view. Press <kbd>i</kbd> to comment on the selection or <kbd>Esc</kbd> to clear it.
- **Mouse support:** Click and drag inside the code or line-number gutter to select lines, click inline threads to open them, click modal tabs to switch tabs, drag the sidebar divider to resize, and click status bar items (repo, branch/ref, agent, queued/draft/unread counts, `? help`) to open their pickers directly.
- **Open in `$EDITOR`:** Press <kbd>e</kbd> to open the current file in `$EDITOR` (default `vim`, supports flags like `code --wait`) at the focused hunk's line.
