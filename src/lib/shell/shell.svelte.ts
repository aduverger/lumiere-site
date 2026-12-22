import type { DiffFullscreen, DiffLayout, TwinPane, TwinViewMode } from "#lib/tui/state.svelte.ts";

export interface ActiveTuiBridge {
	readonly viewMode: TwinViewMode;
	readonly activePane: TwinPane;
	readonly diffFullscreen: DiffFullscreen;
	readonly diffLayout: DiffLayout;
	readonly handleKeydown: (event: KeyboardEvent) => boolean;
	readonly toggleSidebar: () => void;
	readonly toggleViewMode: () => void;
	readonly toggleFullscreenOld: () => void;
	readonly toggleFullscreenNew: () => void;
	readonly toggleLayout: () => void;
	readonly focusPane: (pane: TwinPane) => void;
	readonly stepFocus: (delta: 1 | -1) => void;
	readonly openComment: () => void;
	readonly openThreads: () => void;
}

export interface DocSectionNav {
	readonly canPrev: boolean;
	readonly canNext: boolean;
	readonly step: (delta: 1 | -1) => void;
}

export const MOBILE_DOCS_MEDIA_QUERY = "(max-width: 860px)";

function isMobileDocsViewport(): boolean {
	return typeof window !== "undefined" && window.matchMedia(MOBILE_DOCS_MEDIA_QUERY).matches;
}

class ShellController {
	searchOpen = $state<boolean>(false);
	sidebarOpen = $state<boolean>(true);
	mobileSidebarOpen = $state<boolean>(false);
	activeTui = $state.raw<ActiveTuiBridge | null>(null);
	docSectionNav = $state.raw<DocSectionNav | null>(null);
	scrollToDemo = $state.raw<(() => void) | null>(null);

	openSearch(): void {
		this.mobileSidebarOpen = false;
		this.searchOpen = true;
	}

	closeSearch(): void {
		this.searchOpen = false;
	}

	toggleSidebar(): void {
		if (isMobileDocsViewport()) {
			this.mobileSidebarOpen = !this.mobileSidebarOpen;
		} else {
			this.sidebarOpen = !this.sidebarOpen;
		}
	}

	closeMobileSidebar(): void {
		this.mobileSidebarOpen = false;
	}

	setActiveTui(bridge: ActiveTuiBridge | null): void {
		this.activeTui = bridge;
	}

	clearActiveTui(bridge: ActiveTuiBridge): void {
		if (this.activeTui === bridge) {
			this.activeTui = null;
		}
	}

	setDocSectionNav(nav: DocSectionNav | null): void {
		this.docSectionNav = nav;
	}

	clearDocSectionNav(nav: DocSectionNav): void {
		if (this.docSectionNav === nav) {
			this.docSectionNav = null;
		}
	}

	setScrollToDemo(handler: (() => void) | null): void {
		this.scrollToDemo = handler;
	}

	clearScrollToDemo(handler: () => void): void {
		if (this.scrollToDemo === handler) {
			this.scrollToDemo = null;
		}
	}

	reset(): void {
		this.searchOpen = false;
		this.sidebarOpen = true;
		this.mobileSidebarOpen = false;
		this.activeTui = null;
		this.docSectionNav = null;
		this.scrollToDemo = null;
	}
}

export const shell = new ShellController();
