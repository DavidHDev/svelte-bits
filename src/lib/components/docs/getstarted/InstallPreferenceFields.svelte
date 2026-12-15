<script lang="ts">
	import '$lib/components/common/CodePreferenceFields.css';
	import { PKG_MANAGERS, type PackageManager } from '$lib/constants/cli';
	import { installation, type CliTool } from '$lib/components/docs/preview/lib/installation.svelte';

	const CLIS: [CliTool, string, string][] = [
		['shadcn', 'shadcn', 'Install with the shadcn CLI'],
		['jsrepo', 'jsrepo', 'Install with jsrepo']
	];

	const MANAGERS: [PackageManager, string, string][] = PKG_MANAGERS.map((manager) => [
		manager,
		manager,
		`Run commands with ${manager}`
	]);
</script>

{#snippet group<T extends string>(label: string, options: [T, string, string][], value: T, onChange: (id: T) => void)}
	<div role="group" aria-label={label}>
		<span class="code-pref-label">{label}</span>
		<div class="code-pref-options">
			{#each options as [id, name, title] (id)}
				<button type="button" class="code-pref-choice" {title} aria-pressed={value === id} onclick={() => onChange(id)}>
					{name}
				</button>
			{/each}
		</div>
	</div>
{/snippet}

{@render group('CLI', CLIS, installation.cliTool, (id) => (installation.cliTool = id))}
{@render group('Package manager', MANAGERS, installation.packageManager, (id) => (installation.packageManager = id))}
