<script lang="ts">
	import type { Snippet } from 'svelte';
	import { observeNearOnce } from './shared/motion';

	type Props = { class?: string; children: Snippet };

	let { class: className, children }: Props = $props();

	let node: HTMLDivElement;
	let entered = $state(false);

	$effect(() => observeNearOnce(node, () => (entered = true), '0px 0px -48px'));
</script>

<div bind:this={node} class={className} data-reveal={entered ? 'visible' : 'waiting'}>
	{@render children()}
</div>
