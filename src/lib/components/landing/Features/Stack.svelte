<script lang="ts">
	import CopyAction from '../CopyAction.svelte';
	import { jsrepoAddSnippet, shadcnAddSnippet, PKG_TO_RUNNER, type PackageManager } from '$lib/constants/cli';

	type Cli = 'shadcn' | 'jsrepo';

	const CLIS: [Cli, string][] = [
		['shadcn', 'shadcn'],
		['jsrepo', 'jsrepo']
	];

	const MANAGERS: [PackageManager, string][] = [
		['npm', 'npm'],
		['pnpm', 'pnpm']
	];

	let cli = $state<Cli>('shadcn');
	let manager = $state<PackageManager>('npm');

	const runner = $derived(PKG_TO_RUNNER[manager]);
	const item = $derived(`${runner} ${cli} add aurora`);
	const command = $derived(cli === 'shadcn' ? shadcnAddSnippet('aurora', manager) : jsrepoAddSnippet('aurora', manager));
</script>

{#snippet choice<T extends string>(label: string, options: [T, string][], value: T, onChange: (id: T) => void)}
	<div role="group" aria-label={label} class="ln-feat-choice">
		{#each options as [id, name] (id)}
			<button type="button" aria-pressed={id === value} onclick={() => onChange(id)}>
				{name}
			</button>
		{/each}
	</div>
{/snippet}

<div class="ln-feat-stack">
	{@render choice('CLI', CLIS, cli, (id) => (cli = id))}
	{@render choice('Package manager', MANAGERS, manager, (id) => (manager = id))}
	{#key item}
		<CopyAction label={'Copy install command for ' + item} text={command} class="ln-feat-install">
			<code>
				<b>{runner} {cli}</b> add aurora
			</code>
		</CopyAction>
	{/key}
</div>
