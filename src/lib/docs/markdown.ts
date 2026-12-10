import { Marked, type Tokens } from "marked";
import { createHighlighter, type Highlighter } from "shiki";
import { type DocBlock, type DocHeading, findDocByFile, type SearchSection } from "./nav.ts";
import { LUMIERE_DARK_THEME } from "./shiki-themes.ts";

export interface RenderedDocContent {
	readonly description: string;
	readonly blocks: readonly DocBlock[];
	readonly toc: readonly DocHeading[];
	readonly leadText: string;
	readonly sections: readonly SearchSection[];
}

const SUPPORTED_LANGS = ["bash", "json", "rust", "ini", "toml"] as const;
type SupportedLang = (typeof SUPPORTED_LANGS)[number];

const LANG_ALIASES: Record<string, SupportedLang> = {
	bash: "bash",
	sh: "bash",
	shell: "bash",
	zsh: "bash",
	json: "json",
	jsonc: "json",
	rust: "rust",
	rs: "rust",
	ini: "ini",
	conf: "ini",
	toml: "toml",
};

const INSTALL_TABS_MARKER = /<!--\s*lumiere:install-tabs\s*-->/g;
const ALERT_RE = /^<p>\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\](?:\s*<br\s*\/?>|\s+)([\s\S]*)$/i;
const BOX_DRAWING_RE = /[┌┐└┘│─▼▲◄►]/;
const RENDERED_HEADING_RE = /<h([2-6]) id="([^"]+)" class="doc-heading">([\s\S]*?)<\/h\1>/g;

let highlighterPromise: Promise<Highlighter> | undefined;

function getHighlighter(): Promise<Highlighter> {
	if (!highlighterPromise) {
		highlighterPromise = createHighlighter({
			themes: [LUMIERE_DARK_THEME],
			langs: [...SUPPORTED_LANGS],
		});
	}
	return highlighterPromise;
}

function escapeHtml(value: string): string {
	return value
		.replaceAll("&", "&amp;")
		.replaceAll("<", "&lt;")
		.replaceAll(">", "&gt;")
		.replaceAll('"', "&quot;");
}

function decodeHtmlEntities(text: string): string {
	return text
		.replaceAll("&lt;", "<")
		.replaceAll("&gt;", ">")
		.replaceAll("&quot;", '"')
		.replaceAll("&#39;", "'")
		.replaceAll("&#x27;", "'")
		.replaceAll("&amp;", "&");
}

function stripHtmlTags(html: string): string {
	return decodeHtmlEntities(html.replaceAll(/<[^>]+>/g, "")).trim();
}

function htmlToPlainText(html: string): string {
	return decodeHtmlEntities(
		html
			.replaceAll(/<!--[\s\S]*?-->/g, " ")
			.replaceAll(/<div class="doc-codeblock(?:\s+is-diagram)?">[\s\S]*?<\/pre>\s*<\/div>/g, " ")
			.replaceAll(/<a class="doc-heading-anchor"[^>]*>#<\/a>/g, "")
			.replaceAll(/<(?:\/(?:p|li|h[1-6]|tr|td|th|figcaption|div|aside)|br\s*\/?)>/gi, " ")
			.replaceAll(/<[^>]+>/g, ""),
	)
		.replaceAll(/\s+/g, " ")
		.trim();
}

function extractSearchContent(renderedHtml: string): {
	readonly leadText: string;
	readonly sections: readonly SearchSection[];
} {
	const matches = Array.from(renderedHtml.matchAll(RENDERED_HEADING_RE));
	const firstMatch = matches[0];
	if (!firstMatch) {
		return { leadText: htmlToPlainText(renderedHtml), sections: [] };
	}

	const leadText = htmlToPlainText(renderedHtml.slice(0, firstMatch.index));
	const sections: SearchSection[] = [];
	for (const [index, match] of matches.entries()) {
		const id = match[2];
		const rawHeading = match[3];
		if (!id || rawHeading === undefined) {
			continue;
		}
		const heading = stripHtmlTags(
			rawHeading.replaceAll(/<a class="doc-heading-anchor"[^>]*>#<\/a>/g, ""),
		);
		const contentStart = match.index + match[0].length;
		const nextMatch = matches[index + 1];
		const contentEnd = nextMatch?.index ?? renderedHtml.length;
		const body = htmlToPlainText(renderedHtml.slice(contentStart, contentEnd));
		sections.push(body ? { id, heading, body } : { id, heading });
	}
	return { leadText, sections };
}

export function slugifyHeading(text: string): string {
	return text
		.toLowerCase()
		.replaceAll(/[`*_~]/g, "")
		.replaceAll(/[^a-z0-9\s-]/g, "")
		.trim()
		.replaceAll(/\s+/g, "-")
		.replaceAll(/-+/g, "-");
}

function normalizePosixPath(baseDir: string, relativePath: string): string {
	const stack = baseDir ? baseDir.split("/").filter(Boolean) : [];
	for (const part of relativePath.split("/")) {
		if (!part || part === ".") {
			continue;
		}
		if (part === "..") {
			stack.pop();
		} else {
			stack.push(part);
		}
	}
	return stack.join("/");
}

export function resolveDocHref(currentFile: string, rawHref: string): string {
	const href = rawHref.trim();
	if (!href || href.startsWith("#") || href.startsWith("/") || /^(?:https?:|mailto:)/i.test(href)) {
		return href;
	}

	const hashIndex = href.indexOf("#");
	const pathPart = hashIndex === -1 ? href : href.slice(0, hashIndex);
	const hashPart = hashIndex === -1 ? "" : href.slice(hashIndex);

	if (!pathPart.endsWith(".md")) {
		return href;
	}

	const slashIndex = currentFile.lastIndexOf("/");
	const currentDir = slashIndex === -1 ? "" : currentFile.slice(0, slashIndex);
	const resolvedFile = normalizePosixPath(currentDir, pathPart);
	const targetDoc = findDocByFile(resolvedFile);
	if (!targetDoc) {
		throw new Error(`Broken internal doc link "${rawHref}" in "${currentFile}" (${resolvedFile})`);
	}

	return `${targetDoc.href}${hashPart}`;
}

export function resolveAssetSrc(rawSrc: string): string {
	const trimmed = rawSrc.trim();
	const assetsMatch = trimmed.match(/^(?:\.\.\/)*assets\/(.+)$/);
	if (assetsMatch?.[1]) {
		return `/assets/${assetsMatch[1]}`;
	}
	return trimmed;
}

function rewriteInlineHtmlAssets(html: string): string {
	return html.replaceAll(
		/\b(src|poster)=(["'])((?:\.\.\/)*assets\/[^"']+)\2/g,
		(_match, attr: string, quote: string, path: string) =>
			`${attr}=${quote}${resolveAssetSrc(path)}${quote}`,
	);
}

function stripLeadingTitle(markdown: string): string {
	return markdown.replace(/^\uFEFF?\s*#\s+[^\n]+\n+/, "");
}

function extractDescriptionFromHtml(renderedHtml: string): string {
	const stripped = renderedHtml
		.replaceAll(/<aside[\s\S]*?<\/aside>/g, "")
		.replaceAll(/<figure[\s\S]*?<\/figure>/g, "");
	for (const match of stripped.matchAll(/<p>([\s\S]*?)<\/p>/g)) {
		const inner = match[1];
		if (!inner) {
			continue;
		}
		const plain = htmlToPlainText(inner);
		if (!plain) {
			continue;
		}
		if (plain.length <= 160) {
			return plain;
		}
		const cut = plain.lastIndexOf(" ", 157);
		return `${plain.slice(0, cut > 80 ? cut : 157).trim()}…`;
	}
	return "Lumiere documentation.";
}

function splitBlocks(html: string): readonly DocBlock[] {
	const parts = html.split(INSTALL_TABS_MARKER);
	const blocks: DocBlock[] = [];
	for (const [index, part] of parts.entries()) {
		if (part.trim().length > 0) {
			blocks.push({ kind: "html", html: part });
		}
		if (index < parts.length - 1) {
			blocks.push({ kind: "install-tabs" });
		}
	}
	return blocks;
}

function renderCodeBlock(
	highlighter: Highlighter,
	text: string,
	rawLang: string | undefined,
): string {
	const normalized = (rawLang ?? "").trim().toLowerCase();
	const shikiLang = LANG_ALIASES[normalized];
	const isDiagram = BOX_DRAWING_RE.test(text);
	const displayLang = isDiagram ? "diagram" : normalized || "text";

	const codeHtml = shikiLang
		? highlighter.codeToHtml(text, {
				lang: shikiLang,
				theme: "lumiere-dark",
			})
		: `<pre class="shiki doc-pre-plain"><code>${escapeHtml(text)}</code></pre>`;

	const copyButton = isDiagram
		? ""
		: '<button type="button" class="doc-codeblock-copy" data-copy-code aria-label="Copy code" title="Copy code"><svg class="icon-copy" viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="5" width="9" height="9" rx="1.5" /><path d="M11 5V3.5A1.5 1.5 0 0 0 9.5 2h-6A1.5 1.5 0 0 0 2 3.5v6A1.5 1.5 0 0 0 3.5 11H5" /></svg><svg class="icon-check" viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8.5 6.5 12 13 4.5" /></svg></button>';

	return `<div class="doc-codeblock${isDiagram ? " is-diagram" : ""}">
	<div class="doc-codeblock-header">
		<span class="doc-codeblock-lang">${escapeHtml(displayLang)}</span>
		${copyButton}
	</div>
	${codeHtml}
</div>\n`;
}

function renderCallout(innerHtml: string): string {
	const trimmed = innerHtml.trim();
	const alertMatch = trimmed.match(ALERT_RE);
	const kind = alertMatch?.[1] ? alertMatch[1].toLowerCase() : "note";
	const bodyHtml = alertMatch?.[2] ? `<p>${alertMatch[2]}` : trimmed;

	return `<aside class="doc-callout doc-callout-${escapeHtml(kind)}" aria-label="lumiere ${escapeHtml(kind)}">
	<div class="doc-callout-header">
		<span class="doc-callout-dot" aria-hidden="true"></span>
		<span class="doc-callout-author">lumiere</span>
		<span class="doc-callout-sep" aria-hidden="true">·</span>
		<span class="doc-callout-kind">${escapeHtml(kind)}</span>
	</div>
	<div class="doc-callout-body">${bodyHtml}</div>
</aside>\n`;
}

export async function renderDocMarkdown(
	rawMarkdown: string,
	currentFile: string,
): Promise<RenderedDocContent> {
	const highlighter = await getHighlighter();
	const bodyMarkdown = stripLeadingTitle(rawMarkdown);
	const toc: DocHeading[] = [];
	const seenSlugs = new Map<string, number>();

	const marked = new Marked({ gfm: true, breaks: false });
	marked.use({
		renderer: {
			heading({ tokens, depth }: Tokens.Heading): string {
				const rendered = this.parser.parseInline(tokens);
				const plainText = stripHtmlTags(rendered);
				const baseSlug = slugifyHeading(plainText) || "section";
				const seenCount = seenSlugs.get(baseSlug) ?? 0;
				seenSlugs.set(baseSlug, seenCount + 1);
				const id = seenCount === 0 ? baseSlug : `${baseSlug}-${seenCount}`;

				if (depth === 2 || depth === 3) {
					toc.push({ id, text: plainText, level: depth });
				}

				const anchor = `<a class="doc-heading-anchor" href="#${id}" aria-label="Link to ${escapeHtml(plainText)}">#</a>`;
				return `<h${depth} id="${id}" class="doc-heading">${rendered}${anchor}</h${depth}>\n`;
			},

			link({ href, title, tokens }: Tokens.Link): string {
				const text = this.parser.parseInline(tokens);
				const resolved = resolveDocHref(currentFile, href);
				const isExternal = /^https?:\/\//i.test(resolved);
				const titleAttr = title ? ` title="${escapeHtml(title)}"` : "";
				const externalAttrs = isExternal ? ' target="_blank" rel="noreferrer"' : "";
				return `<a href="${escapeHtml(resolved)}"${titleAttr}${externalAttrs}>${text}</a>`;
			},

			image({ href, title, text }: Tokens.Image): string {
				const resolved = resolveAssetSrc(href);
				const titleAttr = title ? ` title="${escapeHtml(title)}"` : "";
				return `<img src="${escapeHtml(resolved)}" alt="${escapeHtml(text)}"${titleAttr} loading="lazy" />`;
			},

			html({ text }: Tokens.HTML | Tokens.Tag): string {
				return rewriteInlineHtmlAssets(text);
			},

			blockquote({ tokens }: Tokens.Blockquote): string {
				return renderCallout(this.parser.parse(tokens));
			},

			code({ text, lang }: Tokens.Code): string {
				return renderCodeBlock(highlighter, text, lang);
			},

			table(token: Tokens.Table): string {
				const headerCells = token.header
					.map((cell, index) => {
						const align = token.align[index];
						const alignAttr = align ? ` style="text-align:${align}"` : "";
						return `<th${alignAttr}>${this.parser.parseInline(cell.tokens)}</th>`;
					})
					.join("");

				const bodyRows = token.rows
					.map((row) => {
						const cells = row
							.map((cell, index) => {
								const align = token.align[index];
								const alignAttr = align ? ` style="text-align:${align}"` : "";
								return `<td${alignAttr}>${this.parser.parseInline(cell.tokens)}</td>`;
							})
							.join("");
						return `<tr>${cells}</tr>`;
					})
					.join("");

				return `<div class="doc-table-wrap"><table><thead><tr>${headerCells}</tr></thead><tbody>${bodyRows}</tbody></table></div>\n`;
			},
		},
	});

	const renderedHtml = await marked.parse(bodyMarkdown);
	const { leadText, sections } = extractSearchContent(renderedHtml);
	return {
		description: extractDescriptionFromHtml(renderedHtml),
		blocks: splitBlocks(renderedHtml),
		toc,
		leadText,
		sections,
	};
}
