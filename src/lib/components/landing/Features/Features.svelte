<script lang="ts">
	import type { Component } from 'svelte';
	import Icon from '$lib/components/docs/preview/Icon.svelte';
	import { GITHUB_URL } from '$lib/constants/site';
	import { toolsLinkProps } from '$lib/utils/pro';
	import { TOTAL_COMPONENTS } from '../shared/catalog';
	import Collection from './Collection.svelte';
	import Editors from './Editors.svelte';
	import Discover from './Discover.svelte';
	import Stack from './Stack.svelte';
	import Connections from './Connections.svelte';
	import Community from './Community.svelte';
	import './Features.css';

	type Feature = { title: string; body: string; size: number; visual: Component; to: string; external?: boolean };

	const FEATURES: Feature[] = [
		{
			title: TOTAL_COMPONENTS + ' components',
			body: 'Explore text animations, galleries, menus and interactive backgrounds.',
			size: 5,
			visual: Collection,
			to: '/get-started/index'
		},
		{
			title: 'Visual editors',
			body: 'Make graphics, mockups and sounds in your browser.',
			size: 3,
			visual: Editors,
			to: '/tools',
			external: true
		},
		{
			title: 'Organized by category',
			body: 'Browse by category or search by name, effect or interaction.',
			size: 4,
			visual: Discover,
			to: '/get-started/index'
		},
		{
			title: 'Pick your CLI',
			body: 'Every component is TypeScript and Tailwind. Install it with shadcn or jsrepo.',
			size: 4,
			visual: Stack,
			to: '/get-started/installation'
		},
		{
			title: 'Use your coding agent',
			body: 'Connect your editor to the registry or copy a prompt with your exact settings.',
			size: 5,
			visual: Connections,
			to: '/get-started/mcp'
		},
		{
			title: 'Open source',
			body: 'Read the source, report a bug or contribute on GitHub.',
			size: 3,
			visual: Community,
			to: GITHUB_URL,
			external: true
		}
	];

	const linkProps = (feature: Feature) =>
		feature.to === GITHUB_URL
			? { href: feature.to, target: '_blank', rel: 'noopener noreferrer' }
			: feature.external
				? toolsLinkProps(feature.to, 'landing-features')
				: { href: feature.to };
</script>

<section class="ln-features-section" aria-labelledby="features-title">
	<div class="ln-features-inner">
		<header class="ln-section-heading">
			<h2 class="ln-features-title" id="features-title">What's inside</h2>
			<p>Every component comes with an interactive preview, editable source and installation instructions.</p>
		</header>
		<div class="ln-features-grid">
			{#each FEATURES as feature (feature.title)}
				{@const Visual = feature.visual}
				<article class="ln-features-card" style="--cols: {feature.size}">
					<div class="ln-features-art"><Visual /></div>
					<div class="ln-features-caption">
						<h3>
							<a {...linkProps(feature)}>
								{feature.title}
								{#if feature.external}
									<Icon name="ArrowUpRight" size={17} />
								{:else}
									<Icon name="ArrowRight" size={16} />
								{/if}
							</a>
						</h3>
						<p>{feature.body}</p>
					</div>
				</article>
			{/each}
		</div>
	</div>
</section>
