<script lang="ts">
	import { toast } from 'svelte-sonner';
	import HugeiconsIcon from '$lib/components/common/HugeIcon.svelte';
	import { ArrowDown01Icon, Copy01Icon, Tick02Icon } from '@hugeicons/core-free-icons';
	import DocsMenu from '$lib/components/docs/preview/DocsMenu.svelte';
	import AIMenuItem from '$lib/components/docs/preview/AIMenuItem.svelte';
	import { copyText, openInAI } from '$lib/components/docs/preview/lib/aiExport';
	import { sectionToMarkdown } from '$lib/utils/docsMarkdown';

	const AI_ITEMS = [
		{ key: 'chatgpt', label: 'Open in ChatGPT', icon: 'SiOpenai' },
		{ key: 'claude', label: 'Open in Claude', icon: 'SiClaude' }
	] as const;

	let rootEl = $state<HTMLElement | null>(null);
	let copied = $state(false);
	let timer: ReturnType<typeof setTimeout> | undefined;

	const getMarkdown = () => sectionToMarkdown(rootEl?.closest('.docs-section'));

	async function handleCopy() {
		const md = getMarkdown();
		if (!md) return;
		if (await copyText(md)) {
			copied = true;
			toast.success('Page copied as Markdown');
			clearTimeout(timer);
			timer = setTimeout(() => (copied = false), 2000);
		} else {
			toast.error('Could not copy to clipboard');
		}
	}

	function handleOpen(providerKey: 'chatgpt' | 'claude') {
		const md = getMarkdown();
		if (!md) return;
		openInAI(providerKey, { prompt: `Read the Svelte Bits documentation below, then help me apply it.\n\n${md}` });
	}

	$effect(() => () => clearTimeout(timer));
</script>

<div class="docs-page-actions docs-track" bind:this={rootEl}>
	<button
		type="button"
		class="docs-page-action docs-page-action-primary"
		onclick={handleCopy}
		aria-label="Copy this page as Markdown"
	>
		<span aria-hidden={copied}>
			<HugeiconsIcon icon={Copy01Icon} size={15} strokeWidth={1.7} aria-hidden="true" />
			<span>Copy as Markdown</span>
		</span>
		{#if copied}
			<span>
				<HugeiconsIcon icon={Tick02Icon} size={15} strokeWidth={1.8} aria-hidden="true" />
				<span>Copied</span>
			</span>
		{/if}
	</button>

	<DocsMenu placement="bottom-end" gutter={11} shift={-3} minWidth="192px" contentClass="docs-menu docs-choice-menu">
		{#snippet trigger({ props })}
			<button type="button" class="docs-page-action docs-page-action-more" aria-label="More AI actions" {...props}>
				<HugeiconsIcon icon={ArrowDown01Icon} size={14} strokeWidth={1.8} aria-hidden="true" />
			</button>
		{/snippet}
		{#each AI_ITEMS as item (item.key)}
			<AIMenuItem item={{ ...item, run: () => handleOpen(item.key) }} done={null} external />
		{/each}
	</DocsMenu>
</div>
