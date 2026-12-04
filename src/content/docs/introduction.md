# Introduction

**Lumiere** is a fast, side-by-side terminal diff viewer built for reviewing code with a coding agent. Open uncommitted work, a feature branch, a commit range, a GitHub pull request, or a folder of repositories. Leave inline comments right on the code, and read your agent's replies in the same thread without leaving the diff.

<!-- lumiere:install-tabs -->

<div class="screenshot-grid">
  <figure class="screenshot-card">
    <img src="assets/screenshots/hunks-only.png" alt="Hunks-only view folding unchanged code with the file tree hidden" />
    <figcaption>Hunks-only view by default. Press <kbd>Tab</kbd> to toggle the file tree and <kbd>z</kbd> to expand the full file.</figcaption>
  </figure>
  <figure class="screenshot-card">
    <img src="assets/screenshots/diff.png" alt="Side-by-side diff view in full-file mode with file tree sidebar" />
    <figcaption>Full-file side-by-side diff with a file tree sidebar, syntax highlighting, and word-level change highlights.</figcaption>
  </figure>
  <figure class="screenshot-card">
    <img src="assets/screenshots/thread-modal.png" alt="Focused Thread View modal with anchored code and Markdown agent reply" />
    <figcaption>Press <kbd>Enter</kbd> on any thread for a focused view with the anchored code, Markdown formatting, and live replies.</figcaption>
  </figure>
  <figure class="screenshot-card">
    <img src="assets/screenshots/agents.png" alt="Agent picker listing running coding agents" />
    <figcaption>Press <kbd>A</kbd> to pick any coding agent running in your repository or workspace.</figcaption>
  </figure>
</div>

## Why Lumiere

- **Two-way review threads.** Comment on a line selection, a hunk, or a whole file. Send right away with <kbd>Enter</kbd>, or queue several notes with <kbd>Alt+Enter</kbd> and send them together with <kbd>s</kbd>. Your agent replies through `lumiere thread reply`, and its answer shows up live in the diff.
- **Focused on changes by default.** Like a GitHub pull request review, Lumiere opens in hunks-only view with three lines of context around each change. Lines with review threads stay visible even when they sit far from a change, and <kbd>z</kbd> expands the whole file at any time.
- **Multi-repository workspaces.** Run `lumiere diff` inside a folder that holds several repositories, such as `api/` and `web/`. Switch between them with <kbd>R</kbd> without losing your place, and send queued feedback across every open repository in one message.
- **Works with Git, Jujutsu, and GitHub PRs.** Review local branches, commit ranges, stacked commits, or GitHub pull requests with bidirectional viewed-file sync.
- **Fast and quiet.** Opens in about 25 ms on large repositories and uses 0% CPU while idle in watch mode.

## Where to go next

- **New to Lumiere?** Follow [Installation](getting-started/installation.md) and the [Quick Start](getting-started/quick-start.md), or read [Comparison](comparison.md) to see how it differs from other diff viewers.
- **Reviewing with an agent?** Read [Review Threads](guide/review-threads.md) and [Coding Agents & Multiplexers](guide/coding-agents.md).
- **Looking up a flag or shortcut?** Check the [CLI Reference](reference/cli.md), [Configuration & Themes](reference/configuration.md), or [Keybindings](reference/keybindings.md).
- **Want to know how it works under the hood?** Explore [Architecture & Internals](architecture/overview.md).

## Origin and license

Lumiere began as a fork of [Lumen](https://github.com/jnsahaj/lumen) v2.32.0 by Sahaj Jain and is now developed independently around live agent threads, workspace reviews, and fast terminal rendering. It is licensed under the MIT License.
