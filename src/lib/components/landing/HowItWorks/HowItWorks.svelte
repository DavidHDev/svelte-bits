<script lang="ts">
	import type { Component } from 'svelte';
	import Icon from '$lib/components/docs/preview/Icon.svelte';
	import { jsrepoAddSnippet } from '$lib/constants/cli';
	import { registryUrl } from '$lib/components/docs/preview/lib/aiExport';
	import { PRESETS } from '$lib/components/docs/pages/presets/Grainient';
	import { motion } from '$lib/motion.svelte';
	import { observeNearOnce } from '../shared/motion';
	import AgentIcon from '../Agents/AgentIcon.svelte';
	import CopyAction from '../CopyAction.svelte';
	import './HowItWorks.css';

	const METHODS = ['Terminal', 'Claude Code', 'Cursor', 'Codex'];
	const PALETTES = ['Ember', 'Lagoon', 'Dusk', 'Satin'];
	const COMMAND = jsrepoAddSnippet('grainient', 'npm');

	let palette = $state(PALETTES[0]);
	let showCode = $state(false);
	let method = $state('Terminal');

	const settings = $derived(PRESETS[palette.toLowerCase()]);
	const usage = $derived(
		[
			'<script lang="ts">',
			"  import Grainient from './Grainient.svelte';",
			'</' + 'script>',
			'',
			'<Grainient',
			"  colors={['" + settings.colors.join("', '") + "']}",
			'  angle={' + settings.angle + '}',
			'  flow={' + settings.flow + '}',
			'  bands={' + settings.bands + '}',
			'  silk={' + settings.silk + '}',
			'  softness={' + settings.softness + '}',
			'  intro={false}',
			'/>'
		].join('\n')
	);

	const cli = $derived(method === 'Terminal');
	const request = $derived(
		'Add the Svelte Bits Grainient background to my hero section using the ' + palette + ' palette.'
	);
	const prompt = $derived(
		[
			request,
			'Install the TypeScript and Tailwind version with ' + COMMAND + '.',
			'Registry source and dependencies: ' + registryUrl('grainient'),
			'Apply these settings behind the existing hero content and keep the text readable.',
			usage
		].join('\n\n')
	);

	let previewEl = $state<HTMLDivElement>();
	let near = $state(false);
	let Grainient = $state<Component<Record<string, unknown>> | null>(null);
	let previewDpr = $state(1);

	$effect(() => {
		if (!previewEl || near) return;
		return observeNearOnce(previewEl, () => (near = true), '240px 0px');
	});

	$effect(() => {
		if (!near || motion.reduced || Grainient) return;
		const lite = document.documentElement.hasAttribute('data-lite');
		previewDpr = lite ? 0.8 : Math.min(window.devicePixelRatio || 1, 1.15);
		let cancelled = false;
		import('$lib/components/library/Backgrounds/Grainient/Grainient.svelte').then((module) => {
			if (!cancelled) Grainient = module.default as unknown as Component<Record<string, unknown>>;
		});
		return () => {
			cancelled = true;
		};
	});
</script>

<section class="ln-how-section" aria-labelledby="ln-how-title">
	<div class="ln-how-inner">
		<div class="ln-how-copy-block">
			<h2 class="ln-how-title" id="ln-how-title">One command. Your code.</h2>
			<p class="ln-how-sub">
				Install a component from your terminal or copy a prompt for your coding agent. The source goes straight into
				your project.
			</p>
			<div class="ln-how-links">
				<a href="/get-started/installation">
					Installation guide <Icon name="ArrowRight" size={15} />
				</a>
				<a href="/get-started/mcp">
					Set up MCP <Icon name="ArrowRight" size={15} />
				</a>
			</div>
			<div class="ln-how-window" id="agents">
				<div class="ln-how-methods" role="group" aria-label="Installation method">
					{#each METHODS as name (name)}
						<button
							type="button"
							data-agent={name}
							aria-pressed={name === method}
							onclick={() => (method = name)}
						>
							{#if name === 'Terminal'}
								<Icon name="Terminal" size={17} />
							{:else}
								<AgentIcon {name} />
							{/if}
							<span>{name}</span>
						</button>
					{/each}
				</div>
				<div class="ln-how-term">
					<div class="ln-how-input">
						<span aria-hidden="true">{cli ? '$' : '›'}</span>
						<code>{cli ? COMMAND : request}</code>
						{#key cli ? 'cli' : prompt}
							<CopyAction
								label={cli ? 'Copy install command' : 'Copy prompt for ' + method}
								text={cli ? COMMAND : prompt}
								class="ln-how-copy"
								size={15}
							/>
						{/key}
					</div>
					{#key method}
						<div class="ln-how-output" aria-label="Example output">
							<span>
								<Icon name="Check" size={14} />
								{cli ? 'Checked registry' : 'Installed Grainient.svelte'}
							</span>
							<span>
								<Icon name="Check" size={14} />
								{cli ? 'Created src/lib/components/Grainient.svelte' : 'Applied the ' + palette + ' palette'}
							</span>
						</div>
					{/key}
				</div>
			</div>
		</div>
		<div class="ln-how-visual">
			<div class="ln-how-stage">
				{#if showCode}
					<div class="ln-how-source">
						<CopyAction class="ln-how-copy" text={usage} label="Copy usage code" size={16} />
						<pre><code>{usage}</code></pre>
					</div>
				{:else}
					<div
						class="ln-how-preview"
						bind:this={previewEl}
						role="img"
						aria-label="Grainient background preview"
						style:background={'linear-gradient(45deg,' + settings.colors.join(',') + ')'}
					>
						{#if near && !motion.reduced && Grainient}
							<Grainient {...settings} intro={false} dpr={previewDpr} />
						{/if}
					</div>
				{/if}
			</div>
			<div class="ln-how-controls">
				<a href="/backgrounds/grainient">
					Grainient <Icon name="ArrowUpRight" size={15} />
				</a>
				<div class="ln-how-colors" role="group" aria-label="Grainient palette">
					{#each PALETTES as name (name)}
						<button
							type="button"
							aria-label={name}
							aria-pressed={name === palette}
							onclick={() => (palette = name)}
						>
							<span
								style:background={'linear-gradient(45deg,' + PRESETS[name.toLowerCase()].colors.join(',') + ')'}
							></span>
						</button>
					{/each}
				</div>
				<button
					type="button"
					class="ln-how-mode"
					aria-label={showCode ? 'Show preview' : 'Show code'}
					onclick={() => (showCode = !showCode)}
				>
					<Icon name={showCode ? 'Eye' : 'CodeXml'} size={16} />
					<span>{showCode ? 'Preview' : 'Code'}</span>
				</button>
			</div>
		</div>
	</div>
</section>
