<script lang="ts">
	import '../app.css';
	import '$lib/css/toasts.css';
	import type { Component } from 'svelte';
	import { installThemeShortcut } from '$lib/theme.svelte';
	import '$lib/motion.svelte';
	import Icon from '$lib/components/docs/preview/Icon.svelte';

	let { children } = $props();

	let Toaster = $state<Component<Record<string, unknown>> | null>(null);

	$effect(() => installThemeShortcut());

	$effect(() => {
		import('svelte-sonner').then((module) => {
			Toaster = module.Toaster as unknown as Component<Record<string, unknown>>;
		});
	});
</script>

{#snippet successIcon()}
	<Icon name="Check" size={16} strokeWidth={2.2} />
{/snippet}

{#snippet errorIcon()}
	<Icon name="LuCircleAlert" size={16} />
{/snippet}

{#snippet infoIcon()}
	<Icon name="LuInfo" size={16} />
{/snippet}

{@render children()}

{#if Toaster}
	<Toaster
		class="rb-toasts"
		position="bottom-right"
		offset="32px"
		expand
		gap={8}
		visibleToasts={2}
		{successIcon}
		{errorIcon}
		{infoIcon}
	/>
{/if}
