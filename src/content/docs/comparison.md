# Comparison

There are many interactive terminal diff viewers and code-review TUIs. This page compares Lumiere against the terminal review tools developers most often weigh it against, both on capabilities and measured performance, and explains when each tool fits best.

## Feature matrix

| Capability                        | **Lumiere** | [codiff](https://github.com/nkzw-tech/codiff) | [revdiff](https://github.com/umputun/revdiff) | [plannotator-tui](https://github.com/plannotator/plannotator-tui) | [diffnav](https://github.com/dlvhdr/diffnav) | [hunk](https://github.com/modem-dev/hunk) | [lumen](https://github.com/jnsahaj/lumen) |
| --------------------------------- | :---------: | :-------------------------------------------: | :-------------------------------------------: | :---------------------------------------------------------------: | :------------------------------------------: | :---------------------------------------: | :---------------------------------------: |
| Live two-way agent threads in TUI |     ✅      |                     Ask¹                      |                      ❌                       |                                ❌                                 |                      ❌                      |                    ❌                     |                    ❌                     |
| Multi-repo workspace review       |     ✅      |                      ❌                       |                      ❌                       |                                ❌                                 |                      ❌                      |                    ❌                     |                    ❌                     |
| Inline review comments / notes    |     ✅      |                      ✅                       |                      ✅                       |                                ✅                                 |                      ❌                      |                    ✅                     |                    ✅                     |
| GitHub PR review                  |     ✅      |                      ✅                       |                   Via stdin                   |                                ✅                                 |                  Via stdin                   |                    ✅                     |                    ✅                     |
| Watch mode (live auto-reload)     |     ✅      |                      ❌²                      |                      ❌                       |                                ❌                                 |                   Polling³                   |                    ✅                     |                    ✅                     |
| Git & Jujutsu (`jj`) support      |     ✅      |                   Git only                    |                      ✅⁴                      |                             Git only                              |                  Via stdin                   |                    ✅⁴                    |                    ✅                     |
| Hunks-only & full-file toggle     |     ✅      |                      ❌                       |                      ✅                       |                                ✅                                 |                      ❌                      |                    ✅                     |                    ❌                     |
| Split & unified / auto layouts    |     ✅      |                      ✅                       |                    Unified                    |                                ✅                                 |                 Via `delta`                  |                    ✅                     |               Side-by-side                |
| Git pager / stdin patch mode      |     ❌      |                      ❌                       |                      ✅                       |                                ❌                                 |                      ✅                      |                    ✅                     |                    ❌                     |
| Markdown / plan review & gate     |     ❌      |                   App only                    |                      ✅                       |                                ✅                                 |                      ❌                      |                    ❌                     |                    ❌                     |

1. **`codiff`** supports one-off Q&A (`a`) and LLM-generated walkthroughs (`w`), not persistent two-way agent threads inside the diff.
2. **`codiff`** polls for repository changes and prompts for a manual reload (`r`).
3. **`diffnav`** polls `git diff` on an interval (`--watch-interval`, 2 s by default) rather than using filesystem events.
4. **`revdiff`** also supports Mercurial (`hg`); **`hunk`** also supports Sapling (`sl`).

## Performance comparison

These end-to-end benchmarks come from [`benches/tui/bench.py`](https://github.com/aduverger/lumiere/blob/main/benches/tui/bench.py), measuring the median of 5 runs in a 140x40 terminal on a 2-vCPU Linux `aarch64` host with a warm disk cache against official release binaries (`codiff 1.23.1` TUI built from source with `cargo build --release --locked -p codiff` since official Linux releases are `x86_64`-only; `diffnav 0.14.0` paired with `delta 0.23.0`). Numbers in parentheses compare each tool to Lumiere (lower is better):

- **Lumiere** `0.4.8` (`lumiere diff`)
- **codiff** `1.23.1` (`codiff --tui --here`)
- **revdiff** `1.15.0` (`revdiff`)
- **plannotator-tui** `0.23.0` (`plannotator-tui review`)
- **diffnav** `0.14.0` (`git diff | diffnav`)
- **hunk** `0.25.0` (`hunk diff`)
- **lumen** `2.32.0` (`lumen diff`)

<img class="bench-chart" src="assets/benchmarks-dark.svg" alt="Lumiere benchmark comparison chart against codiff, revdiff, plannotator-tui, and hunk" />

<div class="comparison-perf">

| Metric                                  | **Lumiere** (`0.4.8`) | **codiff** (`1.23.1`) |  **revdiff** (`1.15.0`) | **plannotator-tui** (`0.23.0`) |  **diffnav** (`0.14.0`) | **hunk** (`0.25.0`) | **lumen** (`2.32.0`) |
| --------------------------------------- | --------------------: | --------------------: | ----------------------: | -----------------------------: | ----------------------: | ------------------: | -------------------: |
| Start (`small` repo, 3 files)           |           **16.8 ms** |      38.6 ms _(2.3×)_ |        51.7 ms _(3.1×)_ |               55.0 ms _(3.3×)_ |        92.0 ms _(5.5×)_ |  472.8 ms _(28.1×)_ |   573.4 ms _(34.1×)_ |
| Peak memory (`small` repo)              |               19.5 MB |      19.9 MB _(1.0×)_ |    **17.1 MB** _(0.9×)_ |               38.6 MB _(2.0×)_ |        21.8 MB _(1.1×)_ |  222.6 MB _(11.4×)_ |     48.1 MB _(2.5×)_ |
| Start (`small` repo, `--watch`)         |           **17.0 ms** |            _no watch_ |              _no watch_ |                     _no watch_ |        89.0 ms _(5.2×)_ |  500.7 ms _(29.5×)_ |   567.9 ms _(33.4×)_ |
| File change to screen (`--watch`)       |         **203.7 ms**⁴ |            _no watch_ |              _no watch_ |                     _no watch_ |               495.9 ms⁵ |   274.5 ms _(1.3×)_ |            103.4 ms⁶ |
| Idle CPU (`--watch`, over 4 s)          |              **0.0%** |            _no watch_ |              _no watch_ |                     _no watch_ |                   1.7%⁵ |                0.3% |                1.3%⁶ |
| Start (`many` repo, 300 files)          |           **20.9 ms** |     121.9 ms _(5.8×)_ |        66.0 ms _(3.2×)_ |              205.6 ms _(9.8×)_ |      655.9 ms _(31.4×)_ |  742.1 ms _(35.5×)_ |   644.8 ms _(30.9×)_ |
| First key answered (`many`)             |                4.3 ms |       3.3 ms _(0.8×)_ |        33.1 ms _(7.7×)_ |            **2.8 ms** _(0.7×)_ |       65.3 ms _(15.2×)_ |   54.5 ms _(12.7×)_ |      5.3 ms _(1.2×)_ |
| Next file (`many`)                      |                4.2 ms |   **0.9 ms** _(0.2×)_ |        31.6 ms _(7.5×)_ |            **0.9 ms** _(0.2×)_ |       48.1 ms _(11.5×)_ |    16.2 ms _(3.9×)_ |      5.9 ms _(1.4×)_ |
| Sidebar toggle (`many`, 300 files)      |                1.1 ms |       1.7 ms _(1.5×)_ |       15.8 ms _(14.4×)_ |            **1.0 ms** _(0.9×)_ |       50.6 ms _(46.0×)_ | 145.3 ms _(132.1×)_ |      2.7 ms _(2.5×)_ |
| Start (`many` repo, `--watch`)          |           **23.0 ms** |            _no watch_ |              _no watch_ |                     _no watch_ |      673.0 ms _(29.3×)_ |  848.0 ms _(36.9×)_ |   635.1 ms _(27.6×)_ |
| Start (`large` repo, 360k-line file)    |           **16.3 ms** |     119.7 ms _(7.3×)_ |        49.5 ms _(3.0×)_ |              108.4 ms _(6.7×)_ |       132.6 ms _(8.1×)_ |  492.2 ms _(30.2×)_ |   707.6 ms _(43.4×)_ |
| Open the 360k-line file (`5.3 MiB`)     |          **131.2 ms** |           _streamed²_ | 26,280.2 ms³ _(200.3×)_ |                    _streamed²_ | 63.5 ms² _(patch only)_ |          _skipped¹_ | 5,517.0 ms _(42.1×)_ |
| Toggle whole-file view (`5.3 MiB`)      |           **89.3 ms** |                _n/a²_ |              _default³_ |              _capped (5 MiB)²_ |                  _n/a²_ |          _skipped¹_ |                _n/a_ |
| Peak memory (`large` repo)              |              161.8 MB | **20.0 MB²** _(0.1×)_ |      517.0 MB³ _(3.2×)_ |              37.1 MB² _(0.2×)_ |       26.6 MB² _(0.2×)_ |  212.4 MB¹ _(1.3×)_ |  1,117.5 MB _(6.9×)_ |
| Start (`large` repo, `--watch`)         |           **18.6 ms** |            _no watch_ |              _no watch_ |                     _no watch_ |       158.3 ms _(8.5×)_ |  565.8 ms _(30.4×)_ |   724.7 ms _(39.0×)_ |
| Start (`ignored` repo, 8k `.venv` dirs) |           **15.3 ms** |      29.7 ms _(1.9×)_ |        49.0 ms _(3.2×)_ |               46.5 ms _(3.0×)_ |        87.7 ms _(5.7×)_ |  450.5 ms _(29.4×)_ |   569.7 ms _(37.2×)_ |
| Start (`ignored` repo, `--watch`)       |           **17.1 ms** |            _no watch_ |              _no watch_ |                     _no watch_ |        92.3 ms _(5.4×)_ |  488.5 ms _(28.6×)_ |   889.0 ms _(52.0×)_ |
| Scroll step, median (6k-line file)      |                0.8 ms |   **0.7 ms** _(0.9×)_ |       21.9 ms _(27.4×)_ |            **0.7 ms** _(0.9×)_ |         6.6 ms _(8.2×)_ |   13.4 ms _(16.8×)_ |      1.9 ms _(2.4×)_ |
| Scroll step, p95 (6k-line file)         |                1.3 ms |   **0.9 ms** _(0.7×)_ |       22.6 ms _(17.4×)_ |                1.2 ms _(0.9×)_ |       22.4 ms _(17.2×)_ |   22.1 ms _(17.0×)_ |      2.4 ms _(1.8×)_ |
| Scroll output (PTY bytes/frame)         |            **5.1 KB** |      11.5 KB _(2.3×)_ |        12.5 KB _(2.5×)_ |                8.7 KB _(1.7×)_ |         5.8 KB _(1.1×)_ |    10.1 KB _(2.0×)_ |      6.8 KB _(1.3×)_ |
| Terminal resize (`140×40 ↔ 100×30`)     |            **0.9 ms** |       1.1 ms _(1.2×)_ |       43.5 ms _(48.3×)_ |                1.1 ms _(1.2×)_ |       12.3 ms _(13.7×)_ | 103.1 ms _(114.6×)_ |      2.6 ms _(2.9×)_ |

</div>

1. **`hunk`** prints `File too large to render automatically.` on the 5.3 MiB file, so opening it and toggling whole-file view are skipped.
2. **`codiff`**, **`plannotator-tui`**, and **`diffnav`** render only patch hunks on the 5.3 MiB file (`codiff` and `plannotator-tui` stream `z_large.py`'s first hunk at start, `plannotator-tui` caps whole-file view at 5 MiB, and `diffnav` pipes only the file's patch hunks to `delta`).
3. **`revdiff`** opens in full-file view by default (no separate unfold step), highlighting all 360k lines on open.
4. **Lumiere 0.4.8** waits for 150 ms of filesystem quiet (capped at 1000 ms for continuous writes) before reloading in watch mode so rapid editor saves settle into one refresh.
5. **`diffnav --watch`** polls `git diff` every 2 s by default (`--watch-interval`); the 495.9 ms reading reflects the harness's fixed 1.5 s settle window landing about 0.5 s before the first 2 s poll tick (expected edit-to-screen latency is around 1 s on average, up to 2.1 s).
6. **`lumen 2.32.0`** reloads continuously on file-access events in `--watch` mode, which causes its 1.3% idle CPU and uneven edit-to-screen timing.

To reproduce these benchmarks locally, see [Performance & Benchmarks](architecture/performance.md).

## When to choose each tool

### Lumiere

Most review TUIs treat comments as an export form: annotate, quit, paste into chat, and reopen the diff on the next turn. Lumiere keeps your review and your coding agent in one loop:

- **The diff is the conversation surface.** Comment on a hunk, line selection, or file, send immediately (<kbd>Enter</kbd>) or in a batch (<kbd>Alt+Enter</kbd> + <kbd>s</kbd>), and read Markdown replies live inside that exact thread.
- **Zero agent lock-in.** Attaches to live panes across Rex, Herdr, tmux, Zellij, cmux, Kitty, and iTerm2, or connects directly to local headless sessions (`pi`, `Claude Code`, `Codex`, `OpenCode`, `Mistral Vibe`, opt-in `Antigravity`) with no multiplexer and no API keys.
- **Durable review state.** Threads and viewed marks persist outside the repo per branch or PR, share across worktrees, re-anchor as code shifts, and surface unread replies in the <kbd>I</kbd> inbox and OSC 7501 status.
- **Built to stay open.** Auto split/unified layouts (<kbd>=</kbd>), live target and stacked-commit switching (<kbd>C</kbd>), GitHub PR viewed sync (`--pr`), multi-repo workspaces (<kbd>R</kbd>), ~17 ms startup, and 0.0% idle watch CPU.

### [codiff](https://github.com/nkzw-tech/codiff)

Fast Rust diff reviewer with a companion desktop app, LLM walkthroughs (`w`), one-off Q&A (`a`), and GitHub/GitLab PR browsing (`P`). Choose `codiff` for a desktop GUI or AI walkthroughs; choose Lumiere for live two-way agent threads, `--watch`, Jujutsu, or multi-repo workspaces.

### [revdiff](https://github.com/umputun/revdiff)

Lightweight Go TUI built around unified full-file review, Markdown/plan review, Mercurial (`hg`) / Git / Jujutsu, and stdin/stdout annotation pipelines. Choose `revdiff` for standalone plan review or piping diffs via stdin; choose Lumiere for live in-viewer two-way agent threads, auto split/unified layouts, `--watch`, and large-file speed.

### [plannotator-tui](https://github.com/plannotator/plannotator-tui)

Fast Rust TUI for reviewing Markdown plans, design docs, and agent transcripts alongside code diffs, with scriptable approval gates (`--gate --require-approval`). Choose `plannotator-tui` for plan approval gates; choose Lumiere for back-and-forth diff review with your live agent session, `--watch`, Jujutsu, or multi-repo workspaces.

### [diffnav](https://github.com/dlvhdr/diffnav)

File-tree TUI wrapper around `delta` reading unified diffs from stdin (`git diff | diffnav`). Choose `diffnav` for a lightweight file tree over `delta`; choose Lumiere for inline review threads, viewed tracking, and event-driven watch mode (0.0% idle CPU vs. periodic polling).

### [hunk](https://github.com/modem-dev/hunk)

Interactive diff viewer on OpenTUI with `git` pager mode (`hunk pager`), Sapling (`sl`) support, browser review (`hunk diff --web`), and TypeScript extensions. Choose `hunk` for a `git` pager, Sapling, or web review; choose Lumiere for ~17 ms native startup, live two-way agent threads, full-file viewing on large files, and multi-repo workspaces.

### [lumen](https://github.com/jnsahaj/lumen)

Lumiere's upstream origin (`v2.32.0`). Choose `lumen` for built-in LLM CLI subcommands (`lumen explain`, `lumen draft`, `lumen operate`); choose Lumiere for hunks-only and unified/split layouts, live two-way agent threads, live target switching (<kbd>C</kbd>), workspaces, and the ~17 ms / 0.0% idle watch engine.

> [!NOTE]
> Looking for a stream pager in `git diff` scrollback rather than an interactive review TUI? Tools like [difftastic](https://github.com/Wilfred/difftastic) (AST structural diffing), [delta](https://github.com/dandavison/delta), [diff-so-fancy](https://github.com/so-fancy/diff-so-fancy), and GNU [diff](https://www.gnu.org/software/diffutils/) pair well alongside Lumiere for quick command-line output.
