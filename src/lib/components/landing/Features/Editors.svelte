<script lang="ts">
	import {
		Image02Icon,
		PaintBoardIcon,
		Shapes01Icon,
		Video01Icon,
		VolumeHighIcon
	} from '@hugeicons/core-free-icons';
	import HugeIcon from '$lib/components/common/HugeIcon.svelte';
	import Icon from '$lib/components/docs/preview/Icon.svelte';
	import { toolsLinkProps } from '$lib/utils/pro';
	import { observeNearOnce } from '../shared/motion';

	const TOOLS = [
		{ id: 'background-studio', label: 'Background Studio', path: '/tools/background-studio', icon: PaintBoardIcon },
		{ id: 'center-stage', label: 'Center Stage', path: '/tools/center-stage', icon: Video01Icon },
		{ id: 'shape-magic', label: 'Shape Magic', path: '/tools/shape-magic', icon: Shapes01Icon },
		{ id: 'texture-lab', label: 'Texture Lab', path: '/tools/texture-lab', icon: Image02Icon },
		{ id: 'sound-lab', label: 'Sound Lab', path: '/tools/sound-lab', icon: VolumeHighIcon }
	];

	let node: HTMLDivElement;
	let near = $state(false);
	let active = $state(0);

	$effect(() => observeNearOnce(node, () => (near = true), '320px 0px'));
</script>

<div bind:this={node} class="ln-feat-tools">
	{#if near}
		<img src="/video/beams.webp" alt="" decoding="async" />
	{/if}
	<div class="ln-feat-dock" style="--active: {active}">
		{#each TOOLS as tool, index (tool.id)}
			<a
				{...toolsLinkProps(tool.path, `landing-features-${tool.id}`)}
				aria-label={tool.label}
				onpointerenter={() => (active = index)}
				onfocus={() => (active = index)}
			>
				<HugeIcon icon={tool.icon} size={20} strokeWidth={1.7} />
			</a>
		{/each}
		<div class="ln-feat-labels" aria-hidden="true">
			{#each TOOLS as tool, index (tool.id)}
				<span data-active={String(index === active)} style="--offset: {Math.sign(index - active)}">
					{tool.label} <Icon name="ArrowUpRight" size={13} />
				</span>
			{/each}
		</div>
	</div>
</div>
