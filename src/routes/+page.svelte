<script lang="ts">
	import { onMount, type Component } from 'svelte';
	import Navbar from '$lib/components/landing/Navbar/Navbar.svelte';
	import Hero from '$lib/components/landing/Hero/Hero.svelte';

	const TITLE = 'Svelte Bits — Free Animated Svelte Components';

	let LandingSections = $state<Component | null>(null);

	onMount(() => {
		let cancelled = false;
		const hash = window.location.hash;
		const target = hash ? document.getElementById(hash.slice(1)) : null;
		if (target) target.scrollIntoView();
		else window.scrollTo(0, 0);
		const load = async () => {
			if (!window.location.hash && window.requestIdleCallback) {
				await new Promise((resolve) => window.requestIdleCallback(resolve, { timeout: 200 }));
			}
			const module = await import('$lib/components/landing/LandingSections.svelte');
			if (!cancelled) LandingSections = module.default;
		};
		load();
		return () => {
			cancelled = true;
		};
	});
</script>

<svelte:head>
	<title>{TITLE}</title>
</svelte:head>

<section class="landing-wrapper">
	<Navbar />
	<Hero />
	{#if LandingSections}
		<LandingSections />
	{/if}
</section>
