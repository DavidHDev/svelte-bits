<script lang="ts">
	import Icon from '$lib/components/docs/preview/Icon.svelte';
	import InstallPreferenceFields from '$lib/components/docs/getstarted/InstallPreferenceFields.svelte';
	import MotionPreferenceField from '$lib/components/common/MotionPreferenceField.svelte';

	type Props = { onOpen: () => void };

	let { onOpen }: Props = $props();

	let open = $state(false);
	let closeTimer = 0;
	let wrapper: HTMLDivElement;
	let trigger: HTMLButtonElement;

	$effect(() => {
		if (!open) return;
		const dismiss = (event: PointerEvent) => {
			if (!wrapper?.contains(event.target as Node)) open = false;
		};
		const closeOnEscape = (event: KeyboardEvent) => {
			if (event.key !== 'Escape') return;
			if (wrapper?.contains(document.activeElement)) trigger?.focus();
			open = false;
		};
		document.addEventListener('keydown', closeOnEscape);
		document.addEventListener('pointerdown', dismiss);
		return () => {
			clearTimeout(closeTimer);
			document.removeEventListener('keydown', closeOnEscape);
			document.removeEventListener('pointerdown', dismiss);
		};
	});
</script>

<div
	bind:this={wrapper}
	class="ln-navbar-prefs-wrapper"
	role="presentation"
	onpointerenter={(event) => {
		clearTimeout(closeTimer);
		if (event.pointerType === 'mouse') {
			onOpen();
			open = true;
		}
	}}
	onpointerleave={(event) => {
		if (event.pointerType === 'mouse' && !event.currentTarget.querySelector(':focus-visible')) {
			closeTimer = window.setTimeout(() => (open = false), 160);
		}
	}}
	onfocusin={() => clearTimeout(closeTimer)}
	onfocusout={(event) => {
		if (!event.currentTarget.contains(event.relatedTarget as Node | null)) open = false;
	}}
>
	<button
		bind:this={trigger}
		type="button"
		class="ln-navbar-icon-btn ln-navbar-prefs-trigger"
		aria-label="Preferences"
		aria-expanded={open}
		aria-controls={open ? 'code-preferences' : undefined}
		onclick={(event) => {
			onOpen();
			if (event.detail && window.matchMedia('(hover: hover)').matches) open = true;
			else open = !open;
		}}
	>
		<Icon name="LuSettings2" size={16} />
	</button>
	{#if open}
		<div class="ln-navbar-prefs-menu" id="code-preferences">
			<InstallPreferenceFields />
			<MotionPreferenceField />
		</div>
	{/if}
</div>
