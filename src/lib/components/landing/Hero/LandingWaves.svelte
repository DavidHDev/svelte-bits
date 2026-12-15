<script lang="ts">
	import { onMount } from 'svelte';
	import { loadLibrary, type LibraryComponent } from '../shared/library';
	import type { QualityStep } from '../shared/adaptiveQuality.svelte';
	import './LandingWaves.css';

	type Values = Record<string, unknown> & { horizonColor: string; waveColor: string };

	type Props = { values: Values; step: QualityStep; visible: boolean; animate?: boolean };

	let { values, step, visible, animate = false }: Props = $props();

	const mix = (a: unknown, b: unknown, t: number) => {
		if (typeof b === 'number') return (a as number) + (b - (a as number)) * t;
		if (typeof b !== 'string' || b === a) return b;
		const from = parseInt(String(a).slice(1), 16);
		const to = parseInt(b.slice(1), 16);
		const channel = (shift: number) => Math.round(((from >> shift) & 255) * (1 - t) + ((to >> shift) & 255) * t);
		return `#${((channel(16) << 16) | (channel(8) << 8) | channel(0)).toString(16).padStart(6, '0')}`;
	};

	let node: HTMLDivElement;
	let failed = $state(false);
	let area = $state(900000);
	let GradientWaves = $state<LibraryComponent | null>(null);
	const dpr = $derived(Math.min(step.dpr, Math.sqrt(step.pixels / area)));

	const initial = () => values;
	let frame = $state.raw<Values>(initial());
	let current: Values = initial();

	onMount(() => {
		loadLibrary('Backgrounds/GradientWaves').then((component) => (GradientWaves = component));
		const onLoss = () => (failed = true);
		const observer = new ResizeObserver(([{ contentRect }]) => {
			if (contentRect.width && contentRect.height) area = contentRect.width * contentRect.height;
		});
		observer.observe(node);
		node.addEventListener('webglcontextlost', onLoss, true);
		return () => {
			observer.disconnect();
			node.removeEventListener('webglcontextlost', onLoss, true);
		};
	});

	$effect(() => {
		const target = values;
		const from = current;
		if (from === target) return;
		if (!animate || !visible) {
			current = target;
			frame = target;
			return;
		}
		const keys = Object.keys(target).filter((key) => from[key] !== target[key]);
		const start = performance.now();
		let id = 0;
		const tick = (now: number) => {
			const t = Math.min(1, (now - start) / 900);
			const ease = 1 - (1 - t) ** 3;
			const next = t < 1 ? { ...target } : target;
			if (t < 1) {
				for (const key of keys) next[key] = mix(from[key], target[key], ease);
				id = requestAnimationFrame(tick);
			}
			current = next;
			frame = next;
		};
		id = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(id);
	});
</script>

<div
	class="ln-waves"
	data-fallback={failed || undefined}
	bind:this={node}
	style:--horizon={values.horizonColor}
	style:--wave={values.waveColor}
>
	{#if !failed && GradientWaves}
		<GradientWaves
			{...(animate ? frame : values)}
			class="gradient-waves-container"
			{dpr}
			quality={step.quality}
			intro
			paused={!visible}
		/>
	{/if}
</div>
