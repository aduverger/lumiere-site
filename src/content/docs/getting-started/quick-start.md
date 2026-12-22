# Quick Start

Run `lumiere diff` inside any Git or Jujutsu repository, or from a folder containing several repositories.

## Everyday commands

```bash
# Uncommitted changes in your working tree
lumiere diff

# Everything added on your feature branch, including uncommitted edits
lumiere diff origin/main...-

# Reload automatically whenever you or an agent edits a file
lumiere diff origin/main...- --watch

# Step through a branch one commit at a time
lumiere diff main..feature --stacked

# Review a GitHub pull request (uses gh)
lumiere diff --pr 123
lumiere diff --detect-pr
```

## Your first review in 60 seconds

1. **Move through files and changes.**
   - Press <kbd>{</kbd> / <kbd>}</kbd> to switch files, or <kbd>Ctrl+P</kbd> for the fuzzy file picker.
   - Press <kbd>]</kbd> and <kbd>[</kbd> to jump between hunks and threads. Press <kbd>m</kbd> to mark a hunk reviewed and move on.
   - Press <kbd>z</kbd> to switch between **hunks-only** and **full-file** view, and <kbd>=</kbd> to toggle **split** and **unified** layouts.

2. **Search the diff.**
   - Press <kbd>/</kbd> to search the current file (<kbd>n</kbd> / <kbd>N</kbd> step matches).
   - Press <kbd>Ctrl+F</kbd> to fuzzy-search across every changed file with a live preview.

3. **Leave a comment.**
   - Focus a hunk with <kbd>]</kbd> or <kbd>[</kbd>, select lines with <kbd>v</kbd>, or click and drag with the mouse.
   - Press <kbd>i</kbd> to open the comment box.
   - Press <kbd>Enter</kbd> to send right away to the attached agent, or <kbd>Alt+Enter</kbd> (<kbd>Ctrl+S</kbd>) to queue comments and send them together with <kbd>s</kbd>.
   - Press <kbd>A</kbd> to switch agents or attach a headless session.

4. **Discuss live in the thread.**
   - Agent replies appear live inside the diff.
   - Press <kbd>Enter</kbd> (or click a thread) to open the scrollable Thread View, or press <kbd>I</kbd> (or click the footer unread badge) to open the **Threads inbox**.
   - Press <kbd>x</kbd> to resolve a thread.

5. **Wrap up.**
   - Press <kbd>Space</kbd> to mark the current file viewed and jump to the next unviewed file.
   - Press <kbd>q</kbd> to quit, or <kbd>?</kbd> for the full shortcut sheet.
