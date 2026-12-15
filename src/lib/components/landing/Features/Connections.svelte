<script lang="ts">
	import logo from '$lib/assets/logo/svelte-bits-icon-logo.svg';
	import AgentIcon from '../Agents/AgentIcon.svelte';

	const WIRES = [
		['Claude Code', 'M0 41H17C50 41 45 4 78 4H100'],
		['Cursor', 'M0 54H100'],
		['Codex', 'M0 67H17C50 67 45 104 78 104H100']
	];

	const id = $props.id();
</script>

<div class="ln-feat-connect" aria-hidden="true">
	<div class="ln-feat-node">
		<img src={logo} alt="" width="42" height="49" />
	</div>
	<svg class="ln-feat-cables" viewBox="0 0 100 108" preserveAspectRatio="none" fill="none">
		{#each WIRES as [name, path], index (name)}
			<g data-agent={name}>
				<linearGradient id={id + index} gradientUnits="userSpaceOnUse" x1="0" x2="100" y1="0" y2="0">
					<stop stop-color="var(--feat-track)" />
					<stop offset="0.7" stop-color="currentColor" />
				</linearGradient>
				<path vector-effect="non-scaling-stroke" d={path} stroke="var(--feat-track)" />
				<path
					class="ln-feat-signal"
					pathLength="1"
					d={path}
					stroke={'url(#' + id + index + ')'}
					stroke-width="1.5"
					stroke-linecap="round"
				/>
			</g>
		{/each}
	</svg>
	<div class="ln-feat-clients">
		{#each WIRES as [name] (name)}
			<div class="ln-feat-client" data-agent={name}>
				<AgentIcon {name} />
				<span>{name}</span>
			</div>
		{/each}
	</div>
</div>
