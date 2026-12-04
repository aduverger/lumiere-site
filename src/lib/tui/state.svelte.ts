import { SvelteSet } from "svelte/reactivity";
import {
	AGENT_PATCHED_COMMENT,
	type DiffRow,
	HUMAN_APPLY_COMMENT,
	INITIAL_TWIN_THREADS,
	SHIPPING_THREAD_ID,
	TWIN_FILES,
	type TwinFile,
	type TwinThread,
} from "./fixtures.ts";

export type TwinViewMode = "hunks" | "full";
export type AgentLoopPhase = "idle" | "awaiting" | "patched";

export type DiffFocusStop =
	| { readonly kind: "hunk"; readonly hunkIndex: number }
	| { readonly kind: "thread"; readonly threadId: string };

function initialViewedPaths(): string[] {
	return TWIN_FILES.filter((file) => file.initialViewed).map((file) => file.path);
}

function cloneInitialThreads(): TwinThread[] {
	return INITIAL_TWIN_THREADS.map((thread) => ({
		...thread,
		comments: [...thread.comments],
	}));
}

function rowsForFile(file: TwinFile, patched: boolean): readonly DiffRow[] {
	if (patched && file.patchedRows) {
		return file.patchedRows;
	}
	return file.rows;
}

function fileStats(file: TwinFile, patched: boolean): { added: number; removed: number } {
	if (patched && file.patchedAdded !== undefined && file.patchedRemoved !== undefined) {
		return { added: file.patchedAdded, removed: file.patchedRemoved };
	}
	return { added: file.added, removed: file.removed };
}

function buildNavStops(rows: readonly DiffRow[], threads: readonly TwinThread[]): DiffFocusStop[] {
	const stops: DiffFocusStop[] = [];
	const seenHunks: number[] = [];
	for (const row of rows) {
		if (row.kind !== "code") {
			continue;
		}
		if (row.hunkIndex !== undefined && !seenHunks.includes(row.hunkIndex)) {
			seenHunks.push(row.hunkIndex);
			stops.push({ kind: "hunk", hunkIndex: row.hunkIndex });
		}
		for (const thread of threads) {
			if (!thread.resolved && thread.afterRowId === row.id) {
				stops.push({ kind: "thread", threadId: thread.id });
			}
		}
	}
	return stops;
}

export class TwinController {
	readonly files: readonly TwinFile[] = TWIN_FILES;
	currentFileIndex = $state(0);
	showSidebar = $state(true);
	viewMode = $state<TwinViewMode>("hunks");
	viewedPaths = new SvelteSet<string>(initialViewedPaths());
	threads = $state<TwinThread[]>(cloneInitialThreads());
	focusIndex = $state<number>(3);
	openModalThreadId = $state<string | null>(null);
	agentPhase = $state<AgentLoopPhase>("idle");
	statusNotice = $state<string | null>(null);

	readonly isPatched = $derived(this.agentPhase === "patched");

	readonly currentFile = $derived(this.files[this.currentFileIndex] ?? this.files[0]);

	readonly currentFileThreads = $derived(
		this.threads.filter((thread) => thread.filename === this.currentFile?.path),
	);

	readonly allRowsForCurrentFile = $derived(
		this.currentFile ? rowsForFile(this.currentFile, this.isPatched) : [],
	);

	readonly visibleRows = $derived(
		this.allRowsForCurrentFile.filter((row) => {
			if (row.kind === "fold") {
				return this.viewMode === "hunks";
			}
			if (row.fullOnly) {
				return this.viewMode === "full";
			}
			return true;
		}),
	);

	readonly navStops = $derived(buildNavStops(this.allRowsForCurrentFile, this.currentFileThreads));

	readonly clampedFocusIndex = $derived(
		this.navStops.length === 0 ? -1 : Math.min(this.focusIndex, this.navStops.length - 1),
	);

	readonly focusedStop = $derived<DiffFocusStop | null>(
		this.clampedFocusIndex >= 0 ? (this.navStops[this.clampedFocusIndex] ?? null) : null,
	);

	readonly focusedHunkIndex = $derived(
		this.focusedStop?.kind === "hunk" ? this.focusedStop.hunkIndex : null,
	);

	readonly focusedThreadId = $derived(
		this.focusedStop?.kind === "thread" ? this.focusedStop.threadId : null,
	);

	readonly modalThread = $derived<TwinThread | null>(
		this.openModalThreadId
			? (this.threads.find((thread) => thread.id === this.openModalThreadId) ?? null)
			: null,
	);

	readonly currentFileStats = $derived(
		this.currentFile ? fileStats(this.currentFile, this.isPatched) : { added: 0, removed: 0 },
	);

	readonly totalAdded = $derived(
		this.files.reduce((sum, file) => sum + fileStats(file, this.isPatched).added, 0),
	);

	readonly totalRemoved = $derived(
		this.files.reduce((sum, file) => sum + fileStats(file, this.isPatched).removed, 0),
	);

	readonly agentStatusLabel = $derived(this.agentPhase === "awaiting" ? "pi working" : "pi idle");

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
			return `(${stops.length} stops)`;
		}
		if (threadCount === 0) {
			const noun = hunkCount === 1 ? "hunk" : "hunks";
			return `(${idx + 1}/${hunkCount} ${noun})`;
		}
		return `(${idx + 1}/${stops.length} · ${stop.kind})`;
	});

	isFileViewed(path: string): boolean {
		return this.viewedPaths.has(path);
	}

	selectFile(index: number): void {
		if (index < 0 || index >= this.files.length) {
			return;
		}
		this.currentFileIndex = index;
		this.openModalThreadId = null;
		this.focusIndex = 0;
		this.statusNotice = null;
	}

	toggleSidebar(): void {
		this.showSidebar = !this.showSidebar;
		this.statusNotice = null;
	}

	toggleViewMode(): void {
		this.viewMode = this.viewMode === "hunks" ? "full" : "hunks";
		this.statusNotice = this.viewMode === "hunks" ? "hunks only" : "full file";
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

	stepFocus(delta: 1 | -1): void {
		const count = this.navStops.length;
		if (count === 0) {
			return;
		}
		const current = Math.max(this.clampedFocusIndex, 0);
		this.focusIndex = (current + delta + count) % count;
		this.statusNotice = null;
	}

	focusThread(threadId: string): void {
		const idx = this.navStops.findIndex(
			(stop) => stop.kind === "thread" && stop.threadId === threadId,
		);
		if (idx >= 0) {
			this.focusIndex = idx;
		}
		this.statusNotice = null;
	}

	openThreadModal(threadId?: string): void {
		const targetId =
			threadId ??
			this.focusedThreadId ??
			this.currentFileThreads[0]?.id ??
			this.threads[0]?.id ??
			null;
		if (!targetId) {
			return;
		}
		const thread = this.threads.find((item) => item.id === targetId);
		if (!thread) {
			return;
		}
		const fileIdx = this.files.findIndex((file) => file.path === thread.filename);
		if (fileIdx >= 0 && fileIdx !== this.currentFileIndex) {
			this.currentFileIndex = fileIdx;
		}
		this.focusThread(targetId);
		this.openModalThreadId = targetId;
		this.statusNotice = null;
	}

	closeThreadModal(): void {
		this.openModalThreadId = null;
	}

	toggleResolveThread(threadId?: string): void {
		const targetId = threadId ?? this.openModalThreadId ?? this.focusedThreadId;
		if (!targetId) {
			return;
		}
		this.threads = this.threads.map((thread) =>
			thread.id === targetId ? { ...thread, resolved: !thread.resolved } : thread,
		);
		if (this.focusIndex >= this.navStops.length) {
			this.focusIndex = Math.max(0, this.navStops.length - 1);
		}
		this.statusNotice = null;
	}

	requestAgentPatch(): boolean {
		if (this.agentPhase !== "idle") {
			return false;
		}
		this.currentFileIndex = 0;
		this.agentPhase = "awaiting";
		this.threads = this.threads.map((thread) =>
			thread.id === SHIPPING_THREAD_ID
				? {
						...thread,
						resolved: false,
						awaitingAgent: true,
						comments: [...thread.comments, HUMAN_APPLY_COMMENT],
					}
				: thread,
		);
		this.focusThread(SHIPPING_THREAD_ID);
		this.statusNotice = "sent to pi";
		return true;
	}

	completeAgentPatch(): boolean {
		if (this.agentPhase !== "awaiting") {
			return false;
		}
		this.agentPhase = "patched";
		this.threads = this.threads.map((thread) =>
			thread.id === SHIPPING_THREAD_ID
				? {
						...thread,
						awaitingAgent: false,
						anchorLabel: "src/cart.ts:L57-59 [new]",
						comments: [...thread.comments, AGENT_PATCHED_COMMENT],
					}
				: thread,
		);
		this.focusThread(SHIPPING_THREAD_ID);
		this.statusNotice = "diff updated live";
		return true;
	}

	reset(): void {
		this.currentFileIndex = 0;
		this.showSidebar = true;
		this.viewMode = "hunks";
		this.viewedPaths.clear();
		for (const path of initialViewedPaths()) {
			this.viewedPaths.add(path);
		}
		this.threads = cloneInitialThreads();
		this.focusIndex = 3;
		this.openModalThreadId = null;
		this.agentPhase = "idle";
		this.statusNotice = null;
	}
}
