import { SvelteMap, SvelteSet } from "svelte/reactivity";
import {
	type CodeSpan,
	type DiffCodeRow,
	type DiffRow,
	INITIAL_TWIN_THREADS,
	SHIPPING_THREAD_ID,
	TWIN_FILES,
	type TwinComment,
	type TwinFile,
	type TwinThread,
} from "./fixtures.ts";

export type TwinViewMode = "hunks" | "full";
export type TwinPane = "files" | "diff";
export type DiffFullscreen = "none" | "old" | "new";
export type DiffLayout = "split" | "unified";
export type ThreadsTab = "open" | "unread" | "resolved";

const THREADS_TABS: readonly ThreadsTab[] = ["open", "unread", "resolved"];

export type DiffFocusStop =
	| { readonly kind: "hunk"; readonly hunkIndex: number }
	| { readonly kind: "thread"; readonly threadId: string };

export interface HunkInfo {
	readonly index: number;
	readonly rowIds: readonly string[];
	readonly firstRowId: string;
	readonly afterRowId: string;
	readonly anchorLabel: string;
	readonly previewLines: readonly (readonly CodeSpan[])[];
}

export type SidebarEntry =
	| {
			readonly kind: "dir";
			readonly dir: string;
			readonly collapsed: boolean;
			readonly allViewed: boolean;
	  }
	| {
			readonly kind: "file";
			readonly file: TwinFile;
			readonly fileIndex: number;
			readonly viewed: boolean;
	  };

export interface TwinComposer {
	readonly filename: string;
	readonly afterRowId: string;
	readonly anchorLabel: string;
	readonly previewLines: readonly (readonly CodeSpan[])[];
	readonly threadId: string | null;
	readonly location: "inline" | "modal";
}

function initialViewedPaths(): string[] {
	return TWIN_FILES.filter((file) => file.initialViewed).map((file) => file.path);
}

function cloneInitialThreads(): TwinThread[] {
	return INITIAL_TWIN_THREADS.map((thread) => ({
		...thread,
		comments: [...thread.comments],
	}));
}

function formatLineRange(nums: readonly number[]): string {
	const start = nums[0];
	const end = nums[nums.length - 1];
	return start === end ? `L${start}` : `L${start}-${end}`;
}

function formatLineAnchor(file: TwinFile, rows: readonly DiffCodeRow[]): string {
	const newNums = rows.map((row) => row.new?.number).filter((n): n is number => n !== undefined);
	if (newNums.length > 0) {
		return `${file.path}:${formatLineRange(newNums)} [new]`;
	}
	const oldNums = rows.map((row) => row.old?.number).filter((n): n is number => n !== undefined);
	if (oldNums.length > 0) {
		return `${file.path}:${formatLineRange(oldNums)} [old]`;
	}
	return file.path;
}

function computeHunks(file: TwinFile): readonly HunkInfo[] {
	const hunks: HunkInfo[] = [];
	let current: DiffCodeRow[] = [];

	const flush = () => {
		const first = current[0];
		const last = current[current.length - 1];
		if (!first || !last) {
			current = [];
			return;
		}
		const previewLines = current
			.map((row) => row.new?.spans ?? row.old?.spans ?? [])
			.filter((spans) => spans.length > 0)
			.slice(0, 6);
		hunks.push({
			index: hunks.length,
			rowIds: current.map((row) => row.id),
			firstRowId: first.id,
			afterRowId: last.id,
			anchorLabel: formatLineAnchor(file, current),
			previewLines,
		});
		current = [];
	};

	for (const row of file.rows) {
		if (row.kind === "code" && row.change !== "equal") {
			current.push(row);
		} else {
			flush();
		}
	}
	flush();
	return hunks;
}

function buildHunkRowMap(hunks: readonly HunkInfo[]): ReadonlyMap<string, number> {
	const map = new SvelteMap<string, number>();
	for (const hunk of hunks) {
		for (const rowId of hunk.rowIds) {
			map.set(rowId, hunk.index);
		}
	}
	return map;
}

function buildLinkedThreads(
	file: TwinFile,
	hunks: readonly HunkInfo[],
	threads: readonly TwinThread[],
): ReadonlyMap<number, TwinThread> {
	const linked = new SvelteMap<number, TwinThread>();
	if (file.isNewFile) {
		return linked;
	}
	const openThreads = threads.filter((thread) => !thread.resolved);
	for (const hunk of hunks) {
		const rowIdSet = new SvelteSet(hunk.rowIds);
		const matching = openThreads.filter((thread) => rowIdSet.has(thread.afterRowId));
		if (matching.length === 1 && matching[0]) {
			linked.set(hunk.index, matching[0]);
		}
	}
	return linked;
}

function buildNavStops(
	file: TwinFile,
	hunks: readonly HunkInfo[],
	threads: readonly TwinThread[],
	linkedByHunk: ReadonlyMap<number, TwinThread>,
): readonly DiffFocusStop[] {
	const stops: DiffFocusStop[] = [];
	const linkedIds = new SvelteSet(Array.from(linkedByHunk.values(), (thread) => thread.id));
	const rowOrder = new SvelteMap<string, number>();
	file.rows.forEach((row, index) => {
		rowOrder.set(row.id, index);
	});

	const ordered: { order: number; sub: number; stop: DiffFocusStop }[] = [];
	const openThreads = threads.filter((thread) => !thread.resolved);
	const suppressSingleHunk = Boolean(file.isNewFile) && openThreads.length > 0;

	if (!suppressSingleHunk) {
		for (const hunk of hunks) {
			ordered.push({
				order: rowOrder.get(hunk.firstRowId) ?? 0,
				sub: 0,
				stop: { kind: "hunk", hunkIndex: hunk.index },
			});
		}
	}

	for (const thread of openThreads) {
		if (linkedIds.has(thread.id)) {
			continue;
		}
		ordered.push({
			order: rowOrder.get(thread.afterRowId) ?? 0,
			sub: 1,
			stop: { kind: "thread", threadId: thread.id },
		});
	}

	ordered.sort((a, b) => a.order - b.order || a.sub - b.sub);
	for (const entry of ordered) {
		stops.push(entry.stop);
	}
	return stops;
}

export function extractCommentPreview(comment: TwinComment | undefined): string {
	if (!comment) {
		return "";
	}
	const firstBlock = comment.blocks[0];
	if (!firstBlock) {
		return "";
	}
	if (firstBlock.kind === "paragraph") {
		return firstBlock.segments.map((seg) => seg.value).join("");
	}
	if (firstBlock.kind === "bullets") {
		return (firstBlock.items[0] ?? []).map((seg) => seg.value).join("");
	}
	return firstBlock.lines[0]?.map((span) => span.text).join("") ?? "";
}

function currentTimestamp(): string {
	const now = new Date();
	const hh = String(now.getHours()).padStart(2, "0");
	const mm = String(now.getMinutes()).padStart(2, "0");
	return `${hh}:${mm}`;
}

export class TwinController {
	readonly files: readonly TwinFile[] = TWIN_FILES;
	currentFileIndex = $state(0);
	activePane = $state<TwinPane>("diff");
	showSidebar = $state(true);
	viewMode = $state<TwinViewMode>("hunks");
	diffFullscreen = $state<DiffFullscreen>("none");
	diffLayout = $state<DiffLayout>("split");
	viewedPaths = new SvelteSet<string>(initialViewedPaths());
	collapsedDirs = new SvelteSet<string>();
	sidebarSelectedIndex = $state(1);
	threads = $state<TwinThread[]>(cloneInitialThreads());
	focusIndex = $state<number>(3);
	openModalThreadId = $state<string | null>(null);
	threadsModalOpen = $state(false);
	threadsTab = $state<ThreadsTab>("open");
	unreadThreadIds = new SvelteSet<string>([SHIPPING_THREAD_ID]);
	threadsModalSelectedIndex = $state(0);
	returnToThreadsList = $state(false);
	composer = $state<TwinComposer | null>(null);
	statusNotice = $state<string | null>(null);

	private nextCommentSeq = 1;
	private nextThreadSeq = 1;

	readonly currentFile = $derived(this.files[this.currentFileIndex] ?? this.files[0]);

	readonly currentFileThreads = $derived(
		this.threads.filter((thread) => thread.filename === this.currentFile?.path),
	);

	readonly currentFileHunks = $derived<readonly HunkInfo[]>(
		this.currentFile ? computeHunks(this.currentFile) : [],
	);

	readonly rowHunkIndexById = $derived<ReadonlyMap<string, number>>(
		buildHunkRowMap(this.currentFileHunks),
	);

	readonly linkedThreadByHunk = $derived<ReadonlyMap<number, TwinThread>>(
		this.currentFile
			? buildLinkedThreads(this.currentFile, this.currentFileHunks, this.currentFileThreads)
			: new SvelteMap(),
	);

	readonly visibleRows = $derived<readonly DiffRow[]>(
		(this.currentFile?.rows ?? []).filter((row) => {
			if (row.kind === "fold") {
				return this.viewMode === "hunks";
			}
			if (row.fullOnly) {
				return this.viewMode === "full";
			}
			return true;
		}),
	);

	readonly navStops = $derived<readonly DiffFocusStop[]>(
		this.currentFile
			? buildNavStops(
					this.currentFile,
					this.currentFileHunks,
					this.currentFileThreads,
					this.linkedThreadByHunk,
				)
			: [],
	);

	readonly clampedFocusIndex = $derived(
		this.navStops.length === 0 ? -1 : Math.min(this.focusIndex, this.navStops.length - 1),
	);

	readonly focusedStop = $derived<DiffFocusStop | null>(
		this.clampedFocusIndex >= 0 ? (this.navStops[this.clampedFocusIndex] ?? null) : null,
	);

	readonly focusedHunkIndex = $derived<number | null>(
		this.focusedStop?.kind === "hunk" ? this.focusedStop.hunkIndex : null,
	);

	readonly focusedHunk = $derived<HunkInfo | null>(
		this.focusedHunkIndex !== null ? (this.currentFileHunks[this.focusedHunkIndex] ?? null) : null,
	);

	readonly highlightedThreadId = $derived.by<string | null>(() => {
		if (this.focusedStop?.kind === "thread") {
			return this.focusedStop.threadId;
		}
		if (this.focusedHunkIndex !== null) {
			return this.linkedThreadByHunk.get(this.focusedHunkIndex)?.id ?? null;
		}
		return null;
	});

	readonly annotatedRowIds = $derived.by<ReadonlySet<string>>(() => {
		const set = new SvelteSet<string>();
		const markRowOrHunk = (rowId: string): void => {
			const hunkIdx = this.rowHunkIndexById.get(rowId);
			if (hunkIdx !== undefined) {
				for (const id of this.currentFileHunks[hunkIdx]?.rowIds ?? []) {
					set.add(id);
				}
			} else {
				set.add(rowId);
			}
		};

		for (const thread of this.currentFileThreads) {
			if (!thread.resolved) {
				markRowOrHunk(thread.afterRowId);
			}
		}
		if (
			this.composer &&
			this.composer.location === "inline" &&
			this.composer.filename === this.currentFile?.path
		) {
			markRowOrHunk(this.composer.afterRowId);
		}
		return set;
	});

	readonly sidebarEntries = $derived.by<readonly SidebarEntry[]>(() => {
		const groups: { dir: string; files: { file: TwinFile; index: number }[] }[] = [];
		this.files.forEach((file, index) => {
			const existing = groups.find((group) => group.dir === file.dir);
			if (existing) {
				existing.files.push({ file, index });
			} else {
				groups.push({ dir: file.dir, files: [{ file, index }] });
			}
		});
		const entries: SidebarEntry[] = [];
		for (const group of groups) {
			const collapsed = this.collapsedDirs.has(group.dir);
			const allViewed =
				group.files.length > 0 && group.files.every((item) => this.viewedPaths.has(item.file.path));
			entries.push({ kind: "dir", dir: group.dir, collapsed, allViewed });
			if (!collapsed) {
				for (const item of group.files) {
					entries.push({
						kind: "file",
						file: item.file,
						fileIndex: item.index,
						viewed: this.viewedPaths.has(item.file.path),
					});
				}
			}
		}
		return entries;
	});

	readonly clampedSidebarSelectedIndex = $derived(
		this.sidebarEntries.length === 0
			? 0
			: Math.min(this.sidebarSelectedIndex, this.sidebarEntries.length - 1),
	);

	readonly modalThread = $derived<TwinThread | null>(
		this.openModalThreadId
			? (this.threads.find((thread) => thread.id === this.openModalThreadId) ?? null)
			: null,
	);

	readonly openThreads = $derived<readonly TwinThread[]>(
		this.threads.filter((thread) => !thread.resolved),
	);

	readonly unreadThreads = $derived<readonly TwinThread[]>(
		this.threads.filter((thread) => !thread.resolved && this.unreadThreadIds.has(thread.id)),
	);

	readonly resolvedThreads = $derived<readonly TwinThread[]>(
		this.threads.filter((thread) => thread.resolved),
	);

	readonly listedThreads = $derived.by<readonly TwinThread[]>(() => {
		switch (this.threadsTab) {
			case "open":
				return this.openThreads;
			case "unread":
				return this.unreadThreads;
			case "resolved":
				return this.resolvedThreads;
		}
	});

	readonly unreadCount = $derived(this.unreadThreads.length);

	readonly clampedThreadsModalSelectedIndex = $derived(
		this.listedThreads.length === 0
			? 0
			: Math.min(this.threadsModalSelectedIndex, this.listedThreads.length - 1),
	);

	readonly totalAdded = $derived(this.files.reduce((sum, file) => sum + file.added, 0));

	readonly totalRemoved = $derived(this.files.reduce((sum, file) => sum + file.removed, 0));

	readonly footerFocusLabel = $derived.by(() => {
		const stops = this.navStops;
		const hunkCount = stops.filter((stop) => stop.kind === "hunk").length;
		const threadCount = stops.length - hunkCount;
		if (stops.length === 0) {
			return "(0 hunks)";
		}
		const idx = this.clampedFocusIndex;
		const stop = stops[idx];
		if (!stop) {
			return `(${hunkCount} ${hunkCount === 1 ? "hunk" : "hunks"})`;
		}
		if (threadCount === 0) {
			const noun = hunkCount === 1 ? "hunk" : "hunks";
			return `(${idx + 1}/${hunkCount} ${noun})`;
		}
		if (hunkCount === 0) {
			const noun = threadCount === 1 ? "thread" : "threads";
			return `(${idx + 1}/${threadCount} ${noun})`;
		}
		return `(${idx + 1}/${stops.length} · ${stop.kind})`;
	});

	isFileViewed(path: string): boolean {
		return this.viewedPaths.has(path);
	}

	focusPane(pane: TwinPane): void {
		if (pane === "files") {
			this.showSidebar = true;
			this.activePane = "files";
			this.syncSidebarCursorToCurrentFile();
		} else {
			this.activePane = "diff";
		}
		this.statusNotice = null;
	}

	private syncSidebarCursorToCurrentFile(): void {
		const idx = this.sidebarEntries.findIndex(
			(entry) => entry.kind === "file" && entry.fileIndex === this.currentFileIndex,
		);
		if (idx >= 0) {
			this.sidebarSelectedIndex = idx;
		}
	}

	moveSidebarCursor(delta: 1 | -1): void {
		const len = this.sidebarEntries.length;
		if (len === 0) {
			return;
		}
		const next = Math.max(0, Math.min(len - 1, this.clampedSidebarSelectedIndex + delta));
		this.sidebarSelectedIndex = next;
		this.statusNotice = null;
	}

	activateSidebarSelection(): void {
		const entry = this.sidebarEntries[this.clampedSidebarSelectedIndex];
		if (!entry) {
			return;
		}
		if (entry.kind === "dir") {
			this.toggleDirectory(entry.dir);
		} else {
			this.selectFile(entry.fileIndex);
			this.activePane = "diff";
		}
	}

	toggleDirectory(dir: string): void {
		if (this.collapsedDirs.has(dir)) {
			this.collapsedDirs.delete(dir);
		} else {
			this.collapsedDirs.add(dir);
		}
		const idx = this.sidebarEntries.findIndex((entry) => entry.kind === "dir" && entry.dir === dir);
		if (idx >= 0) {
			this.sidebarSelectedIndex = idx;
		}
		this.statusNotice = null;
	}

	toggleSidebarSelectionViewed(): void {
		const entry = this.sidebarEntries[this.clampedSidebarSelectedIndex];
		if (!entry) {
			return;
		}
		if (entry.kind === "dir") {
			const dirFiles = this.files.filter((file) => file.dir === entry.dir);
			const markViewed = !dirFiles.every((file) => this.viewedPaths.has(file.path));
			for (const file of dirFiles) {
				if (markViewed) {
					this.viewedPaths.add(file.path);
				} else {
					this.viewedPaths.delete(file.path);
				}
			}
		} else {
			this.toggleViewed(entry.file.path);
		}
		this.statusNotice = null;
	}

	selectFile(index: number): void {
		if (index < 0 || index >= this.files.length) {
			return;
		}
		const file = this.files[index];
		if (file && this.collapsedDirs.has(file.dir)) {
			this.collapsedDirs.delete(file.dir);
		}
		this.currentFileIndex = index;
		this.openModalThreadId = null;
		this.composer = null;
		this.focusIndex = 0;
		this.statusNotice = null;
		this.syncSidebarCursorToCurrentFile();
	}

	stepFile(delta: 1 | -1): void {
		const count = this.files.length;
		if (count === 0) {
			return;
		}
		const nextIndex = (this.currentFileIndex + delta + count) % count;
		this.selectFile(nextIndex);
	}

	toggleSidebar(): void {
		this.showSidebar = !this.showSidebar;
		if (!this.showSidebar) {
			this.activePane = "diff";
		}
		this.statusNotice = null;
	}

	toggleViewMode(): void {
		this.viewMode = this.viewMode === "hunks" ? "full" : "hunks";
		this.statusNotice = this.viewMode === "hunks" ? "hunks only" : "full file";
	}

	toggleFullscreenOld(): void {
		if (this.currentFile?.isNewFile) {
			return;
		}
		this.diffFullscreen = this.diffFullscreen === "old" ? "none" : "old";
		if (this.diffFullscreen === "old" && this.composer?.location === "inline") {
			this.composer = null;
		}
		this.statusNotice =
			this.diffFullscreen === "old"
				? "old only"
				: this.diffLayout === "unified"
					? "unified view"
					: "split view";
	}

	toggleFullscreenNew(): void {
		if (this.currentFile?.isNewFile) {
			return;
		}
		this.diffFullscreen = this.diffFullscreen === "new" ? "none" : "new";
		this.statusNotice =
			this.diffFullscreen === "new"
				? "new only"
				: this.diffLayout === "unified"
					? "unified view"
					: "split view";
	}

	toggleLayout(): void {
		if (this.currentFile?.isNewFile) {
			return;
		}
		if (this.diffFullscreen !== "none") {
			this.diffFullscreen = "none";
		} else {
			this.diffLayout = this.diffLayout === "split" ? "unified" : "split";
		}
		this.statusNotice = this.diffLayout === "unified" ? "unified view" : "split view";
	}

	resetViewModeToHunks(): void {
		if (this.viewMode !== "hunks") {
			this.viewMode = "hunks";
			this.statusNotice = null;
		}
		if (this.diffFullscreen !== "none") {
			this.diffFullscreen = "none";
			this.statusNotice = null;
		}
		if (this.diffLayout !== "split") {
			this.diffLayout = "split";
			this.statusNotice = null;
		}
	}

	toggleViewed(path?: string): void {
		const target = path ?? this.currentFile?.path;
		if (!target) {
			return;
		}
		if (this.viewedPaths.has(target)) {
			this.viewedPaths.delete(target);
		} else {
			this.viewedPaths.add(target);
		}
		this.statusNotice = null;
	}

	markCurrentFileViewedAndAdvance(): void {
		const current = this.currentFile;
		if (!current) {
			return;
		}
		this.viewedPaths.add(current.path);
		for (let offset = 1; offset < this.files.length; offset++) {
			const candidateIdx = (this.currentFileIndex + offset) % this.files.length;
			const candidate = this.files[candidateIdx];
			if (candidate && !this.viewedPaths.has(candidate.path)) {
				this.selectFile(candidateIdx);
				return;
			}
		}
		this.statusNotice = "all files viewed";
	}

	stepFocus(delta: 1 | -1): void {
		const count = this.navStops.length;
		if (count === 0) {
			return;
		}
		const current = Math.max(this.clampedFocusIndex, 0);
		this.focusIndex = (current + delta + count) % count;
		this.activePane = "diff";
		this.statusNotice = null;
	}

	focusThread(threadId: string): void {
		const thread = this.threads.find((item) => item.id === threadId);
		if (!thread || thread.filename !== this.currentFile?.path) {
			return;
		}
		const focusHunkStop = (hunkIdx: number): boolean => {
			const stopIdx = this.navStops.findIndex(
				(stop) => stop.kind === "hunk" && stop.hunkIndex === hunkIdx,
			);
			if (stopIdx >= 0) {
				this.focusIndex = stopIdx;
				return true;
			}
			return false;
		};

		for (const [hunkIdx, linked] of this.linkedThreadByHunk) {
			if (linked.id === threadId && focusHunkStop(hunkIdx)) {
				return;
			}
		}
		const directIdx = this.navStops.findIndex(
			(stop) => stop.kind === "thread" && stop.threadId === threadId,
		);
		if (directIdx >= 0) {
			this.focusIndex = directIdx;
			return;
		}
		const hunkIdx = this.rowHunkIndexById.get(thread.afterRowId);
		if (hunkIdx !== undefined) {
			focusHunkStop(hunkIdx);
		}
	}

	openInlineComposer(): void {
		const file = this.currentFile;
		if (!file) {
			return;
		}
		this.threadsModalOpen = false;
		this.openModalThreadId = null;
		this.returnToThreadsList = false;
		if (this.diffFullscreen === "old") {
			this.diffFullscreen = "none";
		}
		this.activePane = "diff";
		const existingThreadId = this.highlightedThreadId;
		if (existingThreadId) {
			const thread = this.threads.find((item) => item.id === existingThreadId);
			if (thread) {
				this.composer = {
					filename: thread.filename,
					afterRowId: thread.afterRowId,
					anchorLabel: thread.anchorLabel,
					previewLines: thread.anchorPreview,
					threadId: thread.id,
					location: "inline",
				};
				this.statusNotice = null;
				return;
			}
		}
		const targetHunk = this.focusedHunk ?? this.currentFileHunks[0];
		if (!targetHunk) {
			return;
		}
		const overlapping = this.currentFileThreads.find(
			(thread) => !thread.resolved && targetHunk.rowIds.includes(thread.afterRowId),
		);
		this.composer = {
			filename: file.path,
			afterRowId: overlapping?.afterRowId ?? targetHunk.afterRowId,
			anchorLabel: overlapping?.anchorLabel ?? targetHunk.anchorLabel,
			previewLines: overlapping?.anchorPreview ?? targetHunk.previewLines,
			threadId: overlapping?.id ?? null,
			location: "inline",
		};
		this.statusNotice = null;
	}

	openModalReplyComposer(): void {
		const thread = this.modalThread;
		if (!thread) {
			return;
		}
		this.composer = {
			filename: thread.filename,
			afterRowId: thread.afterRowId,
			anchorLabel: thread.anchorLabel,
			previewLines: thread.anchorPreview,
			threadId: thread.id,
			location: "modal",
		};
	}

	cancelComposer(): void {
		this.composer = null;
	}

	submitComment(rawBody: string): boolean {
		const active = this.composer;
		if (!active) {
			return false;
		}
		const body = rawBody.trim();
		this.composer = null;
		if (!body) {
			return false;
		}
		const comment: TwinComment = {
			id: `user-c-${this.nextCommentSeq++}`,
			author: "you",
			role: "human",
			timestamp: currentTimestamp(),
			blocks: [{ kind: "paragraph", segments: [{ kind: "text", value: body }] }],
		};

		if (active.threadId) {
			this.threads = this.threads.map((thread) =>
				thread.id === active.threadId
					? { ...thread, resolved: false, comments: [...thread.comments, comment] }
					: thread,
			);
			this.unreadThreadIds.delete(active.threadId);
			this.focusThread(active.threadId);
		} else {
			const newId = `user-thread-${this.nextThreadSeq++}`;
			const created: TwinThread = {
				id: newId,
				filename: active.filename,
				anchorLabel: active.anchorLabel,
				afterRowId: active.afterRowId,
				anchorPreview: active.previewLines,
				resolved: false,
				comments: [comment],
			};
			this.threads = [...this.threads, created];
			this.focusThread(newId);
		}
		this.statusNotice = "comment saved";
		return true;
	}

	openThreadModal(threadId?: string, returnToList = false): void {
		const targetId = threadId ?? this.highlightedThreadId ?? null;
		if (!targetId) {
			return;
		}
		const thread = this.threads.find((item) => item.id === targetId);
		if (!thread) {
			return;
		}
		const fileIdx = this.files.findIndex((file) => file.path === thread.filename);
		if (fileIdx >= 0 && fileIdx !== this.currentFileIndex) {
			this.selectFile(fileIdx);
		}
		this.focusThread(targetId);
		this.unreadThreadIds.delete(targetId);
		this.composer = null;
		this.threadsModalOpen = false;
		this.returnToThreadsList = returnToList;
		this.openModalThreadId = targetId;
		this.statusNotice = null;
	}

	stepModalThread(delta: 1 | -1): void {
		const currentId = this.openModalThreadId;
		if (!currentId || this.threads.length < 2) {
			return;
		}
		const idx = this.threads.findIndex((thread) => thread.id === currentId);
		if (idx < 0) {
			return;
		}
		const next = this.threads[(idx + delta + this.threads.length) % this.threads.length];
		if (next) {
			this.openThreadModal(next.id, this.returnToThreadsList);
		}
	}

	closeThreadModal(): void {
		const shouldReturn = this.returnToThreadsList;
		this.openModalThreadId = null;
		this.returnToThreadsList = false;
		if (this.composer?.location === "modal") {
			this.composer = null;
		}
		if (shouldReturn && this.threads.length > 0) {
			this.threadsModalOpen = true;
		}
	}

	openThreadsModal(initialTab: ThreadsTab = "open"): void {
		if (this.threads.length === 0) {
			this.statusNotice = "no threads";
			return;
		}
		this.composer = null;
		this.openModalThreadId = null;
		this.returnToThreadsList = false;
		this.threadsTab = initialTab;
		this.threadsModalSelectedIndex = 0;
		this.threadsModalOpen = true;
		this.threadsModalSelectedIndex = Math.min(
			this.threadsModalSelectedIndex,
			Math.max(0, this.listedThreads.length - 1),
		);
		this.statusNotice = null;
	}

	closeThreadsModal(): void {
		this.threadsModalOpen = false;
	}

	moveThreadsModalSelection(delta: 1 | -1): void {
		const len = this.listedThreads.length;
		if (len === 0) {
			return;
		}
		this.threadsModalSelectedIndex = Math.max(
			0,
			Math.min(len - 1, this.clampedThreadsModalSelectedIndex + delta),
		);
	}

	setThreadsTab(tab: ThreadsTab): void {
		this.threadsTab = tab;
		this.threadsModalSelectedIndex = 0;
	}

	cycleThreadsTab(delta: 1 | -1): void {
		const idx = THREADS_TABS.indexOf(this.threadsTab);
		const next = THREADS_TABS[(idx + delta + THREADS_TABS.length) % THREADS_TABS.length] ?? "open";
		this.setThreadsTab(next);
	}

	isThreadUnread(threadId: string): boolean {
		return this.unreadThreadIds.has(threadId);
	}

	toggleThreadUnread(threadId?: string): void {
		const targetId = threadId ?? this.selectedListThreadId();
		if (!targetId) {
			return;
		}
		const thread = this.threads.find((item) => item.id === targetId);
		if (!thread || thread.resolved) {
			return;
		}
		if (this.unreadThreadIds.has(targetId)) {
			this.unreadThreadIds.delete(targetId);
		} else {
			this.unreadThreadIds.add(targetId);
		}
		if (this.threadsModalSelectedIndex >= this.listedThreads.length) {
			this.threadsModalSelectedIndex = Math.max(0, this.listedThreads.length - 1);
		}
	}

	openSelectedThreadFromList(): void {
		const selected = this.listedThreads[this.clampedThreadsModalSelectedIndex];
		if (!selected) {
			return;
		}
		this.openThreadModal(selected.id, true);
	}

	jumpToThread(threadId?: string): void {
		const targetId =
			threadId ??
			this.openModalThreadId ??
			this.listedThreads[this.clampedThreadsModalSelectedIndex]?.id ??
			null;
		if (!targetId) {
			return;
		}
		const thread = this.threads.find((item) => item.id === targetId);
		if (!thread) {
			return;
		}
		this.threadsModalOpen = false;
		this.openModalThreadId = null;
		this.returnToThreadsList = false;
		this.composer = null;
		const fileIdx = this.files.findIndex((file) => file.path === thread.filename);
		if (fileIdx >= 0 && fileIdx !== this.currentFileIndex) {
			this.selectFile(fileIdx);
		}
		this.focusThread(targetId);
		this.activePane = "diff";
		this.statusNotice = null;
	}

	private selectedListThreadId(): string | null {
		if (!this.threadsModalOpen) {
			return null;
		}
		return this.listedThreads[this.clampedThreadsModalSelectedIndex]?.id ?? null;
	}

	toggleResolveThread(threadId?: string): void {
		let targetId: string | null;
		if (threadId !== undefined) {
			targetId = threadId;
		} else if (this.openModalThreadId) {
			targetId = this.openModalThreadId;
		} else if (this.threadsModalOpen) {
			targetId = this.selectedListThreadId();
			if (!targetId) {
				return;
			}
		} else {
			targetId = this.highlightedThreadId;
		}
		if (!targetId) {
			this.statusNotice = "no thread here";
			return;
		}
		this.threads = this.threads.map((thread) => {
			if (thread.id !== targetId) {
				return thread;
			}
			const nextResolved = !thread.resolved;
			if (nextResolved) {
				this.unreadThreadIds.delete(targetId);
			}
			return { ...thread, resolved: nextResolved };
		});
		if (this.focusIndex >= this.navStops.length) {
			this.focusIndex = Math.max(0, this.navStops.length - 1);
		}
		if (this.threadsModalSelectedIndex >= this.listedThreads.length) {
			this.threadsModalSelectedIndex = Math.max(0, this.listedThreads.length - 1);
		}
		this.statusNotice = null;
	}

	deleteThread(threadId?: string): void {
		const targetId = threadId ?? this.selectedListThreadId();
		if (!targetId) {
			return;
		}
		this.threads = this.threads.filter((thread) => thread.id !== targetId);
		this.unreadThreadIds.delete(targetId);
		if (this.openModalThreadId === targetId) {
			this.openModalThreadId = null;
		}
		if (this.threads.length === 0) {
			this.threadsModalOpen = false;
		}
		if (this.threadsModalSelectedIndex >= this.listedThreads.length) {
			this.threadsModalSelectedIndex = Math.max(0, this.listedThreads.length - 1);
		}
		if (this.focusIndex >= this.navStops.length) {
			this.focusIndex = Math.max(0, this.navStops.length - 1);
		}
		this.statusNotice = null;
	}
}
