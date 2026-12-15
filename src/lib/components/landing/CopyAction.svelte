<script lang="ts">
	import type { Snippet } from 'svelte';
	import Icon from '$lib/components/docs/preview/Icon.svelte';
	import { copyText } from '$lib/components/docs/preview/lib/aiExport';

	type Props = { text: string; label: string; class?: string; size?: number; children?: Snippet };

	let { text, label, class: className, size = 14, children }: Props = $props();

	let feedback = $state('');
	let timer = 0;

	$effect(() => () => clearTimeout(timer));

	const copy = async () => {
		const success = await copyText(text);
		clearTimeout(timer);
		feedback = success ? 'Copied' : 'Copy failed';
		timer = window.setTimeout(() => (feedback = ''), 1600);
	};
</script>

<button type="button" class={className} onclick={copy} aria-label={feedback || label} aria-live="polite">
	{@render children?.()}
	<Icon name={!feedback ? 'Copy' : feedback === 'Copied' ? 'Check' : 'X'} {size} strokeWidth={1.75} />
</button>
