# Introduction

**Lumiere** is a fast, side-by-side terminal diff viewer built for reviewing code with a coding agent. Open uncommitted work, a feature branch, a commit range, a GitHub pull request, or a folder of repositories. Leave inline comments right on the code, and read your agent's replies in the same thread without leaving the diff.

<!-- lumiere:install-tabs -->

<figure class="screenshot-card">
  <video src="assets/demo/lumiere-demo-pi.mp4" poster="assets/demo/lumiere-demo-pi-poster.webp" autoplay muted loop playsinline controls preload="metadata" aria-label="Demo of Lumiere side-by-side diff review with live agent threads"></video>
  <figcaption>Side-by-side diff review with inline comments and live coding agent replies inside Lumiere.</figcaption>
</figure>

## Why Lumiere

Chat works well for asking a coding agent to build something, but reviewing the result in a single thread mixes questions about different files and edits together.

Lumiere is a dedicated UI for the **review stage of human-to-model interaction**, built around a few core primitives:

- **Continue the same agent session.** Lumiere attaches directly to the coding agent session that handled implementation (pi, Claude Code, Codex, and others), either in a live terminal/multiplexer pane or directly as a headless session without a multiplexer. There is no context loss, no fresh review chat, and no copying file paths or snippets back and forth.
- **Two-way interaction anchored to the changes.** Comment directly on what you are reviewing, discuss back and forth with your agent in the same thread, and read its replies live without leaving the review.
- **Navigate and annotate changes cleanly.** Focus on what actually changed, move across files and revisions without losing your place, and track what you have reviewed as the agent iterates.
- **Starting with code diffs, not limited to them.** Side-by-side code diffs are the first way Lumiere displays changes, because code is where most review happens today. The underlying primitives (live session attachment, change navigation, and anchored two-way threads) are not limited to code diffs and are built to extend beyond them.

## Where to go next

- **New to Lumiere?** Follow [Installation](getting-started/installation.md) and the [Quick Start](getting-started/quick-start.md), or read [Comparison](comparison.md) to see how it differs from other diff viewers.
- **Reviewing with an agent?** Read [Review Threads](guide/review-threads.md) and [Coding Agents & Multiplexers](guide/coding-agents.md).
- **Looking up a flag or shortcut?** Check the [CLI Reference](reference/cli.md), [Configuration & Themes](reference/configuration.md), or [Keybindings](reference/keybindings.md).
- **Want to know how it works under the hood?** Explore [Architecture & Internals](architecture/overview.md).

## Origin and license

Lumiere began as a fork of [Lumen](https://github.com/jnsahaj/lumen) v2.32.0 by Sahaj Jain and is now developed independently around live agent threads, workspace reviews, and fast terminal rendering. It is licensed under the MIT License.
