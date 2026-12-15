<script lang="ts">
	import { componentMetadata } from '$lib/constants/information';
	import { observeNearOnce } from '../shared/motion';

	const COVERS = [
		'Backgrounds/HoloMosaic',
		'Backgrounds/LineWaves',
		'Animations/DitherVeil',
		'Backgrounds/LiquidChrome',
		'Components/MorphSlider'
	];

	let node: HTMLDivElement;
	let near = $state(false);

	$effect(() => observeNearOnce(node, () => (near = true), '160px 0px'));
</script>

<div bind:this={node} class="ln-feat-covers">
	{#each COVERS as key, index (key)}
		{@const { name, docsUrl, videoUrl } = componentMetadata[key]}
		<a
			href={new URL(docsUrl).pathname}
			style="--n: {index - 2}; --d: {Math.abs(index - 2)}"
			aria-label={name.replace(/([a-z])([A-Z])/g, '$1 $2')}
		>
			<span>
				{#if near}
					<img src={videoUrl.replace('.webm', '.webp')} alt="" decoding="async" />
				{/if}
			</span>
		</a>
	{/each}
</div>
