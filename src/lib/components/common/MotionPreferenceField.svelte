<script lang="ts">
	import '$lib/components/common/CodePreferenceFields.css';
	import { motion, type MotionPreference } from '$lib/motion.svelte';

	const MOTION: [MotionPreference, string, string][] = [
		['system', 'System', 'Follow your device’s motion setting'],
		['full', 'Full', 'Play animations across Svelte Bits'],
		['reduced', 'Reduced', 'Reduce animations across Svelte Bits']
	];
</script>

<div role="group" aria-label="Motion">
	<span class="code-pref-label">Motion</span>
	<div class="code-pref-options">
		{#each MOTION as [id, name, title] (id)}
			<button
				type="button"
				class="code-pref-choice"
				{title}
				aria-pressed={motion.preference === id}
				onclick={() => motion.setPreference(id)}
			>
				{name}
			</button>
		{/each}
	</div>
</div>
