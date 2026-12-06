class ShellController {
	searchOpen = $state<boolean>(false);
	sidebarOpen = $state<boolean>(true);

	openSearch(): void {
		this.searchOpen = true;
	}

	closeSearch(): void {
		this.searchOpen = false;
	}

	toggleSidebar(): void {
		this.sidebarOpen = !this.sidebarOpen;
	}

	reset(): void {
		this.searchOpen = false;
		this.sidebarOpen = true;
	}
}

export const shell = new ShellController();
