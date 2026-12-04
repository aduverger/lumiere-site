export type ShortcutAction =
	| "toggle-theme"
	| "open-search"
	| "open-help"
	| "close-modal"
	| "toggle-sidebar"
	| "prev-item"
	| "next-item";

export interface ShortcutContext {
	readonly modalOpen: boolean;
	readonly hasSidebar: boolean;
	readonly hasItemNav: boolean;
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
	if (event.metaKey || event.ctrlKey || event.altKey) {
		return null;
	}

	if (event.key === "Escape") {
		return context.modalOpen ? "close-modal" : null;
	}

	if (context.modalOpen || context.targetEditable) {
		return null;
	}

	switch (event.key) {
		case "t":
			return "toggle-theme";
		case "/":
			return "open-search";
		case "?":
			return "open-help";
		case "Tab":
			if (!event.shiftKey && context.hasSidebar && !context.targetInteractive) {
				return "toggle-sidebar";
			}
			return null;
		case "[":
			return context.hasItemNav ? "prev-item" : null;
		case "]":
			return context.hasItemNav ? "next-item" : null;
		default:
			return null;
	}
}
