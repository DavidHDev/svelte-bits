<script module lang="ts">
	import { componentMetadata } from '$lib/constants/information';

	const EXCLUDED_PREVIEWS = new Set(['GlowCursor', 'DriftWall']);
	const UNBRANDED_PREVIEWS: Record<string, string> = {
		TechText: 'TextAnimations/StrokeText',
		ElectricLogo: 'Animations/Strands'
	};
	const NEWEST = Object.values(componentMetadata)
		.filter(
			(item) =>
				item.category !== 'Micro' && !item.hidden && item.videoUrl && item.added && !EXCLUDED_PREVIEWS.has(item.name)
		)
		.sort((a, b) => b.added.localeCompare(a.added) || a.name.localeCompare(b.name))
		.map((item) => (item.name in UNBRANDED_PREVIEWS ? componentMetadata[UNBRANDED_PREVIEWS[item.name]] : item));

	const ROWS = [
		{ speed: -0.039, start: 0.41, ranks: [17, 12, 4, 2, 10, 13, 11] },
		{ speed: 0.048, start: -0.1, ranks: [16, 6, 0, 14, 15, 5, 7] },
		{ speed: -0.038, start: -0.38, ranks: [20, 18, 8, 1, 3, 19, 9] },
		{ speed: 0.044, start: 0.24, ranks: [26, 21, 22, 25, 23, 24, 27] }
	];

	const CLIPS = ROWS.flatMap(({ ranks, speed, start }, row) =>
		ranks.map((rank, index) => {
			const { name, docsUrl, videoUrl } = NEWEST[rank];
			const offset = index - Math.floor(ranks.length / 2) + start;
			const direction = Math.sign(speed);
			return {
				row,
				style: [
					`--row: ${row - (ROWS.length - 1) / 2}`,
					`--steps: ${ranks.length * direction}`,
					`animation-duration: ${ranks.length / Math.abs(speed)}s`,
					`animation-delay: ${-(ranks.length / 2 + offset * direction) / Math.abs(speed)}s`
				].join('; '),
				label: name.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2'),
				path: new URL(docsUrl).pathname,
				source: videoUrl.replace(/\.webm$/, '')
			};
		})
	);

	const DESKTOP_POINTER_QUERY = '(min-width: 968px) and (hover: hover) and (pointer: fine)';

	type NetworkInformation = EventTarget & { saveData?: boolean; effectiveType?: string };

	const connection = () => {
		const nav = navigator as Navigator & {
			connection?: NetworkInformation;
			mozConnection?: NetworkInformation;
			webkitConnection?: NetworkInformation;
		};
		return nav.connection || nav.mozConnection || nav.webkitConnection;
	};

	const mediaPreference = () => {
		if (typeof window === 'undefined') return false;
		const info = connection();
		return !(Boolean(info?.saveData) || ['slow-2g', '2g'].includes(info?.effectiveType ?? ''));
	};
</script>

<script lang="ts">
	import { onMount } from 'svelte';
	import Icon from '$lib/components/docs/preview/Icon.svelte';
	import { theme } from '$lib/theme.svelte';
	import { motion } from '$lib/motion.svelte';
	import { TOTAL_COMPONENTS } from '../shared/catalog';
	import { observeNearOnce, observeVisible } from '../shared/motion';
	import ClipPreview from './ClipPreview.svelte';
	import './LiveDemo.css';

	let mounted = $state(false);
	let section: HTMLElement;
	let panel: HTMLDivElement;
	let near = $state(false);
	let visible = $state(false);
	let playing = $state<number[]>([]);
	let mediaAllowed = $state(mediaPreference());

	const light = $derived(mounted && theme.isLight);
	const allowVideo = $derived(mediaAllowed && !motion.reduced);

	onMount(() => {
		mounted = true;
	});

	$effect(() => observeNearOnce(section, () => (near = true), '480px 0px'));

	$effect(() => observeVisible(panel, (next) => (visible = next), '0px'));

	$effect(() => {
		const pointerQuery = window.matchMedia(DESKTOP_POINTER_QUERY);
		const info = connection();
		const update = () => (mediaAllowed = mediaPreference());
		pointerQuery.addEventListener?.('change', update);
		info?.addEventListener?.('change', update);
		update();
		return () => {
			pointerQuery.removeEventListener?.('change', update);
			info?.removeEventListener?.('change', update);
		};
	});

	$effect(() => {
		if (!near || typeof IntersectionObserver === 'undefined') return;
		const tiles = Array.from(panel.children) as HTMLElement[];
		const focus = new IntersectionObserver(
			(entries) => {
				for (const { target, intersectionRatio } of entries)
					(target as HTMLElement).tabIndex = intersectionRatio >= 0.5 ? 0 : -1;
			},
			{ root: panel, threshold: 0.5 }
		);
		tiles.forEach((tile) => focus.observe(tile));
		return () => focus.disconnect();
	});

	$effect(() => {
		if (!near || !allowVideo || typeof IntersectionObserver === 'undefined') return;
		const lite = document.documentElement.hasAttribute('data-lite') || window.matchMedia('(pointer: coarse)').matches;
		const tiles = Array.from(panel.children);
		const centered = new Map<number, number>();
		const previews = new IntersectionObserver(
			(entries) => {
				for (const { target, isIntersecting } of entries) {
					const index = tiles.indexOf(target);
					const { row } = CLIPS[index];
					if (isIntersecting) centered.set(row, index);
					else if (centered.get(row) === index) centered.delete(row);
				}
				playing = Array.from(centered.values());
			},
			{ rootMargin: '0px -48.5%' }
		);
		CLIPS.forEach(({ row }, index) => {
			if (row === 1 || (row === 2 && !lite)) previews.observe(tiles[index]);
		});
		return () => previews.disconnect();
	});
</script>

<section class="ln-demo-section" bind:this={section} aria-labelledby="ln-demo-title">
	<header class="ln-section-heading ln-demo-heading">
		<h2 class="ln-demo-title" id="ln-demo-title">See them in action</h2>
		<a href="/get-started/index">
			Browse all {TOTAL_COMPONENTS} components <Icon name="ArrowRight" size={15} />
		</a>
	</header>
	<div class="ln-demo-panorama" bind:this={panel} data-running={visible || undefined}>
		{#if near}
			{#each CLIPS as { path, label, source, style }, i (path)}
				{@const asset = light ? `${source}-light` : source}
				<a class="ln-demo-tile" {style} href={path} aria-label={label} draggable="false">
					<img src={`${asset}.webp`} loading="lazy" decoding="async" alt="" draggable="false" />
					{#if visible && allowVideo && playing.includes(i)}
						<ClipPreview {asset} />
					{/if}
					<span>
						{label} <Icon name="ArrowUpRight" size={14} />
					</span>
				</a>
			{/each}
		{/if}
	</div>
</section>
