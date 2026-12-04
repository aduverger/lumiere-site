export type ModalMode = "none" | "search" | "help";

class ShellController {
	modal = $state<ModalMode>("none");
	sidebarOpen = $state<boolean>(true);

	openSearch(): void {
		this.modal = "search";
	}

	openHelp(): void {
		this.modal = "help";
	}

	closeModal(): void {
		this.modal = "none";
	}

	toggleSidebar(): void {
		this.sidebarOpen = !this.sidebarOpen;
	}

	reset(): void {
		this.modal = "none";
		this.sidebarOpen = true;
	}
}

export const shell = new ShellController();
