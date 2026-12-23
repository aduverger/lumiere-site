# Diff Engine, Syntax & Rendering

This page explains how Lumiere turns raw file revisions into a syntax-highlighted, word-emphasized, thread-annotated side-by-side frame in milliseconds.

## 1. Loading diffs (`src/diff/mod.rs` and `src/diff/github.rs`)

`DiffRefs::from_options` resolves any `CommitReference` variant into one of four strategies:

- `WorkingTree` (`parent -> disk`)
- `Single(sha)` (`sha^ -> sha`)
- `Range { from, to }` (`from -> to`, with `A...B` resolved to `merge-base(A, B) -> B`)
- `RangeToWorkingTree { from }` (`from -> disk`, with `A...-` resolved to `merge-base(A, parent) -> disk`)

For GitHub PRs (`diff::github`), Lumiere fetches PR metadata (`baseRefOid`, `headRefOid`, branch refs, and owners) via parameterized GraphQL queries (`gh api graphql -f ... -F ...`) deserialized into typed `serde` structs, ensures both commits exist in the local Git object database via `ensure_pr_commits_local` (`git fetch --no-tags --refmap= --quiet` without writing persistent refs, skipping the network when already local), and then loads `base_oid...head_oid` through the unified local VCS pipeline (lazy per-file blob loading, background stats, `--stacked`, and the Compare modal). Viewed-file mutations sync back via GraphQL in batches of up to 50 aliases (`VIEWED_MUTATION_BATCH_SIZE = 50`).

## 2. Side-by-side pairing, unified projection, and word diff (`src/diff/algo.rs`, `src/diff/rows.rs`)

`compute_side_by_side` diffs `old_content` against `new_content` using `similar::TextDiff` with `indent_heuristic` enabled:

1. Consecutive `Delete` and `Insert` runs within a replace block are aligned using order-preserving similarity-based DP pairing (`find_best_line_pairs` with `MIN_PAIR_SIMILARITY = 0.40`, `MAX_PAIRING_OFFSET = 16`, up to `MAX_PAIRING_BLOCK = 128` lines), falling back to positional pairing (`push_positional_rows`) between matched pairs and for larger blocks. Lines over 8 KiB (`MAX_INLINE_DIFF_BYTES = 8_192`) short-circuit `line_similarity` so huge single lines stay fast. Unpaired leftovers become standalone `Delete` or `Insert` rows with diagonal stripe placeholders on the opposite side.
2. Each `Modified` pair runs `TextDiff::configure().diff_unicode_words` to emit `InlineSegment { text, emphasized }` slices for intra-line word highlighting, skipping word diffing when either line exceeds `MAX_INLINE_DIFF_BYTES` (`8_192` bytes) or when less than 20% of non-whitespace content is unchanged.
3. Tabs are expanded consistently according to `settings.tab_width` (default 4).
4. **Zero-copy unified projection (`src/diff/rows.rs`):** Rather than duplicating diff computation or cloning `DiffLine` rows for unified view, `ComputedDiff` lazily builds a `UnifiedDiff` table of compact tagged `u32` indices (`UnifiedRow`) projecting paired rows into unified order (`DiffRows<'a>`). Canonical `viewed_hunks` fingerprints and single-sided `AnnotationTarget` anchors stay identical when switching layouts with `=`.

### Hunks-only folding

When `settings.hunks_only` is enabled, `hide_unchanged_rows` scans paired rows and keeps:

- Every non-`Equal` row plus `HUNK_CONTEXT_ROWS` (`3`) lines above and below each change.
- Any row pinned by a review thread (`thread.target` covers that row's line number on the thread's panel).

Contiguous hidden runs of two or more rows collapse into a single `DiffLine::separator(hidden_lines)` row (`⋯ N unchanged lines`). A single hidden row is shown directly because a separator takes the same space.

## 3. Caching in `FileCache` and `ComputedDiff`

`RepoSession` caches per-file derived state (`ComputedDiff`, `(FileHighlighter, FileHighlighter)`, and Tree-sitter ASTs) in `session::FileCache`, a 4 MiB byte-bounded LRU cache (`DEFAULT_CACHE_BUDGET_BYTES = 4 * 1024 * 1024`). The active file is always kept resident even if it exceeds the budget and is evicted once another file becomes active.

```rust
pub struct ComputedDiff {
    pub settings: DiffSettings,
    pub rows: Vec<DiffLine>,
    pub hunks: Vec<usize>,
    pub stats: LineStats,
    pub max_old_width: usize,
    pub max_new_width: usize,
    pub pinned_ranges: Vec<(DiffSide, RangeInclusive<usize>)>,
    estimated_bytes: usize,
    unified: OnceLock<UnifiedDiff>,
}
```

- Recomputing runs only on cache miss (first visit or after eviction), reloading, toggling hunks-only/full-file view, or adding or removing a thread on the active file; recently visited files stay warm as you jump back and forth.
- Per-frame footer stats (`+added -removed`) and horizontal scroll bounds (`max_h_scroll`) are O(1) field reads rather than full-file scans.
- Switching between `hunks_only` and `full` anchors either the focused hunk (when visible) or the top visible line number so the viewport stays steady.

## 4. Lazy Tree-sitter highlighting and sticky scope context

### Syntax highlighting (`src/diff/highlight/`)

Lumiere bundles 18 languages across 20 Tree-sitter grammar configurations (Rust, TypeScript, TSX, JavaScript/JSX, Python, Go, C, C++, C#, Java, Zig, Ruby, Elixir, Bash, JSON, TOML, HTML, CSS, and Markdown + inline Markdown), matching both file extensions (including `.mts`/`.cts`, `.mjs`/`.cjs`, and `.zsh`) and exact filenames (`Cargo.lock`, `poetry.lock`, `uv.lock`, `Pipfile`, `Gemfile`, `Rakefile`, `Brewfile`, `.bashrc`, `.zshrc`, `.envrc`, `.eslintrc`, `.prettierrc`, `flake.lock`, and similar dotfiles) via `config_for_file`:

- **Lazy per-language initialization:** Each language's `HighlightConfiguration` compiles once on first use via `std::sync::OnceLock`, instead of compiling all grammars at startup.
- **Whole-file `FileHighlighter`:** Files up to 1 MB (`WHOLE_FILE_PARSE_LIMIT = 1024 * 1024`) are highlighted once into compact per-line byte-range spans (`ByteSpan` + `line_offsets: Vec<u32>`) borrowing directly from the source string (`HighlightedFile` / `LineTokens`), using a scope stack so nested captures (such as string interpolations, inline Markdown styles, and Tree-sitter fenced code block language injections) restore the enclosing scope on `HighlightEvent::HighlightEnd`. `ui::theme` resolves each `HighlightKind` to the active palette at render time.
- **Large-file fallback:** Files over 1 MB skip whole-file parsing and highlight only the visible rows on demand using a thread-local `tree_sitter_highlight::Highlighter` (`THREAD_HIGHLIGHTER`), avoiding per-line parser allocations.

### Sticky scope headers (`src/diff/context.rs`)

- Scope queries for 6 context-enabled languages (7 extension rules: Rust, TypeScript, TSX, JavaScript/JSX, Python, Go, and C#) compile lazily per language via `OnceLock`.
- Given the top visible line of each panel, `compute_context_lines` queries the cached Tree-sitter AST for enclosing scopes (`fn`, `impl`, `class`, `method`, and similar nodes) and slices each header line directly via O(line length) byte scanning (`line_at_byte`) without allocating a `Vec` of every line in the file.

## 5. Rendering pipeline (`src/ui/views/`)

`render_diff(frame, &DiffRenderInput, &mut OverlayCache)` returns a `FrameHitMap` with unified layout geometry for mouse hit-testing (`diff_content_top_y`, `visual_rows`, `annotation_rects`, `editor_rect`, `footer_hits`):

1. **Split and unified views (`src/ui/views/diff/{mod, split, unified}.rs`):** `DiffPaneGeometry` (`viewport.rs`) resolves `auto` layout at 160 diff-pane columns (`split` vs. `unified`) and clamps draggable sidebar widths. `render_footer` (`footer.rs`) and modal views (`modal/`) record clickable footer badge and tab hit targets, while the event loop ignores `MouseEventKind::Moved` so hover never triggers redraws.
2. **Single-pass line styling (`highlight_diff_line`):** Combines base syntax tokens, word-level diff emphasis (boosting luminance and saturation on low-contrast tokens), search match highlights, and blended mouse-selection tint in one UTF-8-safe pass.
3. **Cached inline overlays (`overlays.rs`):** File-level threads reserve placeholder rows at the top. Line-range threads inject synchronized placeholder gaps into both panels (or full-width slots in unified view) after `end_line`, draw bordered Markdown thread boxes (cached in `OverlayCache` across frames) or the inline `AnnotationEditor` over those slots, and extend the shared focus marker (`▎`).
4. **Synchronized, event-driven redraws:** The event loop tracks `app.dirty: bool`, only draws when state changes, and brackets every `terminal.draw` in DEC synchronized output (`BeginSynchronizedUpdate` / `EndSynchronizedUpdate`) to prevent mid-frame flicker. Bracketed paste is enabled and routed safely into active text inputs and modals.
