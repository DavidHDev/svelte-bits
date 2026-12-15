<script module lang="ts">
	type IconNode = [string, Record<string, string>][];

	const MEDIA = 'https://reactbits.dev';

	const TOOLS = [
		{
			id: 'background-studio',
			label: 'Background Studio',
			tagline: 'Animated backgrounds',
			path: '/tools/background-studio',
			icon: [
				['path', { d: 'M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z' }],
				['circle', { cx: '13.5', cy: '6.5', r: '.5', fill: 'currentColor' }],
				['circle', { cx: '17.5', cy: '10.5', r: '.5', fill: 'currentColor' }],
				['circle', { cx: '6.5', cy: '12.5', r: '.5', fill: 'currentColor' }],
				['circle', { cx: '8.5', cy: '7.5', r: '.5', fill: 'currentColor' }]
			] as IconNode
		},
		{
			id: 'center-stage',
			label: 'Center Stage',
			tagline: 'Product shots and mockups',
			path: '/tools/center-stage',
			icon: [
				['path', { d: 'm16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5' }],
				['rect', { x: '2', y: '6', width: '14', height: '12', rx: '2' }]
			] as IconNode
		},
		{
			id: 'shape-magic',
			label: 'Shape Magic',
			tagline: 'Logo marks and 3D materials',
			path: '/tools/shape-magic',
			icon: [
				['path', { d: 'M8.3 10a.7.7 0 0 1-.626-1.079L11.4 3a.7.7 0 0 1 1.198-.043L16.3 8.9a.7.7 0 0 1-.572 1.1Z' }],
				['rect', { x: '3', y: '14', width: '7', height: '7', rx: '1' }],
				['circle', { cx: '17.5', cy: '17.5', r: '3.5' }]
			] as IconNode
		},
		{
			id: 'texture-lab',
			label: 'Texture Lab',
			tagline: 'Photo and video effects',
			path: '/tools/texture-lab',
			icon: [
				['rect', { width: '18', height: '18', x: '3', y: '3', rx: '2', ry: '2' }],
				['circle', { cx: '9', cy: '9', r: '2' }],
				['path', { d: 'm21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21' }]
			] as IconNode
		},
		{
			id: 'sound-lab',
			label: 'Sound Lab',
			tagline: 'Interface and video sounds',
			path: '/tools/sound-lab',
			icon: [
				['path', { d: 'M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z' }],
				['path', { d: 'M16 9a5 5 0 0 1 0 6' }],
				['path', { d: 'M19.364 18.364a9 9 0 0 0 0-12.728' }]
			] as IconNode
		}
	];

	const BLURBS: Record<string, string> = {
		'background-studio': 'Tune a background and export the code, a 4K image or a looping video.',
		'center-stage': 'Turn a screenshot or recording into a product shot with device mockups.',
		'shape-magic': 'Draw a mark or import your SVG, then try it in chrome, glass or neon.',
		'texture-lab': 'Layer grain, halftone and ASCII effects on a photo, video or camera feed.',
		'sound-lab': 'Tune a sound and download it or install it in your app with one command.'
	};
</script>

<script lang="ts">
	import { onMount } from 'svelte';
	import Icon from '$lib/components/docs/preview/Icon.svelte';
	import { theme } from '$lib/theme.svelte';
	import { motion } from '$lib/motion.svelte';
	import { toolsLinkProps } from '$lib/utils/pro';
	import { observeVisible } from '../shared/motion';
	import './Tools.css';

	let mounted = $state(false);
	let gallery = $state<HTMLDivElement | null>(null);
	let list = $state<HTMLDivElement | null>(null);
	let visible = $state(false);
	let active = $state(0);
	let hovered = $state(false);
	let focused = $state(false);

	const mode = $derived(mounted && theme.isLight ? 'light' : 'dark');
	const playing = $derived(visible && !hovered && !focused && !motion.reduced);

	onMount(() => {
		mounted = true;
	});

	$effect(() => {
		if (!gallery) return;
		return observeVisible(gallery, (value) => (visible = value), '0px');
	});

	$effect(() => {
		if (!list) return;
		const el = list;
		const leave = () => (hovered = false);
		const blur = () => (focused = false);
		el.addEventListener('pointerleave', leave);
		el.addEventListener('focusout', blur);
		return () => {
			el.removeEventListener('pointerleave', leave);
			el.removeEventListener('focusout', blur);
		};
	});
</script>

<section class="ln-tools-section">
	<div class="ln-tools-inner">
		<header class="ln-section-heading">
			<h2 class="ln-tools-title">Free creative tools</h2>
			<a {...toolsLinkProps('/tools', 'landing-tools')}>
				Explore all {TOOLS.length} tools <Icon name="ArrowUpRight" size={16} />
			</a>
		</header>
		<div class="ln-tools-gallery" bind:this={gallery}>
			<div class="ln-tools-layout">
				<div class="ln-tools-list" bind:this={list}>
					{#each TOOLS as tool, i (tool.id)}
						<a
							{...toolsLinkProps(tool.path, `landing-tools-${tool.id}`)}
							class="ln-tools-card"
							data-active={active === i || undefined}
							onpointerenter={(event) => {
								if (event.pointerType === 'mouse') {
									hovered = true;
									active = i;
								}
							}}
							onfocus={() => {
								focused = true;
								active = i;
							}}
						>
							<svg
								xmlns="http://www.w3.org/2000/svg"
								width="20"
								height="20"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								stroke-width="1.65"
								stroke-linecap="round"
								stroke-linejoin="round"
								aria-hidden="true"
							>
								{#each tool.icon as [tag, attrs], index (index)}
									{#if tag === 'path'}
										<path {...attrs} />
									{:else if tag === 'circle'}
										<circle {...attrs} />
									{:else}
										<rect {...attrs} />
									{/if}
								{/each}
							</svg>
							<div>
								<h3>{tool.label}</h3>
								<p class="ln-tools-desc">{BLURBS[tool.id]}</p>
								<p class="ln-tools-tag">{tool.tagline}</p>
							</div>
							<Icon name="ArrowUpRight" size={16} strokeWidth={1.7} />
							{#if active === i && !motion.reduced}
								<span
									class="ln-tools-progress"
									aria-hidden="true"
									style:animation-play-state={playing ? 'running' : 'paused'}
									onanimationend={() => (active = (i + 1) % TOOLS.length)}
								></span>
							{/if}
						</a>
					{/each}
				</div>
				<div class="ln-tools-frame" aria-hidden="true">
					<div class="ln-tools-shots">
						{#each TOOLS as tool, i (tool.id)}
							<img
								class={i === active ? 'is-active' : ''}
								src="{MEDIA}/assets/tools/{tool.id}-{mode}.webp"
								alt=""
								width="1680"
								height="1040"
								loading="lazy"
								decoding="async"
								draggable="false"
							/>
						{/each}
					</div>
				</div>
			</div>
		</div>
	</div>
</section>
