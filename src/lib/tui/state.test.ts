import { describe, expect, it } from "vitest";
import { COUPON_THREAD_ID, SHIPPING_THREAD_ID, TWIN_FILES, type TwinFile } from "./fixtures.ts";
import { TwinController } from "./state.svelte.ts";

function assertContiguousFileLines(file: TwinFile): void {
	let expectedOld = 1;
	let expectedNew = 1;
	let prevVisibleOld: number | null = null;
	let prevVisibleNew: number | null = null;
	let sawFoldSinceVisible = true;

	for (const row of file.rows) {
		if (row.kind === "fold") {
			sawFoldSinceVisible = true;
			continue;
		}
		if (row.old) {
			expect(row.old.number, `${file.path} old line (${row.id})`).toBe(expectedOld++);
		}
		if (row.new) {
			expect(row.new.number, `${file.path} new line (${row.id})`).toBe(expectedNew++);
		}
		if (row.fullOnly) {
			continue;
		}
		if (!sawFoldSinceVisible && row.old && prevVisibleOld !== null) {
			expect(row.old.number, `${file.path} visible old gap (${row.id})`).toBe(prevVisibleOld + 1);
		}
		if (!sawFoldSinceVisible && row.new && prevVisibleNew !== null) {
			expect(row.new.number, `${file.path} visible new gap (${row.id})`).toBe(prevVisibleNew + 1);
		}
		prevVisibleOld = row.old?.number ?? prevVisibleOld;
		prevVisibleNew = row.new?.number ?? prevVisibleNew;
		sawFoldSinceVisible = false;
	}
	expect(expectedNew).toBeGreaterThan(1);
	if (!file.isNewFile) {
		expect(expectedOld).toBeGreaterThan(1);
	}
}

describe("TwinController state machine", () => {
	it("derives distinct hunks for separated changes and links single open thread to its hunk", () => {
		const twin = new TwinController();

		expect(twin.currentFile?.path).toBe("src/cart.ts");
		expect(twin.activePane).toBe("diff");
		expect(twin.showSidebar).toBe(true);
		expect(twin.viewMode).toBe("hunks");
		expect(twin.currentFileHunks).toHaveLength(4);

		// Line 12 (cart-12) and lines 16-18 (cart-16..18) are distinct hunks.
		expect(twin.currentFileHunks[1]?.rowIds).toEqual(["cart-12"]);
		expect(twin.currentFileHunks[2]?.rowIds).toEqual(["cart-16", "cart-17", "cart-18"]);

		// Starts focused on hunk 3 (shipping), linked to the pre-seeded shipping thread.
		expect(twin.navStops).toHaveLength(4);
		expect(twin.focusedHunkIndex).toBe(3);
		expect(twin.highlightedThreadId).toBe(SHIPPING_THREAD_ID);
		expect(twin.footerFocusLabel).toBe("(4/4 hunks)");
	});

	it("ensures every fixture file starts at line 1 with contiguous line numbers and explicit folds", () => {
		for (const file of TWIN_FILES) {
			assertContiguousFileLines(file);
		}
	});

	it("toggles old-only (0), new-only (-), and split/unified (=) diff views", () => {
		const twin = new TwinController();
		expect(twin.diffFullscreen).toBe("none");
		expect(twin.diffLayout).toBe("split");

		twin.toggleFullscreenOld();
		expect(twin.diffFullscreen).toBe("old");
		expect(twin.statusNotice).toBe("old only");
		twin.toggleFullscreenOld();
		expect(twin.diffFullscreen).toBe("none");
		expect(twin.statusNotice).toBe("split view");

		twin.toggleFullscreenNew();
		expect(twin.diffFullscreen).toBe("new");
		twin.toggleLayout();
		expect(twin.diffFullscreen).toBe("none");
		expect(twin.diffLayout).toBe("split");
		expect(twin.statusNotice).toBe("split view");

		// Pressing = with no fullscreen active toggles between split and unified.
		twin.toggleLayout();
		expect(twin.diffLayout).toBe("unified");
		expect(twin.statusNotice).toBe("unified view");

		// Exiting fullscreen returns to the active unified layout before toggling back to split.
		twin.toggleFullscreenOld();
		expect(twin.diffFullscreen).toBe("old");
		twin.toggleLayout();
		expect(twin.diffFullscreen).toBe("none");
		expect(twin.diffLayout).toBe("unified");
		expect(twin.statusNotice).toBe("unified view");

		twin.toggleLayout();
		expect(twin.diffLayout).toBe("split");
		expect(twin.statusNotice).toBe("split view");

		// New files ignore old/new fullscreen and layout toggles.
		twin.selectFile(1);
		twin.toggleFullscreenOld();
		expect(twin.diffFullscreen).toBe("none");
		twin.toggleLayout();
		expect(twin.diffLayout).toBe("split");
	});

	it("steps across hunks with [ / ] and toggles hunks-only vs full-file rows", () => {
		const twin = new TwinController();

		twin.stepFocus(1);
		expect(twin.focusedHunkIndex).toBe(0);
		expect(twin.highlightedThreadId).toBeNull();
		expect(twin.footerFocusLabel).toBe("(1/4 hunks)");

		twin.stepFocus(1);
		expect(twin.focusedHunkIndex).toBe(1);
		expect(twin.footerFocusLabel).toBe("(2/4 hunks)");

		twin.stepFocus(-1);
		expect(twin.focusedHunkIndex).toBe(0);

		expect(twin.visibleRows.some((row) => row.kind === "fold")).toBe(true);
		expect(twin.visibleRows.some((row) => row.kind === "code" && row.fullOnly)).toBe(false);

		twin.toggleViewMode();
		expect(twin.viewMode).toBe("full");
		expect(twin.statusNotice).toBe("full file");
		expect(twin.visibleRows.some((row) => row.kind === "fold")).toBe(false);
		expect(twin.visibleRows.some((row) => row.kind === "code" && row.fullOnly)).toBe(true);

		twin.toggleLayout();
		twin.toggleFullscreenOld();
		twin.resetViewModeToHunks();
		expect(twin.viewMode).toBe("hunks");
		expect(twin.diffFullscreen).toBe("none");
		expect(twin.diffLayout).toBe("split");
		expect(twin.statusNotice).toBeNull();
	});

	it("switches panes with 1/2, navigates sidebar tree, collapses dirs, and opens files on Enter", () => {
		const twin = new TwinController();

		twin.toggleSidebar();
		expect(twin.showSidebar).toBe(false);

		twin.focusPane("files");
		expect(twin.showSidebar).toBe(true);
		expect(twin.activePane).toBe("files");
		expect(twin.sidebarEntries[twin.clampedSidebarSelectedIndex]).toMatchObject({
			kind: "file",
			fileIndex: 0,
		});

		twin.moveSidebarCursor(1);
		expect(twin.sidebarEntries[twin.clampedSidebarSelectedIndex]).toMatchObject({
			kind: "file",
			fileIndex: 1,
		});

		twin.activateSidebarSelection();
		expect(twin.currentFile?.path).toBe("src/coupon.ts");
		expect(twin.activePane).toBe("diff");

		twin.focusPane("files");
		twin.moveSidebarCursor(-1);
		twin.moveSidebarCursor(-1);
		expect(twin.sidebarEntries[twin.clampedSidebarSelectedIndex]).toMatchObject({
			kind: "dir",
			dir: "src",
		});
		twin.activateSidebarSelection();
		expect(twin.collapsedDirs.has("src")).toBe(true);
		twin.activateSidebarSelection();
		expect(twin.collapsedDirs.has("src")).toBe(false);
	});

	it("creates inline comments on any hunk and replies to existing threads", () => {
		const twin = new TwinController();

		// Focus hunk 1 (line 12, no thread yet) and annotate it.
		twin.stepFocus(1);
		twin.stepFocus(1);
		expect(twin.focusedHunkIndex).toBe(1);

		// Opening the inline composer exits old-only fullscreen and closes any open threads modal.
		twin.toggleFullscreenOld();
		twin.openThreadsModal();
		twin.openInlineComposer();
		expect(twin.diffFullscreen).toBe("none");
		expect(twin.threadsModalOpen).toBe(false);
		expect(twin.composer).toMatchObject({
			filename: "src/cart.ts",
			afterRowId: "cart-12",
			threadId: null,
			location: "inline",
		});

		// Entering old-only cancels an open inline composer so it cannot remain active while hidden.
		twin.toggleFullscreenOld();
		expect(twin.composer).toBeNull();
		twin.openInlineComposer();
		expect(twin.diffFullscreen).toBe("none");

		expect(twin.submitComment("Should coupon be immutable?")).toBe(true);
		expect(twin.composer).toBeNull();
		expect(twin.threads).toHaveLength(3);
		expect(twin.highlightedThreadId).not.toBeNull();

		// Blank comments cancel without adding an empty entry.
		twin.openInlineComposer();
		expect(twin.submitComment("   ")).toBe(false);
		expect(twin.composer).toBeNull();

		// Replying on the same hunk appends to that thread instead of creating a duplicate.
		const createdId = twin.highlightedThreadId;
		twin.openInlineComposer();
		expect(twin.composer?.threadId).toBe(createdId);
		expect(twin.submitComment("Yes, make it readonly.")).toBe(true);
		const updated = twin.threads.find((t) => t.id === createdId);
		expect(updated?.comments).toHaveLength(2);

		// Resolving the focused thread collapses it from open hunk-linked focus.
		twin.toggleResolveThread();
		expect(twin.threads.find((t) => t.id === createdId)?.resolved).toBe(true);
		expect(twin.highlightedThreadId).toBeNull();
	});

	it("drives the I Threads inbox tabs, unread tracking, Thread View round-trip, jump, and delete", () => {
		const twin = new TwinController();

		expect(twin.unreadCount).toBe(1);
		expect(twin.isThreadUnread(SHIPPING_THREAD_ID)).toBe(true);

		twin.openThreadsModal();
		expect(twin.threadsModalOpen).toBe(true);
		expect(twin.threadsTab).toBe("open");
		expect(twin.listedThreads.map((t) => t.id)).toEqual([SHIPPING_THREAD_ID]);

		twin.cycleThreadsTab(1);
		expect(twin.threadsTab).toBe("unread");
		expect(twin.listedThreads.map((t) => t.id)).toEqual([SHIPPING_THREAD_ID]);

		twin.toggleThreadUnread();
		expect(twin.unreadCount).toBe(0);
		expect(twin.listedThreads).toHaveLength(0);

		twin.toggleResolveThread();
		expect(twin.threads.find((t) => t.id === SHIPPING_THREAD_ID)?.resolved).toBe(false);
		expect(twin.statusNotice).toBeNull();

		twin.setThreadsTab("open");
		twin.toggleThreadUnread();
		expect(twin.unreadCount).toBe(1);

		twin.setThreadsTab("resolved");
		expect(twin.listedThreads.map((t) => t.id)).toEqual([COUPON_THREAD_ID]);

		twin.openSelectedThreadFromList();
		expect(twin.threadsModalOpen).toBe(false);
		expect(twin.modalThread?.id).toBe(COUPON_THREAD_ID);
		expect(twin.currentFile?.path).toBe("src/coupon.ts");

		twin.closeThreadModal();
		expect(twin.modalThread).toBeNull();
		expect(twin.threadsModalOpen).toBe(true);

		twin.setThreadsTab("open");
		twin.openSelectedThreadFromList();
		expect(twin.modalThread?.id).toBe(SHIPPING_THREAD_ID);
		expect(twin.unreadCount).toBe(0);

		twin.stepModalThread(1);
		expect(twin.modalThread?.id).toBe(COUPON_THREAD_ID);
		expect(twin.currentFile?.path).toBe("src/coupon.ts");
		twin.stepModalThread(-1);
		expect(twin.modalThread?.id).toBe(SHIPPING_THREAD_ID);

		twin.closeThreadModal();
		twin.jumpToThread(SHIPPING_THREAD_ID);
		expect(twin.threadsModalOpen).toBe(false);
		expect(twin.currentFile?.path).toBe("src/cart.ts");
		expect(twin.highlightedThreadId).toBe(SHIPPING_THREAD_ID);

		twin.stepFile(1);
		expect(twin.currentFile?.path).toBe("src/coupon.ts");
		twin.stepFile(-1);
		expect(twin.currentFile?.path).toBe("src/cart.ts");

		twin.openThreadsModal();
		twin.deleteThread(SHIPPING_THREAD_ID);
		expect(twin.threads.some((t) => t.id === SHIPPING_THREAD_ID)).toBe(false);
	});
});
