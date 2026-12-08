import type { DiffFullscreen, TwinPane, TwinViewMode } from "#lib/tui/state.svelte.ts";

export interface ActiveTuiBridge {
	readonly viewMode: TwinViewMode;
	readonly activePane: TwinPane;
	readonly diffFullscreen: DiffFullscreen;
	readonly handleKeydown: (event: KeyboardEvent) => boolean;
	readonly toggleSidebar: () => void;
	readonly toggleViewMode: () => void;
	readonly toggleFullscreenOld: () => void;
	readonly toggleFullscreenNew: () => void;
	readonly resetFullscreen: () => void;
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

class ShellController {
	searchOpen = $state<boolean>(false);
	sidebarOpen = $state<boolean>(true);
	activeTui = $state.raw<ActiveTuiBridge | null>(null);
	docSectionNav = $state.raw<DocSectionNav | null>(null);
	scrollToDemo = $state.raw<(() => void) | null>(null);

	openSearch(): void {
		this.searchOpen = true;
	}

	closeSearch(): void {
		this.searchOpen = false;
	}

	toggleSidebar(): void {
		this.sidebarOpen = !this.sidebarOpen;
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
		this.activeTui = null;
		this.docSectionNav = null;
		this.scrollToDemo = null;
	}
}

export const shell = new ShellController();
