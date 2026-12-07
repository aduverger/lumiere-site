declare global {
	interface Window {
		goatcounter?: {
			count?: (vars?: {
				path?: string;
				title?: string;
				referrer?: string;
				event?: boolean;
			}) => void;
		};
	}

	namespace App {
		// interface Error {}
		// interface Locals {}
		// interface PageData {}
		// interface PageState {}
		// interface Platform {}
	}
}

export {};
