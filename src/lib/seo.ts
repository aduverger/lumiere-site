const SITE_ORIGIN = "https://lumiere.computer";
const REPO_URL = "https://github.com/aduverger/lumiere";

export const HOME_TITLE = "Lumiere · Your agent, inside the diff";
export const HOME_DESCRIPTION =
	"A diff-native interface to your coding agent session. Continue the discussion directly on the lines that changed.";

interface LlmsDocItem {
	readonly title: string;
	readonly href: string;
	readonly description: string;
}

export interface LlmsDocSection {
	readonly title: string;
	readonly items: readonly LlmsDocItem[];
}

export function canonicalUrl(pathname: string): string {
	const trimmed = pathname.trim();
	const withLeading = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
	const normalized =
		withLeading === "/" || withLeading.endsWith("/") ? withLeading : `${withLeading}/`;
	return `${SITE_ORIGIN}${normalized}`;
}

function escapeXml(value: string): string {
	return value
		.replaceAll("&", "&amp;")
		.replaceAll("<", "&lt;")
		.replaceAll(">", "&gt;")
		.replaceAll('"', "&quot;")
		.replaceAll("'", "&apos;");
}

export function buildSitemapXml(paths: readonly string[]): string {
	const urls = paths
		.map((path) => `\t<url>\n\t\t<loc>${escapeXml(canonicalUrl(path))}</loc>\n\t</url>`)
		.join("\n");
	return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export function buildLlmsTxt(sections: readonly LlmsDocSection[]): string {
	const lines: string[] = [
		"# Lumiere",
		"",
		`> ${HOME_DESCRIPTION}`,
		"",
		"Lumiere is a terminal diff viewer and live agent review client written in Rust. It works with Git, Jujutsu, commit stacks, GitHub pull requests, and multi-repository workspaces alongside coding agents in live terminal/multiplexer panes (pi, Claude Code, Codex, OpenCode, Mistral Vibe, Grok, Antigravity, and Hermes) or direct headless sessions (pi, Claude Code, Codex, OpenCode, Mistral Vibe, and opt-in Antigravity).",
		"",
		`- Website: ${canonicalUrl("/")}`,
		`- GitHub: ${REPO_URL}`,
	];

	for (const section of sections) {
		lines.push("", `## ${section.title}`, "");
		for (const item of section.items) {
			lines.push(`- [${item.title}](${canonicalUrl(item.href)}): ${item.description}`);
		}
	}

	lines.push("");
	return lines.join("\n");
}

export const HOME_JSON_LD = JSON.stringify({
	"@context": "https://schema.org",
	"@type": "SoftwareApplication",
	name: "Lumiere",
	applicationCategory: "DeveloperApplication",
	operatingSystem: "macOS, Linux",
	url: canonicalUrl("/"),
	sameAs: REPO_URL,
	license: "https://opensource.org/licenses/MIT",
	description: HOME_DESCRIPTION,
	offers: {
		"@type": "Offer",
		price: "0",
		priceCurrency: "USD",
	},
}).replaceAll("<", "\\u003c");
