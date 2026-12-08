export type ShortcutAction =
	| "open-search"
	| "close-modal"
	| "toggle-sidebar"
	| "prev-section"
	| "next-section"
	| "prev-page"
	| "next-page";

export interface ShortcutContext {
	readonly modalOpen: boolean;
	readonly hasSidebar: boolean;
	readonly hasSectionNav: boolean;
	readonly hasPageNav: boolean;
	readonly targetEditable: boolean;
	readonly targetInteractive: boolean;
}

export interface KeyEventLike {
	readonly key: string;
	readonly metaKey: boolean;
	readonly ctrlKey: boolean;
	readonly altKey: boolean;
	readonly shiftKey: boolean;
}

const BRACKET_KEYS = new Set(["[", "]", "{", "}"]);

export function isEditableElement(target: EventTarget | null): boolean {
	if (!(target instanceof HTMLElement)) {
		return false;
	}
	if (target.isContentEditable) {
		return true;
	}
	return (
		target instanceof HTMLInputElement ||
		target instanceof HTMLTextAreaElement ||
		target instanceof HTMLSelectElement
	);
}

export function isInteractiveElement(target: EventTarget | null): boolean {
	if (!(target instanceof HTMLElement)) {
		return false;
	}
	if (isEditableElement(target)) {
		return true;
	}
	return (
		target instanceof HTMLButtonElement ||
		target instanceof HTMLAnchorElement ||
		target instanceof HTMLPreElement ||
		target.getAttribute("role") === "tab" ||
		target.getAttribute("role") === "button"
	);
}

export function classifyShortcut(
	event: KeyEventLike,
	context: ShortcutContext,
): ShortcutAction | null {
	if (event.metaKey || event.ctrlKey || (event.altKey && !BRACKET_KEYS.has(event.key))) {
		return null;
	}

	if (event.key === "Escape") {
		return context.modalOpen ? "close-modal" : null;
	}

	if (context.modalOpen || context.targetEditable) {
		return null;
	}

	switch (event.key) {
		case "/":
			return "open-search";
		case "Tab":
			if (!event.shiftKey && context.hasSidebar && !context.targetInteractive) {
				return "toggle-sidebar";
			}
			return null;
		case "[":
			return context.hasSectionNav ? "prev-section" : null;
		case "]":
			return context.hasSectionNav ? "next-section" : null;
		case "{":
			return context.hasPageNav ? "prev-page" : null;
		case "}":
			return context.hasPageNav ? "next-page" : null;
		default:
			return null;
	}
}
