<script lang="ts">
	import Icon from '$lib/components/docs/preview/Icon.svelte';
	import type { DocsIconName } from '$lib/components/docs/preview/lib/icons';
	import { componentMetadata } from '$lib/constants/information';
	import { observeNearOnce } from '../shared/motion';

	const COLLECTIONS: [string, string, DocsIconName, string[]][] = [
		['Text Animations', 'text-animations', 'Type', ['StrokeText', 'EchoText', 'DepthText']],
		['Animations', 'animations', 'Sparkles', ['DitherVeil', 'CrystalizedBall', 'Strands']],
		['Backgrounds', 'backgrounds', 'Layers', ['HoloMosaic', 'GradientWaves', 'LineWaves']],
		['Components', 'components', 'Boxes', ['FlexCarousel', 'CircularCarousel', 'MorphSlider']],
		['Micro', 'micro', 'MousePointerClick', ['PulseHeart', 'SquishSwitch', 'TearTicket']]
	];

	let node: HTMLElement;
	let near = $state(false);

	$effect(() => observeNearOnce(node, () => (near = true), '320px 0px'));
</script>

<nav bind:this={node} class="ln-feat-collections" aria-label="Component categories">
	{#each COLLECTIONS as [name, slug, icon, samples] (slug)}
		<a href={'/c/' + slug}>
			<Icon name={icon} size={16} strokeWidth={1.6} />
			{name}
			<span>
				{#if near}
					{#each samples as sample (sample)}
						<img
							src={componentMetadata[name.replace(' ', '') + '/' + sample].videoUrl.replace('.webm', '.webp')}
							alt=""
							decoding="async"
						/>
					{/each}
				{/if}
			</span>
		</a>
	{/each}
</nav>
