# Comparison

There are many terminal diff viewers and Git pagers. This page compares Lumiere with the tools developers most often weigh it against, and explains when another tool may be a better fit.

## Feature matrix

| Capability                        |  **Lumiere**  | [hunk](https://github.com/modem-dev/hunk) | [plannotator-tui](https://github.com/plannotator/plannotator-tui) | [lumen](https://github.com/jnsahaj/lumen) | [difftastic](https://github.com/Wilfred/difftastic) | [delta](https://github.com/dandavison/delta) | [diff-so-fancy](https://github.com/so-fancy/diff-so-fancy) | [diff](https://www.gnu.org/software/diffutils/) |
| --------------------------------- | :-----------: | :---------------------------------------: | :---------------------------------------------------------------: | :---------------------------------------: | :-------------------------------------------------: | :------------------------------------------: | :--------------------------------------------------------: | :---------------------------------------------: |
| Review-first interactive TUI      |      ✅       |                    ✅                     |                                ✅                                 |                    ✅                     |                         ❌                          |                   Partial¹                   |                             ❌                             |                       ❌                        |
| Multi-file sidebar & tree         |      ✅       |                    ✅                     |                                ✅                                 |                    ✅                     |                         ❌                          |                      ❌                      |                             ❌                             |                       ❌                        |
| Inline review comments / notes    |      ✅       |                    ✅                     |                                ✅                                 |                    ✅                     |                         ❌                          |                      ❌                      |                             ❌                             |                       ❌                        |
| Live two-way agent threads in TUI |      ✅       |                    ❌                     |                                ❌                                 |                    ❌                     |                         ❌                          |                      ❌                      |                             ❌                             |                       ❌                        |
| Multi-repo workspace review       |      ✅       |                    ❌                     |                                ❌                                 |                    ❌                     |                         ❌                          |                      ❌                      |                             ❌                             |                       ❌                        |
| GitHub PR review                  |      ✅       |                    ✅                     |                                ✅                                 |                    ✅                     |                         ❌                          |                      ❌                      |                             ❌                             |                       ❌                        |
| Watch mode (live auto-reload)     |      ✅       |                    ✅                     |                                ❌                                 |                    ✅                     |                         ❌                          |                      ❌                      |                             ❌                             |                       ❌                        |
| Git & Jujutsu (`jj`) support      |      ✅       |                    ✅²                    |                             Git only                              |                    ✅                     |                         Any                         |                     Any                      |                            Any                             |                       Any                       |
| Hunks-only & full-file toggle     |      ✅       |                    ✅                     |                                ✅                                 |                    ❌                     |                         ❌                          |                      ❌                      |                             ❌                             |                       ❌                        |
| Split & unified / auto layouts    | Side-by-side³ |                    ✅                     |                                ✅                                 |               Side-by-side                |                   Split / inline                    |                      ✅                      |                          Unified                           |                     Unified                     |
| Mouse support                     |      ✅       |                    ✅                     |                                ✅                                 |                    ✅                     |                         ❌                          |                      ❌                      |                             ❌                             |                       ❌                        |
| Syntax highlighting               |      ✅       |                    ✅                     |                                ✅                                 |                    ✅                     |                         ✅                          |                      ✅                      |                             ❌                             |                       ❌                        |
| Structural (AST) diffing          |      ❌       |                    ❌                     |                                ❌                                 |                    ❌                     |                         ✅                          |                      ❌                      |                             ❌                             |                       ❌                        |
| Git pager / stdin patch mode      |      ❌       |                    ✅                     |                                ❌                                 |                    ❌                     |                         ✅                          |                      ✅                      |                             ✅                             |                       ✅                        |
| Markdown / plan review & gate     |      ❌       |                    ❌                     |                                ✅                                 |                    ❌                     |                         ❌                          |                      ❌                      |                             ❌                             |                       ❌                        |

1. **`delta`** is primarily a Git pager, with an optional interactive `--tui` mode backed by `gitu`.
2. **`hunk`** supports Sapling (`sl`) in addition to Git and Jujutsu.
3. **Lumiere** renders side-by-side by default and lets you focus a single panel (`0` for old, `-` for new, `=` for both).

## Performance comparison

These end-to-end benchmarks come from [`bench/bench.py`](https://github.com/aduverger/lumiere/blob/main/bench/bench.py), measuring the median of 5 runs in a 140x40 terminal on a 2-vCPU Linux `aarch64` host with a warm disk cache against official release binaries. Numbers in parentheses compare each tool to Lumiere (lower is better):

- **Lumiere** `0.2.0` (`lumiere diff`)
- **hunk** `0.25.0` (`hunk diff`)
- **plannotator-tui** `0.15.1` (`plannotator-tui review`)
- **lumen** `2.32.0` (`lumen diff`)

<img class="bench-chart bench-chart-dark" src="assets/benchmarks-dark.svg" alt="Lumiere benchmark comparison chart" />
<img class="bench-chart bench-chart-light" src="assets/benchmarks-light.svg" alt="Lumiere benchmark comparison chart" />

<div class="comparison-perf">

| Metric                                  | **Lumiere** (`0.2.0`) |   **hunk** (`0.25.0`) | **plannotator-tui** (`0.15.1`) | **lumen** (`2.32.0`) |
| --------------------------------------- | --------------------: | --------------------: | -----------------------------: | -------------------: |
| Start (`small` repo, 3 files)           |           **21.7 ms** |    508.1 ms _(23.4×)_ |               53.3 ms _(2.5×)_ |   581.2 ms _(26.8×)_ |
| Peak memory (`small` repo)              |           **12.1 MB** |    211.6 MB _(17.5×)_ |               16.6 MB _(1.4×)_ |     41.1 MB _(3.4×)_ |
| Start (`small` repo, `--watch`)         |           **18.0 ms** |    500.3 ms _(27.8×)_ |                     _no watch_ |   599.0 ms _(33.3×)_ |
| File change to screen (`--watch`)       |             504.1 ms³ | **277.3 ms** _(0.6×)_ |                     _no watch_ |            305.5 ms⁴ |
| Idle CPU (`--watch`, over 4 s)          |              **0.0%** |                  0.3% |                     _no watch_ |                1.5%⁴ |
| Start (`many` repo, 300 files)          |           **25.2 ms** |    851.0 ms _(33.8×)_ |              243.4 ms _(9.7×)_ |   659.4 ms _(26.2×)_ |
| First key answered (`many`)             |               10.5 ms |      73.6 ms _(7.0×)_ |            **2.7 ms** _(0.3×)_ |      5.3 ms _(0.5×)_ |
| Next file (`many`)                      |                4.5 ms |      12.3 ms _(2.7×)_ |            **1.0 ms** _(0.2×)_ |      5.9 ms _(1.3×)_ |
| Sidebar toggle (`many`, 300 files)      |                1.5 ms |   157.6 ms _(105.1×)_ |            **1.0 ms** _(0.7×)_ |      2.9 ms _(1.9×)_ |
| Start (`many` repo, `--watch`)          |           **31.2 ms** |    943.6 ms _(30.2×)_ |                     _no watch_ |   695.7 ms _(22.3×)_ |
| Start (`large` repo, 360k-line file)    |           **21.8 ms** |    556.7 ms _(25.5×)_ |              170.9 ms _(7.8×)_ |   749.0 ms _(34.4×)_ |
| Open the 360k-line file (`5.3 MiB`)     |          **168.3 ms** |            _skipped¹_ |                    _streamed²_ | 5,620.8 ms _(33.4×)_ |
| Toggle whole-file view (`5.3 MiB`)      |          **110.1 ms** |            _skipped¹_ |              _capped (5 MiB)²_ |                _n/a_ |
| Peak memory (`large` repo)              |              155.7 MB |    199.7 MB¹ _(1.3×)_ |          **16.8 MB²** _(0.1×)_ |  1,109.5 MB _(7.1×)_ |
| Start (`large` repo, `--watch`)         |           **20.5 ms** |    681.3 ms _(33.2×)_ |                     _no watch_ |   750.9 ms _(36.6×)_ |
| Start (`ignored` repo, 8k `.venv` dirs) |           **22.8 ms** |    478.4 ms _(21.0×)_ |               56.0 ms _(2.5×)_ |   576.0 ms _(25.3×)_ |
| Start (`ignored` repo, `--watch`)       |           **22.9 ms** |    475.5 ms _(20.8×)_ |                     _no watch_ | 1,009.1 ms _(44.1×)_ |
| Scroll step, median (6k-line file)      |                1.9 ms |      14.3 ms _(7.5×)_ |            **1.3 ms** _(0.7×)_ |      1.9 ms _(1.0×)_ |
| Scroll step, p95 (6k-line file)         |                2.7 ms |      26.1 ms _(9.7×)_ |            **2.0 ms** _(0.7×)_ |      2.3 ms _(0.9×)_ |
| Scroll output (PTY bytes/frame)         |                8.4 KB |      10.1 KB _(1.2×)_ |                8.7 KB _(1.0×)_ |  **6.8 KB** _(0.8×)_ |
| Terminal resize (`140×40 ↔ 100×30`)     |                2.9 ms |    102.8 ms _(35.4×)_ |            **1.2 ms** _(0.4×)_ |      2.6 ms _(0.9×)_ |

</div>

1. **`hunk`** skips auto-rendering the 5.3 MiB file (`File too large to render automatically.`), so opening the large file and toggling whole-file view are skipped.
2. **`plannotator-tui`** streams only unified patch hunks in a continuous view (keeping peak memory at 16.8 MB) and caps whole-file view (`o`) at 5 MiB.
3. **Lumiere** waits 500 ms before reloading in watch mode so rapid editor saves collapse into one refresh.
4. **`lumen 2.32.0`** re-triggers reloads continuously on file-access events in `--watch` mode, which causes its 1.5% idle CPU and uneven edit-to-screen timing.

To reproduce these benchmarks locally, see [Performance & Benchmarks](architecture/performance.md).

## When to choose each tool

### Lumiere

Built for live back-and-forth code review with a coding agent in the terminal. Choose Lumiere if you want:

- Two-way inline threads where you comment on a hunk or selection and your agent answers inside the same thread.
- Multi-repository workspace reviews (`api/`, `web/`, and so on) with per-repo state and combined feedback sending.
- A fast, standalone binary with hunks-only view by default, live watch mode, GitHub PR viewed-file sync, stacked commits, and native Git and Jujutsu support.

### [hunk](https://github.com/modem-dev/hunk)

An interactive diff viewer built on OpenTUI and Pierre diffs. Choose `hunk` if you want:

- A Git, Jujutsu, or Sapling pager (`git config core.pager "hunk pager"`) and stdin patch mode.
- Automatic switching between split and unified layouts, or browser review mode (`hunk diff --web`).
- TypeScript extensions or an embeddable terminal UI component.

`hunk` focuses on agent-authored review notes pushed into a session, while Lumiere focuses on interactive two-way threads started by the human reviewer.

### [plannotator-tui](https://github.com/plannotator/plannotator-tui)

A Rust review TUI from the Plannotator ecosystem. Choose `plannotator-tui` if you review Markdown plans, design docs, and agent transcripts alongside code diffs, or if you want scriptable approval gates (`--gate --require-approval`). Its code review sends one-way notes and suggestions to an agent rather than hosting two-way threads.

### [lumen](https://github.com/jnsahaj/lumen)

Lumiere's upstream origin (`v2.32.0`). Choose Lumen if you want built-in LLM CLI subcommands (`lumen explain`, `lumen draft`, `lumen operate`) across multiple AI providers alongside a full-file diff viewer. Choose Lumiere if you prefer hunks-only view by default, multi-repo workspaces, and live two-way coding-agent threads.

### [difftastic](https://github.com/Wilfred/difftastic)

A syntax-aware structural diff tool rather than an interactive reviewer. Difftastic shines when comparing refactored code with heavy indentation or formatting changes. Use it as a `git difftool` or pager when structural semantics matter more than interactive review workflows.

### [delta](https://github.com/dandavison/delta), [diff-so-fancy](https://github.com/so-fancy/diff-so-fancy), and GNU [diff](https://www.gnu.org/software/diffutils/)

Stream and pager tools built to sit behind `git diff` and `git show` in your scrollback:

- **`delta`** adds syntax highlighting, side-by-side or unified output, merge-conflict formatting, and an optional `gitu`-backed `--tui` mode.
- **`diff-so-fancy`** focuses on clean, readable plain-text Git diffs without syntax highlighting.
- **GNU `diff`** is the standard baseline for scripting and patch generation.
