import { describe, expect, it } from "vitest";
import { classifyShortcut, type KeyEventLike, type ShortcutContext } from "./shortcuts.ts";

function makeEvent(key: string, overrides: Partial<KeyEventLike> = {}): KeyEventLike {
	return {
		key,
		metaKey: false,
		ctrlKey: false,
		altKey: false,
		shiftKey: false,
		...overrides,
	};
}

const DEFAULT_CONTEXT: ShortcutContext = {
	modalOpen: false,
	hasSidebar: false,
	hasItemNav: false,
	targetEditable: false,
	targetInteractive: false,
};

describe("classifyShortcut", () => {
	it("maps global single-key shortcuts when idle", () => {
		expect(classifyShortcut(makeEvent("t"), DEFAULT_CONTEXT)).toBe("toggle-theme");
		expect(classifyShortcut(makeEvent("/"), DEFAULT_CONTEXT)).toBe("open-search");
		expect(classifyShortcut(makeEvent("?"), DEFAULT_CONTEXT)).toBe("open-help");
	});

	it("ignores modifier combinations and editable targets", () => {
		expect(classifyShortcut(makeEvent("t", { ctrlKey: true }), DEFAULT_CONTEXT)).toBeNull();
		expect(classifyShortcut(makeEvent("t", { metaKey: true }), DEFAULT_CONTEXT)).toBeNull();
		expect(classifyShortcut(makeEvent("/", { altKey: true }), DEFAULT_CONTEXT)).toBeNull();
		expect(
			classifyShortcut(makeEvent("t"), { ...DEFAULT_CONTEXT, targetEditable: true }),
		).toBeNull();
		expect(
			classifyShortcut(makeEvent("/"), { ...DEFAULT_CONTEXT, targetEditable: true }),
		).toBeNull();
	});

	it("allows only Escape while a modal is open, even when focused in a search input", () => {
		const modalContext: ShortcutContext = {
			...DEFAULT_CONTEXT,
			modalOpen: true,
			targetEditable: true,
		};
		expect(classifyShortcut(makeEvent("Escape"), modalContext)).toBe("close-modal");
		expect(classifyShortcut(makeEvent("t"), modalContext)).toBeNull();
		expect(classifyShortcut(makeEvent("Tab"), { ...modalContext, hasSidebar: true })).toBeNull();
		expect(classifyShortcut(makeEvent("Escape"), DEFAULT_CONTEXT)).toBeNull();
	});

	it("gates Tab sidebar toggle to pages with a sidebar and non-interactive focus", () => {
		const docsContext: ShortcutContext = { ...DEFAULT_CONTEXT, hasSidebar: true };
		expect(classifyShortcut(makeEvent("Tab"), docsContext)).toBe("toggle-sidebar");
		expect(classifyShortcut(makeEvent("Tab", { shiftKey: true }), docsContext)).toBeNull();
		expect(
			classifyShortcut(makeEvent("Tab"), { ...docsContext, targetInteractive: true }),
		).toBeNull();
		expect(classifyShortcut(makeEvent("Tab"), DEFAULT_CONTEXT)).toBeNull();
	});

	it("gates [ and ] navigation to routes with adjacent items", () => {
		const navContext: ShortcutContext = { ...DEFAULT_CONTEXT, hasItemNav: true };
		expect(classifyShortcut(makeEvent("["), navContext)).toBe("prev-item");
		expect(classifyShortcut(makeEvent("]"), navContext)).toBe("next-item");
		expect(classifyShortcut(makeEvent("["), DEFAULT_CONTEXT)).toBeNull();
		expect(classifyShortcut(makeEvent("]"), DEFAULT_CONTEXT)).toBeNull();
	});
});
