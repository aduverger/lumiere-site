# Comparison

There are many interactive terminal diff viewers and code-review TUIs. This page compares Lumiere against the terminal review tools developers most often weigh it against, both on capabilities and measured performance, and explains when each tool fits best.

## Feature matrix

| Capability                        |  **Lumiere**  | [codiff](https://github.com/nkzw-tech/codiff) | [revdiff](https://github.com/umputun/revdiff) | [plannotator-tui](https://github.com/plannotator/plannotator-tui) | [diffnav](https://github.com/dlvhdr/diffnav) | [hunk](https://github.com/modem-dev/hunk) | [lumen](https://github.com/jnsahaj/lumen) |
| --------------------------------- | :-----------: | :-------------------------------------------: | :-------------------------------------------: | :---------------------------------------------------------------: | :------------------------------------------: | :---------------------------------------: | :---------------------------------------: |
| Live two-way agent threads in TUI |      ✅       |                     Ask¹                      |                      ❌                       |                                ❌                                 |                      ❌                      |                    ❌                     |                    ❌                     |
| Multi-repo workspace review       |      ✅       |                      ❌                       |                      ❌                       |                                ❌                                 |                      ❌                      |                    ❌                     |                    ❌                     |
| Inline review comments / notes    |      ✅       |                      ✅                       |                      ✅                       |                                ✅                                 |                      ❌                      |                    ✅                     |                    ✅                     |
| GitHub PR review                  |      ✅       |                      ✅                       |                   Via stdin                   |                                ✅                                 |                  Via stdin                   |                    ✅                     |                    ✅                     |
| Watch mode (live auto-reload)     |      ✅       |                      ❌²                      |                      ❌                       |                                ❌                                 |                   Polling³                   |                    ✅                     |                    ✅                     |
| Git & Jujutsu (`jj`) support      |      ✅       |                   Git only                    |                      ✅⁴                      |                             Git only                              |                  Via stdin                   |                    ✅⁴                    |                    ✅                     |
| Hunks-only & full-file toggle     |      ✅       |                      ❌                       |                      ✅                       |                                ✅                                 |                      ❌                      |                    ✅                     |                    ❌                     |
| Split & unified / auto layouts    | Side-by-side⁵ |                      ✅                       |                    Unified                    |                                ✅                                 |                 Via `delta`                  |                    ✅                     |               Side-by-side                |
| Git pager / stdin patch mode      |      ❌       |                      ❌                       |                      ✅                       |                                ❌                                 |                      ✅                      |                    ✅                     |                    ❌                     |
| Markdown / plan review & gate     |      ❌       |                   App only                    |                      ✅                       |                                ✅                                 |                      ❌                      |                    ❌                     |                    ❌                     |

1. **`codiff`** supports one-off Q&A (`a`) and LLM-generated walkthroughs (`w`), not persistent two-way agent threads inside the diff.
2. **`codiff`** polls for repository changes and prompts for a manual reload (`r`).
3. **`diffnav`** polls `git diff` on an interval (`--watch-interval`, 2 s by default) rather than using filesystem events.
4. **`revdiff`** also supports Mercurial (`hg`); **`hunk`** also supports Sapling (`sl`).
5. **Lumiere** renders side-by-side by default and lets you focus a single panel (`0` for old, `-` for new, `=` for both).

## Performance comparison

These end-to-end benchmarks come from [`benches/tui/bench.py`](https://github.com/aduverger/lumiere/blob/main/benches/tui/bench.py), measuring the median of 5 runs in a 140x40 terminal on a 2-vCPU Linux `aarch64` host with a warm disk cache against official release binaries (`codiff 1.23.1` TUI built from source with `cargo build --release --locked -p codiff` since official Linux releases are `x86_64`-only; `diffnav 0.14.0` paired with `delta 0.23.0`). Numbers in parentheses compare each tool to Lumiere (lower is better):

- **Lumiere** `0.3.1` (`lumiere diff`)
- **codiff** `1.23.1` (`codiff --tui --here`)
- **revdiff** `1.15.0` (`revdiff`)
- **plannotator-tui** `0.23.0` (`plannotator-tui review`)
- **diffnav** `0.14.0` (`git diff | diffnav`)
- **hunk** `0.25.0` (`hunk diff`)
- **lumen** `2.32.0` (`lumen diff`)

<img class="bench-chart" src="assets/benchmarks-dark.svg" alt="Lumiere benchmark comparison chart against codiff, revdiff, plannotator-tui, and hunk" />

<div class="comparison-perf">

| Metric                                  | **Lumiere** (`0.3.1`) | **codiff** (`1.23.1`) |  **revdiff** (`1.15.0`) | **plannotator-tui** (`0.23.0`) |  **diffnav** (`0.14.0`) |   **hunk** (`0.25.0`) | **lumen** (`2.32.0`) |
| --------------------------------------- | --------------------: | --------------------: | ----------------------: | -----------------------------: | ----------------------: | --------------------: | -------------------: |
| Start (`small` repo, 3 files)           |           **20.3 ms** |      38.6 ms _(1.9×)_ |        51.7 ms _(2.5×)_ |               55.0 ms _(2.7×)_ |        92.0 ms _(4.5×)_ |    472.8 ms _(23.3×)_ |   573.4 ms _(28.2×)_ |
| Peak memory (`small` repo)              |               20.4 MB |      19.9 MB _(1.0×)_ |    **17.1 MB** _(0.8×)_ |               38.6 MB _(1.9×)_ |        21.8 MB _(1.1×)_ |    222.6 MB _(10.9×)_ |     48.1 MB _(2.4×)_ |
| Start (`small` repo, `--watch`)         |           **16.7 ms** |            _no watch_ |              _no watch_ |                     _no watch_ |        89.0 ms _(5.3×)_ |    500.7 ms _(30.0×)_ |   567.9 ms _(34.0×)_ |
| File change to screen (`--watch`)       |             504.2 ms⁴ |            _no watch_ |              _no watch_ |                     _no watch_ |               495.9 ms⁵ | **274.5 ms** _(0.5×)_ |            103.4 ms⁶ |
| Idle CPU (`--watch`, over 4 s)          |              **0.0%** |            _no watch_ |              _no watch_ |                     _no watch_ |                   1.7%⁵ |                  0.3% |                1.3%⁶ |
| Start (`many` repo, 300 files)          |           **19.6 ms** |     121.9 ms _(6.2×)_ |        66.0 ms _(3.4×)_ |             205.6 ms _(10.5×)_ |      655.9 ms _(33.5×)_ |    742.1 ms _(37.9×)_ |   644.8 ms _(32.9×)_ |
| First key answered (`many`)             |                9.8 ms |       3.3 ms _(0.3×)_ |        33.1 ms _(3.4×)_ |            **2.8 ms** _(0.3×)_ |        65.3 ms _(6.7×)_ |      54.5 ms _(5.6×)_ |      5.3 ms _(0.5×)_ |
| Next file (`many`)                      |                5.4 ms |   **0.9 ms** _(0.2×)_ |        31.6 ms _(5.9×)_ |            **0.9 ms** _(0.2×)_ |        48.1 ms _(8.9×)_ |      16.2 ms _(3.0×)_ |      5.9 ms _(1.1×)_ |
| Sidebar toggle (`many`, 300 files)      |                1.4 ms |       1.7 ms _(1.2×)_ |       15.8 ms _(11.3×)_ |            **1.0 ms** _(0.7×)_ |       50.6 ms _(36.1×)_ |   145.3 ms _(103.8×)_ |      2.7 ms _(1.9×)_ |
| Start (`many` repo, `--watch`)          |           **24.2 ms** |            _no watch_ |              _no watch_ |                     _no watch_ |      673.0 ms _(27.8×)_ |    848.0 ms _(35.0×)_ |   635.1 ms _(26.2×)_ |
| Start (`large` repo, 360k-line file)    |           **23.2 ms** |     119.7 ms _(5.2×)_ |        49.5 ms _(2.1×)_ |              108.4 ms _(4.7×)_ |       132.6 ms _(5.7×)_ |    492.2 ms _(21.2×)_ |   707.6 ms _(30.5×)_ |
| Open the 360k-line file (`5.3 MiB`)     |          **135.5 ms** |           _streamed²_ | 26,280.2 ms³ _(193.9×)_ |                    _streamed²_ | 63.5 ms² _(patch only)_ |            _skipped¹_ | 5,517.0 ms _(40.7×)_ |
| Toggle whole-file view (`5.3 MiB`)      |           **93.3 ms** |                _n/a²_ |              _default³_ |              _capped (5 MiB)²_ |                  _n/a²_ |            _skipped¹_ |                _n/a_ |
| Peak memory (`large` repo)              |              165.7 MB | **20.0 MB²** _(0.1×)_ |      517.0 MB³ _(3.1×)_ |              37.1 MB² _(0.2×)_ |       26.6 MB² _(0.2×)_ |    212.4 MB¹ _(1.3×)_ |  1,117.5 MB _(6.7×)_ |
| Start (`large` repo, `--watch`)         |           **24.8 ms** |            _no watch_ |              _no watch_ |                     _no watch_ |       158.3 ms _(6.4×)_ |    565.8 ms _(22.8×)_ |   724.7 ms _(29.2×)_ |
| Start (`ignored` repo, 8k `.venv` dirs) |               30.8 ms |  **29.7 ms** _(1.0×)_ |        49.0 ms _(1.6×)_ |               46.5 ms _(1.5×)_ |        87.7 ms _(2.8×)_ |    450.5 ms _(14.6×)_ |   569.7 ms _(18.5×)_ |
| Start (`ignored` repo, `--watch`)       |           **33.4 ms** |            _no watch_ |              _no watch_ |                     _no watch_ |        92.3 ms _(2.8×)_ |    488.5 ms _(14.6×)_ |   889.0 ms _(26.6×)_ |
| Scroll step, median (6k-line file)      |                1.1 ms |   **0.7 ms** _(0.6×)_ |       21.9 ms _(19.9×)_ |            **0.7 ms** _(0.6×)_ |         6.6 ms _(6.0×)_ |     13.4 ms _(12.2×)_ |      1.9 ms _(1.7×)_ |
| Scroll step, p95 (6k-line file)         |                1.5 ms |   **0.9 ms** _(0.6×)_ |       22.6 ms _(15.1×)_ |                1.2 ms _(0.8×)_ |       22.4 ms _(14.9×)_ |     22.1 ms _(14.7×)_ |      2.4 ms _(1.6×)_ |
| Scroll output (PTY bytes/frame)         |                7.9 KB |      11.5 KB _(1.5×)_ |        12.5 KB _(1.6×)_ |                8.7 KB _(1.1×)_ |     **5.8 KB** _(0.7×)_ |      10.1 KB _(1.3×)_ |      6.8 KB _(0.9×)_ |
| Terminal resize (`140×40 ↔ 100×30`)     |            **0.8 ms** |       1.1 ms _(1.4×)_ |       43.5 ms _(54.4×)_ |                1.1 ms _(1.4×)_ |       12.3 ms _(15.4×)_ |   103.1 ms _(128.9×)_ |      2.6 ms _(3.2×)_ |

</div>

1. **`hunk`** prints `File too large to render automatically.` on the 5.3 MiB file, so opening it and toggling whole-file view are skipped.
2. **`codiff`**, **`plannotator-tui`**, and **`diffnav`** render only patch hunks on the 5.3 MiB file (`codiff` and `plannotator-tui` stream `z_large.py`'s first hunk at start, `plannotator-tui` caps whole-file view at 5 MiB, and `diffnav` pipes only the file's patch hunks to `delta`).
3. **`revdiff`** opens in full-file view by default (no separate unfold step), highlighting all 360k lines on open.
4. **Lumiere** waits 500 ms before reloading in watch mode so rapid editor saves settle into one refresh.
5. **`diffnav --watch`** polls `git diff` every 2 s by default (`--watch-interval`); the 495.9 ms reading reflects the harness's fixed 1.5 s settle window landing about 0.5 s before the first 2 s poll tick (expected edit-to-screen latency is around 1 s on average, up to 2.1 s).
6. **`lumen 2.32.0`** reloads continuously on file-access events in `--watch` mode, which causes its 1.3% idle CPU and uneven edit-to-screen timing.

To reproduce these benchmarks locally, see [Performance & Benchmarks](architecture/performance.md).

## When to choose each tool

### Lumiere

Most review TUIs treat comments as a one-shot export form: annotate, exit the viewer, paste feedback into a single chat thread, lose which hunk each reply belongs to, and reopen the diff on the next turn. Lumiere is built around four primitives that keep your coding agent and your review in one loop:

- **The diff is the conversation surface.** Comment on a hunk, line selection, or whole file, send immediately with <kbd>Enter</kbd> or queue a batch with <kbd>Alt+Enter</kbd> and <kbd>s</kbd>, and read your agent's Markdown reply live inside that exact thread while the diff stays open.
- **Direct bridge to your agent session, with zero lock-in.** Lumiere does not wrap an LLM, ask for API keys, or lock you to one harness. It attaches to live coding agents running in Rex, Herdr, tmux, Zellij, cmux, Kitty, or iTerm2 (pi, Claude Code, Codex, OpenCode, Mistral Vibe, Grok, Antigravity, or Hermes) with foreground and blocked-prompt safety guards, or connects directly to local headless sessions (`pi`, `Claude Code`, `Codex`, `OpenCode`, `Mistral Vibe`, and opt-in `Antigravity`) from any terminal without a multiplexer.
- **Durable review state that tracks real edits.** Reviews persist outside the repository (keeping `git status` clean) per branch, PR, or commit, and share across `git worktree` and Jujutsu workspaces. As your agent edits code, threads re-anchor to moved lines using surrounding context, changed files unmark themselves while untouched viewed hunks stay dimmed, drafts stay private until sent, and the <kbd>I</kbd> Threads inbox plus OSC 7501 status surface unread replies.
- **One fast viewer built to stay open.** Switch live between working tree, branches, commit ranges, and stacked commits (<kbd>C</kbd>), review GitHub PRs with bidirectional viewed-file sync (`--pr`), or switch across a parent folder of multiple repositories (`api/`, `web/`, <kbd>R</kbd>) and send queued feedback across all of them in one message (<kbd>s</kbd>). With ~20 ms startup, 135 ms opens on 360k-line files, and 0.0% idle watch CPU, Lumiere stays open beside your agent for the entire feature.

### [codiff](https://github.com/nkzw-tech/codiff)

A fast Rust diff reviewer with both a desktop application and a TUI (`--tui`) that share state, plus LLM-generated narrative walkthroughs (`w`), one-off Q&A (`a`), and GitHub/GitLab PR browsing (`P`). Choose `codiff` if you want a companion desktop GUI or AI-generated change walkthroughs. Choose Lumiere if you want persistent two-way threads with your own coding agent, live `--watch` reloads, Jujutsu support, or multi-repo workspaces.

### [revdiff](https://github.com/umputun/revdiff)

A lightweight Go TUI designed around unified full-file review, Markdown/plan review, Mercurial (`hg`) / Git / Jujutsu support, and piping diffs via stdin or exporting annotations to stdout (with Claude Code and Codex skills). Choose `revdiff` if you prefer unified full-file diffs, review standalone files or plans, or want a stdin/stdout annotation pipeline. Choose Lumiere for side-by-side hunks-only review, live in-viewer two-way agent threads without exiting, event-driven watch mode, and fast navigation on large files.

### [plannotator-tui](https://github.com/plannotator/plannotator-tui)

A fast Rust review TUI from the Plannotator ecosystem built for reviewing Markdown plans, design docs, and agent transcripts alongside code diffs, with scriptable approval gates (`--gate --require-approval`). Choose `plannotator-tui` if plan review and approval gates are central to your workflow. Choose Lumiere when your review is an ongoing back-and-forth with a coding agent inside the diff, or when you need `--watch`, Jujutsu, or multi-repo workspaces.

### [diffnav](https://github.com/dlvhdr/diffnav)

A file-tree TUI wrapper around `delta` that reads any unified diff from stdin (`git diff | diffnav`, `gh pr diff | diffnav`). Choose `diffnav` if you want a lightweight file tree over your existing `delta` theme and formatting without review state. Choose Lumiere when you want inline comments, live agent threads, viewed-file and viewed-hunk tracking, and event-driven watch mode (0.0% idle CPU vs. periodic `git diff` polling).

### [hunk](https://github.com/modem-dev/hunk)

An interactive diff viewer built on OpenTUI and Pierre diffs with Git/Jujutsu/Sapling pager mode (`git config core.pager "hunk pager"`), automatic split/unified switching, browser review (`hunk diff --web`), and TypeScript extensions. Choose `hunk` if you need a `git` pager, Sapling (`sl`) support, or a web view. Choose Lumiere for ~20 ms native startup, human-driven two-way agent threads inside the diff, full-file viewing on large files, and multi-repo workspaces.

### [lumen](https://github.com/jnsahaj/lumen)

Lumiere's upstream origin (`v2.32.0`). Choose `lumen` if you want built-in multi-provider LLM CLI subcommands (`lumen explain`, `lumen draft`, `lumen operate`) alongside a full-file diff viewer. Choose Lumiere for hunks-only view by default, live two-way coding-agent threads, live target and stacked commit switching (<kbd>C</kbd>), multi-repo workspaces, and the refactored ~20 ms / 0.0% idle watch engine.

> [!NOTE]
> Looking for a stream pager in `git diff` scrollback rather than an interactive review TUI? Tools like [difftastic](https://github.com/Wilfred/difftastic) (AST structural diffing), [delta](https://github.com/dandavison/delta), [diff-so-fancy](https://github.com/so-fancy/diff-so-fancy), and GNU [diff](https://www.gnu.org/software/diffutils/) pair well alongside Lumiere for quick command-line output.
