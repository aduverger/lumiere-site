import { describe, expect, it } from "vitest";
import { SHIPPING_THREAD_ID } from "./fixtures.ts";
import { TwinController } from "./state.svelte.ts";

describe("TwinController deterministic state machine", () => {
	it("starts on src/cart.ts in hunks mode with sidebar visible and thread focused", () => {
		const twin = new TwinController();

		expect(twin.currentFile?.path).toBe("src/cart.ts");
		expect(twin.showSidebar).toBe(true);
		expect(twin.viewMode).toBe("hunks");
		expect(twin.isFileViewed("src/money.ts")).toBe(true);
		expect(twin.isFileViewed("src/cart.ts")).toBe(false);
		expect(twin.navStops).toHaveLength(4);
		expect(twin.focusedStop).toEqual({ kind: "thread", threadId: SHIPPING_THREAD_ID });
		expect(twin.footerFocusLabel).toBe("(4/4 · thread)");
		expect(twin.totalAdded).toBe(34);
		expect(twin.totalRemoved).toBe(3);
	});

	it("toggles hunks-only and full-file rows deterministically", () => {
		const twin = new TwinController();

		expect(twin.visibleRows.some((row) => row.kind === "fold")).toBe(true);
		expect(twin.visibleRows.some((row) => row.kind === "code" && row.fullOnly)).toBe(false);

		twin.toggleViewMode();
		expect(twin.viewMode).toBe("full");
		expect(twin.statusNotice).toBe("full file");
		expect(twin.visibleRows.some((row) => row.kind === "fold")).toBe(false);
		expect(twin.visibleRows.some((row) => row.kind === "code" && row.fullOnly)).toBe(true);

		twin.toggleViewMode();
		expect(twin.viewMode).toBe("hunks");
		expect(twin.statusNotice).toBe("hunks only");
	});

	it("steps through unified DiffFocus stops wrapping around hunks and threads", () => {
		const twin = new TwinController();

		twin.stepFocus(1);
		expect(twin.focusedStop).toEqual({ kind: "hunk", hunkIndex: 0 });
		expect(twin.footerFocusLabel).toBe("(1/4 · hunk)");

		twin.stepFocus(1);
		expect(twin.focusedStop).toEqual({ kind: "hunk", hunkIndex: 1 });

		twin.stepFocus(-1);
		expect(twin.focusedStop).toEqual({ kind: "hunk", hunkIndex: 0 });

		twin.stepFocus(-1);
		expect(twin.focusedStop).toEqual({ kind: "thread", threadId: SHIPPING_THREAD_ID });
	});

	it("toggles sidebar, viewed marks, file selection, and thread modal resolution", () => {
		const twin = new TwinController();

		twin.toggleSidebar();
		expect(twin.showSidebar).toBe(false);

		twin.toggleViewed();
		expect(twin.isFileViewed("src/cart.ts")).toBe(true);

		twin.selectFile(1);
		expect(twin.currentFile?.path).toBe("src/coupon.ts");
		expect(twin.footerFocusLabel).toBe("(1/1 hunk)");

		twin.openThreadModal();
		expect(twin.currentFile?.path).toBe("src/cart.ts");
		expect(twin.modalThread?.id).toBe(SHIPPING_THREAD_ID);

		twin.toggleResolveThread();
		expect(twin.modalThread?.resolved).toBe(true);
		expect(twin.navStops).toHaveLength(3);

		twin.closeThreadModal();
		expect(twin.modalThread).toBeNull();
	});

	it("runs the live agent reply and diff patch loop and resets cleanly", () => {
		const twin = new TwinController();

		expect(twin.requestAgentPatch()).toBe(true);
		expect(twin.requestAgentPatch()).toBe(false);
		expect(twin.agentPhase).toBe("awaiting");
		expect(twin.statusNotice).toBe("sent to pi");
		expect(twin.agentStatusLabel).toBe("pi working");
		expect(twin.threads[0]?.awaitingAgent).toBe(true);
		expect(twin.threads[0]?.comments).toHaveLength(3);

		expect(twin.completeAgentPatch()).toBe(true);
		expect(twin.agentPhase).toBe("patched");
		expect(twin.statusNotice).toBe("diff updated live");
		expect(twin.agentStatusLabel).toBe("pi idle");
		expect(twin.threads[0]?.awaitingAgent).toBe(false);
		expect(twin.threads[0]?.comments).toHaveLength(4);
		expect(twin.visibleRows.some((row) => row.kind === "code" && row.id === "cart-57a")).toBe(true);
		expect(twin.totalAdded).toBe(40);

		twin.reset();
		expect(twin.agentPhase).toBe("idle");
		expect(twin.threads[0]?.comments).toHaveLength(2);
		expect(twin.totalAdded).toBe(34);
		expect(twin.visibleRows.some((row) => row.kind === "code" && row.id === "cart-57a")).toBe(
			false,
		);
	});
});
