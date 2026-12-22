# Architecture & Core Primitives

Lumiere is built as a library crate (`src/lib.rs`) with a thin CLI entrypoint (`src/main.rs`). The codebase is organized around **six core modules** with an acyclic dependency graph enforced in CI by `tests/architecture.rs`.

## Module layout

```text
                       ┌─────────────────────┐
                       │   main.rs / lib.rs  │   CLI dispatch & error boundary
                       │  cli.rs · config.rs │   CoreConfig (UI-agnostic TOML)
                       └──────────┬──────────┘
                                  │
                                  ▼
                       ┌─────────────────────┐
                       │         ui/         │   Model-Update-View Ratatui TUI
                       │  App · State · View │   TerminalGuard · Input · Modals
                       └──────────┬──────────┘
                                  │
                                  ▼
                       ┌─────────────────────┐
                       │      session/       │   Headless RepoSession &
                       │  Repo · Workspace   │   WorkspaceSession (no TUI)
                       └──┬───────┬───────┬──┘
                          │       │       │
            ┌─────────────┘       │       └─────────────┐
            ▼                     ▼                     ▼
  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐
  │     search/      │  │     review/      │  │      diff/       │
  │ SearchState      │  │ Thread · Store   │  │ FileDiff         │
  │ GlobalSearchIdx  │  │ AgentLink/Worker │  │ ComputedDiff     │
  └────────┬─────────┘  │ Workspace · CLI  │  │ Highlight · PR   │
           │            └────────┬─────────┘  │ Context · Watch  │
           └──────────────┐      │            └────────┬─────────┘
                          ▼      ▼                     │
                       ┌─────────────────────┐         │
                       │        diff/        │◄────────┘
                       └──────────┬──────────┘
                                  │
                                  ▼
                       ┌─────────────────────┐
                       │        vcs/         │   GitBackend (libgit2)
                       │  VcsBackend trait   │   JjBackend (jj-lib)
                       │  CommitReference    │   Repository detection
                       └─────────────────────┘
```

### 1. `vcs`: Version control layer (`src/vcs/`)

Defines the `VcsBackend` trait and `CommitReference` parser, abstracting Git (`libgit2`) and Jujutsu (`jj-lib`, feature-gated behind `jj`). All repository queries (changed file lists, file contents at a revision, merge bases, parent resolution, and commit ranges for `--stacked`) flow through this boundary. No module outside `vcs` imports `git2` or `jj-lib`.

### 2. `diff`: Diff computation and enrichment (`src/diff/`)

Turns VCS revisions (or GitHub PRs via `diff::github`) into `FileDiff` values and `ComputedDiff` views without depending on any UI types:

- `FileDiff` holds old and new text, `FileStatus`, and binary detection.
- `ComputedDiff` caches side-by-side paired `DiffLine` rows, a lazy zero-copy unified row projection (`diff::rows`), hunk start offsets, `LineStats` (`+added`/`-removed`), maximum line widths, and thread-pinned ranges so rendering and scrolling stay O(1) even on 360k-line files.
- `diff::algo` handles side-by-side pairing, `similar` indent heuristic and word-level emphasis, hunk boundary detection, content-based `HunkFingerprint` matching, and hunks-only folding.
- `diff::highlight` and `diff::context` provide lazy per-language Tree-sitter syntax highlighting (matching both extensions and exact filenames, storing compact byte-range spans with inline Markdown styling and fenced code block injections, emitting semantic `HighlightKind` tokens mapped by `ui::theme`) and enclosing scope headers.
- `diff::watcher` debounces filesystem and VCS events with a trailing quiet window (`150 ms` quiet, `1000 ms` max wait cap), skipping gitignored directories on Linux.

### 3. `review`: Threads, persistence, and agent bridge (`src/review/`)

Owns all review state independent of the terminal UI:

- `Thread`, `Comment`, `Author`, and `AnnotationTarget` model line-range and file-level discussions plus context-aware anchor re-matching.
- `ReviewStore` reads and writes versioned per-target `Review` JSON files (`threads` and `viewed` state) safely across concurrent processes (`lumiere diff`, `lumiere thread reply`, and `lumiere review clear`) using OS advisory file locks and atomic temp-file renames.
- `review::cli` implements `lumiere thread {list, show, reply}` and `lumiere review {list, clear}` directly on top of `ReviewStore` and `Workspace`.
- `review::agent` defines the `AgentHost` trait (`AgentTarget`, `AgentTargetKind`, `AgentStatus`, `AgentState`, `AgentError`, `attach_agent`/`detach_agent`/`detach_active`), `CompositeHost` routing across live multiplexers and `HeadlessHarness` / `HeadlessSession` slots (`headless.rs`), `AgentHostKind` resolution, `AgentLink`, non-blocking `AgentWorker`, `ForkLedger` (`headless-forks.json` + advisory locks), shared CLI/session/process helpers, adapters for all eight live multiplexer hosts (`rex`, `herdr`, `herdr_core`, `tmux`, `zellij`, `cmux`, `kitty`, `iterm2`), and headless session hosts (`pi_rpc`, `claude_stream`, `codex_app_server` + `codex_ws`, and shared ACP v1 host `acp` driving `opencode`, `vibe`, and opt-in `agy`).
- `review::workspace` discovers sibling repositories under a workspace directory without importing any UI types.

### 4. `search`: In-file and global fuzzy search (`src/search/`)

- `SearchState` performs case-insensitive, UTF-8-safe match scanning over visible diff rows (`LineSearchMatches`), with an ASCII fast path and full Unicode char-boundary mapping for expanding case folds.
- `GlobalSearchIndex` indexes every non-blank line across all diff files with `nucleo-matcher` independently of the UI. `ui::views::modal::GlobalSearchModalState` builds modal navigation and lazy syntax-highlighted previews on top of it.

### 5. `session`: Headless review session (`src/session/`)

Encapsulates per-repository (`RepoSession`) and multi-repository (`WorkspaceSession`) review state, including `ReviewSource` (local VCS query or GitHub PR), `StackedState`, a 4 MiB byte-bounded LRU `FileCache` (computed diffs, highlighters, and Tree-sitter ASTs), reload lifecycle, threads, viewed marks, and search state. `session` has zero dependency on terminal or TUI crates, allowing non-TUI frontends or tests to drive review sessions in-process.

### 6. `ui`: Model-Update-View Ratatui frontend (`src/ui/`)

Separates terminal lifecycle, application state, input transitions, and stateless rendering:

- **`ui/mod.rs`:** `TerminalGuard` (RAII `Drop` plus panic hook restoring raw mode, alternate screen, mouse capture, bracketed paste, OSC 7501 `id=lumiere` status, and kitty keyboard flags), `App` runtime container, non-blocking `AgentWorker` polling, and event-driven `dirty` redraws bracketed in DEC synchronized output.
- **`ui/state/`:** `AppState` wraps `RepoSession` with UI-only state (focused hunk/thread, active split/unified layout, sidebar cursor and width, collapsed directories, selection, and `LineSelectMode`) split across `mod`, `sidebar`, and `diff`.
- **`ui/input/`:** Pure keyboard, paste, and mouse handlers split across `mod`, `modals`, and `review`, returning `LoopAction` (`Continue`, `Quit`, `OpenExternalEditor`), decoupled from terminal I/O so full user flows can be tested headlessly.
- **`ui/views/`:** Stateless Ratatui rendering modules (`diff/{mod, split, unified}`, `diff_lines`, `overlays`, `sidebar`, `footer`, `header`, `viewport`, `modal/{mod, agent, compare, thread, threads_list, global_search}`) with zero render interior mutability, explicit inputs (`DiffRenderInput` + `OverlayCache` -> `FrameHitMap`), typed `Modal`/`ModalContent`, and shared UTF-8 text helpers in `ui/text.rs`.

## Design invariants

- **Enforced module DAG and crate containment (`tests/architecture.rs`):** Integration tests verify the top-level module DAG, intra-UI boundaries, crate containment (`ratatui`/`crossterm` only in `ui`, `git2`/`jj-lib` only in `vcs`), and visibility hygiene.
- **Zero `unsafe` code:** Enforced crate-wide via `[lints.rust] unsafe_code = "deny"`.
- **Zero `process::exit` in library code:** All failures bubble up as `LumiereError` to `src/main.rs`.
- **UTF-8 safety everywhere:** Every text truncation, path abbreviation, search scan, selection slice, and span split operates on char or grapheme boundaries, never raw byte slicing.
- **No external I/O on the render thread:** Host discovery, agent status refreshes (3 s for live multiplexers, 250 ms in-memory polling for headless sessions), and `A` picker scans run on the background `AgentWorker` thread over `mpsc` channels.
