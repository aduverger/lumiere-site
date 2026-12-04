<script lang="ts">
import type { LoadedDoc } from "#lib/docs/nav.ts";
import InstallTabs from "./InstallTabs.svelte";
import Kbd from "./Kbd.svelte";

interface Props {
	doc: LoadedDoc;
}

const { doc }: Props = $props();

let proseEl = $state<HTMLDivElement | undefined>(undefined);
let activeHeadingId = $state("");
const copyTimers: Array<{ button: HTMLButtonElement; timer: ReturnType<typeof setTimeout> }> = [];

function clearCopyTimers(): void {
	for (const entry of copyTimers) {
		clearTimeout(entry.timer);
	}
	copyTimers.length = 0;
}

$effect(() => {
	const headings = doc.toc;
	activeHeadingId = headings[0]?.id ?? "";

	if (!proseEl || headings.length === 0 || typeof IntersectionObserver === "undefined") {
		return () => {
			clearCopyTimers();
		};
	}

	const targets = headings
		.map((item) => proseEl?.querySelector<HTMLElement>(`#${CSS.escape(item.id)}`))
		.filter((el): el is HTMLElement => el !== null && el !== undefined);

	if (targets.length === 0) {
		return () => {
			clearCopyTimers();
		};
	}

	const visibleIds: Record<string, boolean> = {};
	const observer = new IntersectionObserver(
		(entries) => {
			for (const entry of entries) {
				if (entry.isIntersecting) {
					visibleIds[entry.target.id] = true;
				} else {
					delete visibleIds[entry.target.id];
				}
			}
			const firstVisible = headings.find((item) => visibleIds[item.id]);
			if (firstVisible) {
				activeHeadingId = firstVisible.id;
			}
		},
		{ rootMargin: "-72px 0px -65% 0px", threshold: 0 },
	);

	for (const target of targets) {
		observer.observe(target);
	}

	return () => {
		observer.disconnect();
		clearCopyTimers();
	};
});

async function copyCodeBlock(copyButton: HTMLButtonElement, codeText: string): Promise<void> {
	if (typeof navigator === "undefined" || !("clipboard" in navigator)) {
		return;
	}
	try {
		await navigator.clipboard.writeText(codeText);
	} catch {
		return;
	}
	if (!copyButton.isConnected) {
		return;
	}
	copyButton.textContent = "Copied";
	copyButton.classList.add("is-copied");
	const existingIndex = copyTimers.findIndex((entry) => entry.button === copyButton);
	if (existingIndex !== -1) {
		const existing = copyTimers[existingIndex];
		if (existing) {
			clearTimeout(existing.timer);
		}
		copyTimers.splice(existingIndex, 1);
	}
	const timer = setTimeout(() => {
		copyButton.textContent = "Copy";
		copyButton.classList.remove("is-copied");
		const idx = copyTimers.findIndex((entry) => entry.button === copyButton);
		if (idx !== -1) {
			copyTimers.splice(idx, 1);
		}
	}, 1600);
	copyTimers.push({ button: copyButton, timer });
}

function handleProseClick(event: MouseEvent): void {
	const target = event.target;
	if (!(target instanceof Element)) {
		return;
	}
	const copyButton = target.closest<HTMLButtonElement>("button[data-copy-code]");
	if (!copyButton) {
		return;
	}
	const codeText =
		copyButton.closest(".doc-codeblock")?.querySelector("pre code")?.textContent ?? "";
	if (!codeText) {
		return;
	}
	void copyCodeBlock(copyButton, codeText);
}
</script>

<svelte:head>
	<title>{doc.item.title} — Lumiere Docs</title>
	<meta name="description" content={doc.description} />
</svelte:head>

<div class="doc-layout">
	<article class="doc-main">
		<header class="doc-header">
			<span class="doc-path">{doc.item.section.toUpperCase()} / {doc.item.file}</span>
			<h1>{doc.item.title}</h1>
		</header>

		<!-- svelte-ignore a11y_click_events_have_key_events -->
		<!-- svelte-ignore a11y_no_static_element_interactions -->
		<div bind:this={proseEl} class="doc-prose" onclick={handleProseClick}>
			{#each doc.blocks as block, index (index)}
				{#if block.kind === "install-tabs"}
					<div class="doc-install-embed">
						<InstallTabs />
					</div>
				{:else}
					<!-- Build-time prerendered HTML compiled from repo Markdown in src/content/docs/ -->
					<!-- eslint-disable-next-line svelte/no-at-html-tags -->
					{@html block.html}
				{/if}
			{/each}
		</div>

		{#if doc.prev || doc.next}
			<nav class="doc-pager" aria-label="Adjacent documentation pages">
				{#if doc.prev}
					<a class="pager-card pager-prev" href={doc.prev.href}>
						<span class="pager-meta">
							<Kbd>[</Kbd>
							<span>Previous · {doc.prev.section}</span>
						</span>
						<span class="pager-title">{doc.prev.title}</span>
					</a>
				{:else}
					<span aria-hidden="true"></span>
				{/if}

				{#if doc.next}
					<a class="pager-card pager-next" href={doc.next.href}>
						<span class="pager-meta">
							<span>Next · {doc.next.section}</span>
							<Kbd>]</Kbd>
						</span>
						<span class="pager-title">{doc.next.title}</span>
					</a>
				{/if}
			</nav>
		{/if}
	</article>

	{#if doc.toc.length > 0}
		<aside class="doc-toc" aria-label="On this page">
			<div class="toc-title">ON THIS PAGE</div>
			<nav>
				<ul class="toc-list">
					{#each doc.toc as heading (heading.id)}
						<li class:is-sub={heading.level === 3}>
							<a
								class="toc-link"
								class:is-active={activeHeadingId === heading.id}
								href={`#${heading.id}`}
							>
								{heading.text}
							</a>
						</li>
					{/each}
				</ul>
			</nav>
		</aside>
	{/if}
</div>

<style>
	.doc-layout {
		display: flex;
		align-items: flex-start;
		gap: 2.25rem;
	}

	.doc-main {
		flex: 1;
		min-width: 0;
		max-width: 740px;
	}

	.doc-header {
		margin-bottom: 1.75rem;
		padding-bottom: 1.15rem;
		border-bottom: 1px solid var(--border-subtle);
	}

	.doc-path {
		display: inline-block;
		margin-bottom: 0.45rem;
		font-family: var(--font-mono);
		font-size: 0.74rem;
		letter-spacing: 0.06em;
		color: var(--text-muted);
	}

	.doc-header h1 {
		font-size: clamp(1.75rem, 3vw, 2.3rem);
		font-weight: 600;
		letter-spacing: -0.02em;
		line-height: 1.18;
		color: var(--text-primary);
	}

	.doc-install-embed {
		margin: 1.35rem 0 1.6rem;
	}

	/* Scoped prose typography for build-time Markdown */
	.doc-prose {
		color: var(--text-secondary);
		font-size: 0.96rem;
		line-height: 1.68;
	}

	.doc-prose :global(p) {
		margin: 0 0 1rem;
	}

	.doc-prose :global(strong) {
		color: var(--text-primary);
		font-weight: 600;
	}

	.doc-prose :global(.doc-heading) {
		position: relative;
		scroll-margin-top: calc(var(--header-height) + 1.5rem);
		color: var(--text-primary);
		font-weight: 600;
		letter-spacing: -0.015em;
		line-height: 1.3;
	}

	.doc-prose :global(h2.doc-heading) {
		margin: 2.35rem 0 0.9rem;
		padding-top: 1.35rem;
		border-top: 1px solid var(--border-subtle);
		font-size: 1.32rem;
	}

	.doc-prose :global(h3.doc-heading) {
		margin: 1.65rem 0 0.65rem;
		font-size: 1.06rem;
	}

	.doc-prose :global(h4.doc-heading) {
		margin: 1.3rem 0 0.5rem;
		font-family: var(--font-mono);
		font-size: 0.92rem;
		color: var(--accent);
	}

	.doc-prose :global(.doc-heading-anchor) {
		margin-left: 0.45rem;
		font-family: var(--font-mono);
		font-size: 0.82em;
		font-weight: 400;
		color: var(--line-number);
		opacity: 0;
		text-decoration: none;
		transition: opacity 120ms ease;
	}

	.doc-prose :global(.doc-heading:hover .doc-heading-anchor),
	.doc-prose :global(.doc-heading-anchor:focus-visible) {
		opacity: 1;
		color: var(--accent);
		text-decoration: none;
	}

	.doc-prose :global(hr) {
		border: 0;
		border-top: 1px solid var(--border-subtle);
		margin: 2rem 0;
	}

	.doc-prose :global(ul),
	.doc-prose :global(ol) {
		margin: 0 0 1.1rem;
		padding-left: 1.45rem;
	}

	.doc-prose :global(li) {
		margin-bottom: 0.4rem;
	}

	.doc-prose :global(li > ul),
	.doc-prose :global(li > ol) {
		margin-top: 0.35rem;
		margin-bottom: 0.35rem;
	}

	.doc-prose :global(li::marker) {
		color: var(--line-number);
		font-family: var(--font-mono);
	}

	.doc-prose :global(:not(pre) > code) {
		padding: 0.1rem 0.36rem;
		border: 1px solid var(--border-subtle);
		border-radius: 3px;
		background: var(--surface-code);
		color: var(--inline-code-fg);
		font-size: 0.85em;
	}

	.doc-prose :global(kbd) {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-width: 1.4em;
		padding: 0.06rem 0.36rem;
		border: 1px solid var(--border);
		border-radius: 3px;
		background: var(--surface-raised);
		box-shadow: inset 0 -1px 0 var(--border-subtle);
		color: var(--text-secondary);
		font-family: var(--font-mono);
		font-size: 0.74rem;
		font-weight: 500;
		line-height: 1.25;
		white-space: nowrap;
		vertical-align: 0.04em;
	}

	/* Code blocks with Shiki dual theme */
	.doc-prose :global(.doc-codeblock) {
		margin: 1.15rem 0 1.35rem;
		border: 1px solid var(--border-subtle);
		border-radius: var(--radius-md);
		background: var(--surface-code);
		overflow: hidden;
	}

	.doc-prose :global(.doc-codeblock-header) {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		padding: 0.38rem 0.85rem;
		border-bottom: 1px solid var(--border-subtle);
		background: var(--surface-raised);
		font-family: var(--font-mono);
		font-size: 0.7rem;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--text-muted);
	}

	.doc-prose :global(.doc-codeblock-copy) {
		appearance: none;
		padding: 0.14rem 0.48rem;
		border: 1px solid var(--border);
		border-radius: 3px;
		background: var(--bg);
		color: var(--text-secondary);
		font-family: var(--font-mono);
		font-size: 0.68rem;
		letter-spacing: 0.03em;
		text-transform: none;
		cursor: pointer;
	}

	.doc-prose :global(.doc-codeblock-copy:hover) {
		border-color: var(--border-focused);
		color: var(--text-primary);
	}

	.doc-prose :global(.doc-codeblock-copy.is-copied) {
		border-color: var(--added);
		color: var(--added);
	}

	.doc-prose :global(.doc-codeblock pre.shiki) {
		margin: 0;
		padding: 0.85rem 1rem;
		overflow-x: auto;
		background: transparent !important;
		font-family: var(--font-mono);
		font-size: 0.83rem;
		line-height: 1.56;
		color: var(--text-primary);
	}

	.doc-prose :global(.doc-codeblock.is-diagram pre.shiki) {
		font-size: 0.78rem;
		line-height: 1.15;
	}

	.doc-prose :global(.shiki span) {
		color: var(--shiki-dark);
		font-style: var(--shiki-dark-font-style, normal);
	}

	:global(:root[data-theme="light"]) .doc-prose :global(.shiki span) {
		color: var(--shiki-light);
		font-style: var(--shiki-light-font-style, normal);
	}

	/* Lumiere ThreadNote-styled callouts */
	.doc-prose :global(.doc-callout) {
		margin: 1.3rem 0;
		border: 1px solid var(--border-focused);
		border-left: 3px solid var(--accent-brand);
		border-radius: var(--radius-md);
		background: var(--bg);
		overflow: hidden;
	}

	.doc-prose :global(.doc-callout-header) {
		display: flex;
		align-items: center;
		gap: 0.45rem;
		padding: 0.42rem 0.9rem;
		border-bottom: 1px solid var(--border-subtle);
		background: var(--selection-bg);
		font-family: var(--font-mono);
		font-size: 0.74rem;
	}

	.doc-prose :global(.doc-callout-dot) {
		width: 6px;
		height: 6px;
		background: var(--accent-brand);
		flex-shrink: 0;
	}

	.doc-prose :global(.doc-callout-author) {
		color: var(--text-primary);
		font-weight: 600;
	}

	.doc-prose :global(.doc-callout-sep) {
		color: var(--line-number);
	}

	.doc-prose :global(.doc-callout-kind) {
		color: var(--accent);
	}

	.doc-prose :global(.doc-callout-body) {
		padding: 0.85rem 0.95rem;
		color: var(--text-secondary);
		font-size: 0.92rem;
	}

	.doc-prose :global(.doc-callout-body > :last-child) {
		margin-bottom: 0;
	}

	/* Tables */
	.doc-prose :global(.doc-table-wrap) {
		margin: 1.15rem 0 1.4rem;
		overflow-x: auto;
		border: 1px solid var(--border-subtle);
		border-radius: var(--radius-md);
		background: var(--bg);
	}

	.doc-prose :global(table) {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.86rem;
		line-height: 1.48;
	}

	.doc-prose :global(thead) {
		background: var(--surface-code);
	}

	.doc-prose :global(th) {
		padding: 0.62rem 0.8rem;
		border-bottom: 1px solid var(--border);
		color: var(--text-primary);
		font-family: var(--font-mono);
		font-size: 0.76rem;
		font-weight: 600;
		text-align: left;
		white-space: nowrap;
	}

	.doc-prose :global(td) {
		padding: 0.56rem 0.8rem;
		border-bottom: 1px solid var(--border-subtle);
		color: var(--text-secondary);
		vertical-align: top;
	}

	.doc-prose :global(tbody tr:last-child td) {
		border-bottom: 0;
	}

	.doc-prose :global(tbody tr:hover) {
		background: var(--surface-code);
	}

	.doc-prose :global(table:has(th:nth-child(5)) th:first-child) {
		min-width: 205px;
	}

	.doc-prose :global(.comparison-perf td) {
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}

	.doc-prose :global(.comparison-perf td:first-child) {
		white-space: normal;
	}

	/* Screenshot cards & theme-switched benchmark SVGs */
	.doc-prose :global(.screenshot-grid) {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(290px, 1fr));
		gap: 1rem;
		margin: 1.35rem 0 1.75rem;
	}

	.doc-prose :global(.screenshot-card) {
		display: flex;
		flex-direction: column;
		margin: 0;
		border: 1px solid var(--border-subtle);
		border-radius: var(--radius-md);
		background: var(--surface-code);
		overflow: hidden;
	}

	.doc-prose :global(.screenshot-card img) {
		display: block;
		width: 100%;
		height: auto;
		border-bottom: 1px solid var(--border-subtle);
	}

	.doc-prose :global(.screenshot-card figcaption) {
		padding: 0.7rem 0.85rem;
		font-size: 0.82rem;
		line-height: 1.48;
		color: var(--text-muted);
	}

	.doc-prose :global(.bench-chart) {
		width: 100%;
		height: auto;
		margin: 1.15rem 0 1.35rem;
		padding: 0.75rem;
		border: 1px solid var(--border-subtle);
		border-radius: var(--radius-md);
		background: var(--surface-code);
	}

	.doc-prose :global(.bench-chart-dark) {
		display: block;
	}

	.doc-prose :global(.bench-chart-light) {
		display: none;
	}

	:global(:root[data-theme="light"]) .doc-prose :global(.bench-chart-dark) {
		display: none;
	}

	:global(:root[data-theme="light"]) .doc-prose :global(.bench-chart-light) {
		display: block;
	}

	/* Prev / Next pager */
	.doc-pager {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0.9rem;
		margin-top: 3rem;
		padding-top: 1.5rem;
		border-top: 1px solid var(--border-subtle);
	}

	.pager-card {
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
		padding: 0.85rem 1rem;
		border: 1px solid var(--border-subtle);
		border-radius: var(--radius-md);
		background: var(--surface-code);
		text-decoration: none;
	}

	.pager-card:hover {
		border-color: var(--border-focused);
		text-decoration: none;
	}

	.pager-next {
		text-align: right;
		align-items: flex-end;
	}

	.pager-meta {
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
		font-family: var(--font-mono);
		font-size: 0.72rem;
		color: var(--text-muted);
	}

	.pager-title {
		color: var(--text-primary);
		font-size: 0.92rem;
		font-weight: 500;
	}

	.pager-card:hover .pager-title {
		color: var(--accent);
	}

	/* Right-hand On This Page TOC */
	.doc-toc {
		position: sticky;
		top: calc(var(--header-height) + 1.5rem);
		width: 196px;
		flex-shrink: 0;
		max-height: calc(100dvh - var(--header-height) - var(--statusbar-height) - 3rem);
		overflow-y: auto;
	}

	.toc-title {
		margin-bottom: 0.65rem;
		font-family: var(--font-mono);
		font-size: 0.7rem;
		letter-spacing: 0.08em;
		color: var(--line-number);
	}

	.toc-list {
		list-style: none;
		margin: 0;
		padding: 0;
		border-left: 1px solid var(--border-subtle);
	}

	.toc-list li {
		margin: 0;
	}

	.toc-link {
		display: block;
		padding: 0.28rem 0 0.28rem 0.75rem;
		margin-left: -1px;
		border-left: 2px solid transparent;
		color: var(--text-muted);
		font-size: 0.8rem;
		line-height: 1.38;
		text-decoration: none;
	}

	.toc-list li.is-sub .toc-link {
		padding-left: 1.35rem;
		font-size: 0.76rem;
	}

	.toc-link:hover {
		color: var(--text-primary);
		text-decoration: none;
	}

	.toc-link.is-active {
		border-left-color: var(--accent-brand);
		color: var(--text-primary);
		font-weight: 500;
	}

	@media (max-width: 1180px) {
		.doc-toc {
			display: none;
		}
	}

	@media (max-width: 640px) {
		.doc-pager {
			grid-template-columns: 1fr;
		}

		.pager-next {
			text-align: left;
			align-items: flex-start;
		}
	}
</style>
