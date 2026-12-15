<script lang="ts">
	import { onMount } from 'svelte';
	import { ArrowUpRight01Icon, Copy01Icon, Tick02Icon } from '@hugeicons/core-free-icons';
	import HugeIcon from '$lib/components/common/HugeIcon.svelte';
	import { theme } from '$lib/theme.svelte';
	import { motion } from '$lib/motion.svelte';
	import { jsrepoAddSnippet } from '$lib/constants/cli';
	import { gradientWavesPresets } from '../shared/library';
	import { adaptiveQuality } from '../shared/adaptiveQuality.svelte';
	import { observeVisible } from '../shared/motion';
	import HeroIntro from './HeroIntro.svelte';
	import HeroDots from './HeroDots.svelte';
	import HeroWindow from './HeroWindow.svelte';
	import HeroTerminal from './HeroTerminal.svelte';
	import LandingWaves from './LandingWaves.svelte';
	import ScrubNumber from './ScrubNumber.svelte';
	import ScrubColor from './ScrubColor.svelte';
	import type { Field } from './hero';
	import './HeroFrame.css';

	const FALLBACK_LOOK = {
		horizonColor: '#ff3e00',
		waveColor: '#ffb089',
		crestColor: '#ffffff',
		lightMode: false,
		speed: 0.4,
		amplitude: 2.5,
		waveScale: 0.6,
		waveRatio: 0.9,
		swell: 35,
		turbulence: 20,
		tilt: 64,
		zoom: 1,
		height: 5.5,
		fogDepth: 15,
		relief: 1,
		lightAngle: 120,
		sheen: 0,
		brightness: 1,
		opacity: 1,
		grain: 0.2
	};

	const LOOK = gradientWavesPresets?.LOOK ?? FALLBACK_LOOK;
	const presetProps = (value: string, options: { light: boolean; defaults: Record<string, unknown> }) =>
		gradientWavesPresets ? gradientWavesPresets.presetProps(value, options) : { ...FALLBACK_LOOK };

	const ORDER = ['ocean', 'dune', 'dusk', 'silk', 'aurora'];
	const presetOptions = gradientWavesPresets?.PRESET_OPTIONS ?? [];
	const OPTIONS = ORDER.map((value) => presetOptions.find((option) => option.value === value)).filter(
		(option): option is { value: string; label: string } => Boolean(option)
	);
	const FIRST = 'dusk';
	const STAGE = { tilt: 40 };
	const INSTALL = jsrepoAddSnippet('gradient-waves', 'npm');
	const FIELDS: Field[] = [
		{ name: 'waveColor', type: 'color', label: 'Wave color' },
		{ name: 'amplitude', min: 0, max: 5, step: 0.05, label: 'Amplitude' },
		{ name: 'swell', min: 0, max: 40, step: 0.5, label: 'Swell' },
		{ name: 'lightAngle', min: -180, max: 180, step: 1, label: 'Light angle' },
		{ name: 'speed', min: 0, max: 1.5, step: 0.01, label: 'Speed' }
	];
	const HINTS = ['amplitude', 'swell'];
	const SWATCHES = {
		dark: ['#fb923c', '#f9a8d4', '#ff3e00', '#38bdf8', '#34d399', '#fde68a', '#e4e4e7'],
		light: ['#fb923c', '#f472b6', '#ff3e00', '#38bdf8', '#34d399', '#facc15', '#a1a1aa']
	};
	const CYCLE_MS = 6000;

	type Values = Record<string, unknown> & { horizonColor: string; waveColor: string; crestColor: string };

	const lookFor = (preset: string, light: boolean) =>
		({ ...presetProps(preset, { light, defaults: LOOK }), ...STAGE }) as unknown as Values;

	let mounted = $state(false);
	const light = $derived(mounted && theme.isLight);
	let preset = $state(FIRST);
	let edits = $state<Record<string, unknown> | null>(null);
	const values = $derived({ ...lookFor(preset, light), ...edits } as Values);
	let stageEl = $state<HTMLDivElement | null>(null);
	let visible = $state(false);
	const hover = typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
	const reduced = $derived(motion.reduced);
	const quality = adaptiveQuality(() => visible && !reduced);
	const step = $derived(quality.step);
	let auto = $state(true);
	let hold = $state(false);
	let copied = $state(false);

	onMount(() => {
		mounted = true;
	});

	$effect(() => {
		if (!stageEl) return;
		return observeVisible(stageEl, (value) => (visible = value), '0px');
	});

	$effect(() => {
		const stage = stageEl;
		if (!stage || !(visible && hover && !reduced && !step.lite)) return;
		const desktop = window.matchMedia('(min-width: 769px)');
		const layers = Array.from(stage.querySelectorAll<HTMLElement>('[data-depth]'), (node) => ({
			node,
			x: Number(node.dataset.depth),
			y: Number(node.dataset.depthY ?? node.dataset.depth)
		}));
		let frame = 0;
		let last = 0;
		let x = 0;
		let y = 0;
		let tx = 0;
		let ty = 0;
		const tick = (now: number) => {
			const dt = last ? Math.min(64, now - last) : 16;
			const ease = 1 - Math.exp(-dt / 220);
			x += (tx - x) * ease;
			y += (ty - y) * ease;
			for (const layer of layers) {
				layer.node.style.translate = `${(x * layer.x).toFixed(2)}px ${(y * layer.y).toFixed(2)}px`;
			}
			const moving = Math.abs(tx - x) + Math.abs(ty - y) > 0.002;
			last = moving ? now : 0;
			frame = moving ? requestAnimationFrame(tick) : 0;
		};
		const move = (event: PointerEvent) => {
			if (event.pointerType === 'touch' || !desktop.matches) return;
			tx = event.clientX / window.innerWidth - 0.5;
			ty = event.clientY / window.innerHeight - 0.5;
			if (!frame) frame = requestAnimationFrame(tick);
		};
		window.addEventListener('pointermove', move, { passive: true });
		return () => {
			window.removeEventListener('pointermove', move);
			cancelAnimationFrame(frame);
			for (const layer of layers) layer.node.style.translate = '';
		};
	});

	const pick = (value: string) => {
		auto = false;
		edits = null;
		preset = value;
	};

	const set = (name: string, value: unknown) => {
		auto = false;
		edits = { ...edits, [name]: value };
	};

	$effect(() => {
		if (!auto || hold || !visible || reduced || OPTIONS.length === 0) return;
		const current = preset;
		const timer = window.setTimeout(() => {
			const index = OPTIONS.findIndex((option) => option.value === current);
			preset = OPTIONS[(index + 1) % OPTIONS.length].value;
		}, CYCLE_MS);
		return () => window.clearTimeout(timer);
	});

	const presets = $derived(
		OPTIONS.map((option) => {
			const look = lookFor(option.value, light);
			return {
				...option,
				colors: [look.horizonColor, look.waveColor, look.crestColor],
				hint: HINTS.map((name) => `${name} ${look[name]}`).join(' · ')
			};
		})
	);

	const activeIndex = $derived(edits ? -1 : OPTIONS.findIndex((option) => option.value === preset));

	const copy = () => {
		navigator.clipboard?.writeText(INSTALL);
		copied = true;
		window.setTimeout(() => (copied = false), 1400);
	};
</script>

<section class="ln-hero lh" style:--lh-accent={values.waveColor}>
	<HeroDots motion={!reduced && !step.lite} {hover} {values} />
	<div class="lh-inner">
		<HeroIntro />

		<div class="lh-stage" bind:this={stageEl}>
			<div class="lh-art" data-depth="-12" data-depth-y="-9" aria-hidden="true">
				{#key reduced}
					<LandingWaves {values} {step} {visible} animate={!edits && !reduced} />
				{/key}
			</div>

			<HeroWindow depth={10} title="Terminal" class="lh-terminal">
				{#snippet action()}
					<button type="button" class="lh-window-action" onclick={copy} aria-label="Copy install command">
						<HugeIcon icon={copied ? Tick02Icon : Copy01Icon} size={13} strokeWidth={1.8} />
					</button>
				{/snippet}
				<HeroTerminal command={INSTALL} {reduced} />
			</HeroWindow>

			<HeroWindow depth={14} title="Hero.svelte" class="lh-code">
				<pre class="lh-pre"><code><span class="lh-line"><span class="lh-punc">&lt;</span><span class="lh-kw">script</span> <span class="lh-attr">lang</span><span class="lh-punc">=</span><span class="lh-str">"ts"</span><span class="lh-punc">&gt;</span></span><span class="lh-line">  <span class="lh-kw">import</span> GradientWaves <span class="lh-kw">from</span> <span class="lh-str">'./GradientWaves.svelte'</span>;</span><span class="lh-line"><span class="lh-punc">&lt;/</span><span class="lh-kw">script</span><span class="lh-punc">&gt;</span></span><span class="lh-line"> </span><span class="lh-line"><span class="lh-punc">&lt;</span>GradientWaves</span>{#each FIELDS as field (field.name)}<span class="lh-line">  <span class="lh-attr">{field.name}</span><span class="lh-punc">=</span>{#if field.type === 'color'}<ScrubColor
										value={String(values[field.name])}
										label={field.label}
										swatches={SWATCHES[light ? 'light' : 'dark']}
										onChange={(value) => set(field.name, value)}
									/>{:else}<span class="lh-punc">{'{'}</span><ScrubNumber
										value={Number(values[field.name])}
										field={{ ...field, min: field.min ?? 0, max: field.max ?? 1, step: field.step ?? 1 }}
										onChange={(value) => set(field.name, value)}
									/><span class="lh-punc">}</span>{/if}</span>{/each}<span class="lh-line"><span class="lh-punc">/&gt;</span></span></code></pre>
			</HeroWindow>

			{#if presets.length > 0}
				<HeroWindow
					depth={22}
					title="Presets"
					class="lh-presets"
					onpointerenter={() => (hold = true)}
					onpointerleave={() => (hold = false)}
				>
					{#snippet status()}
						<a href="/backgrounds/gradient-waves" class="lh-studio">
							Open Gradient Waves
							<HugeIcon icon={ArrowUpRight01Icon} size={14} strokeWidth={1.8} />
						</a>
					{/snippet}
					<div class="lh-preset-list" role="radiogroup" aria-label="Presets">
						<span
							class="lh-preset-thumb"
							aria-hidden="true"
							data-hidden={activeIndex < 0 ? '' : undefined}
							style:--i={Math.max(0, activeIndex)}
						></span>
						{#each presets as option (option.value)}
							<button
								type="button"
								role="radio"
								aria-checked={!edits && preset === option.value}
								class="lh-preset"
								onclick={() => pick(option.value)}
							>
								<span class="lh-preset-swatches" aria-hidden="true">
									{#each option.colors as color, index (`${color}-${index}`)}
										<i style:background={color}></i>
									{/each}
								</span>
								<span class="lh-preset-name">{option.label}</span>
								<span class="lh-preset-hint">{option.hint}</span>
							</button>
						{/each}
					</div>
				</HeroWindow>
			{/if}
		</div>
	</div>
</section>
