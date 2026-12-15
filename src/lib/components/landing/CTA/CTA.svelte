<script lang="ts">
	import { onMount } from 'svelte';
	import PackIcon from '../shared/PackIcon.svelte';
	import { FiArrowRight } from 'svelte-icons-pack/fi';
	import { theme } from '$lib/theme.svelte';
	import { motion } from '$lib/motion.svelte';
	import { TOTAL_COMPONENTS } from '../shared/catalog';
	import { gradientWavesPresets } from '../shared/library';
	import { observeNearOnce, observeVisible } from '../shared/motion';
	import { adaptiveQuality } from '../shared/adaptiveQuality.svelte';
	import LandingWaves from '../Hero/LandingWaves.svelte';
	import './CTA.css';

	type Values = Record<string, unknown> & { horizonColor: string; waveColor: string };

	let mounted = $state(false);
	const light = $derived(mounted && theme.isLight);
	let card = $state<HTMLDivElement | null>(null);
	let near = $state(false);
	let visible = $state(false);
	const reduced = $derived(motion.reduced);
	const quality = adaptiveQuality(() => visible && !reduced);
	const step = $derived(quality.step);

	onMount(() => {
		mounted = true;
	});

	$effect(() => {
		if (!card || near) return;
		return observeNearOnce(card, () => (near = true), '180px');
	});

	$effect(() => {
		if (!card) return;
		return observeVisible(card, (value) => (visible = value), '0px');
	});

	const values = $derived(
		gradientWavesPresets
			? ({
					...gradientWavesPresets.presetProps('silk', { light, defaults: gradientWavesPresets.LOOK }),
					tilt: 58
				} as unknown as Values)
			: null
	);
</script>

<div class="ln-cta-card" bind:this={card}>
	{#if near && !reduced && values}
		<div class="ln-cta-bg" aria-hidden="true">
			<LandingWaves {values} {step} {visible} />
		</div>
	{/if}
	<h2 class="ln-cta-headline">Build something people remember.</h2>

	<p class="ln-cta-sub">
		Start with any of the {TOTAL_COMPONENTS} components. They are free, open source and installed as Svelte source you
		own.
	</p>

	<div class="ln-cta-buttons">
		<a href="/get-started/index" class="ln-cta-btn ln-cta-btn--primary">
			Browse components <PackIcon src={FiArrowRight} size={15} />
		</a>
		<a href="/get-started/introduction" class="ln-cta-btn ln-cta-btn--secondary">Read the docs</a>
	</div>
</div>
