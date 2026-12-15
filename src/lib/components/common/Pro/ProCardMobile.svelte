<script lang="ts">
	import Icon from '$lib/components/docs/preview/Icon.svelte';
	import { PRO_CATEGORIES, PRO_COUNTS, PRO_PANEL, type ProMediaItem } from '$lib/constants/pro';
	import { proUrl } from '$lib/utils/pro';
	import ProMedia from './ProMedia.svelte';
	import './ProCardMobile.css';

	const REVEAL_SCROLL_Y = 240;

	const source = PRO_CATEGORIES.default?.items[0];
	const featured: ProMediaItem | null = source
		? { ...source, media: { poster: source.media?.poster, animated: source.media?.animated } }
		: null;
	const ctaLabel = 'Explore React Bits Pro';

	let visible = $state(false);

	$effect(() => {
		const update = () => (visible = window.scrollY >= REVEAL_SCROLL_Y);
		update();
		window.addEventListener('scroll', update, { passive: true });
		return () => window.removeEventListener('scroll', update);
	});
</script>

<aside class="pro-mobile-shell" class:is-visible={visible} aria-hidden={!visible}>
	<a
		href={proUrl(PRO_PANEL.path, 'mobile-bar', { item: featured?.slug })}
		target="_blank"
		rel="noopener noreferrer"
		class="pro-mobile-bar"
		tabindex={visible ? undefined : -1}
		aria-label={ctaLabel}
	>
		<span class="pro-mobile-bar-image" aria-hidden="true">
			{#if featured}
				<ProMedia item={featured} class="pro-mobile-bar-media" />
			{/if}
		</span>
		<span class="pro-mobile-bar-text">
			<span class="pro-mobile-bar-label">
				{PRO_COUNTS.total.toLocaleString('en-US')} items for humans and AI agents
			</span>
			<strong>{ctaLabel}</strong>
		</span>
		<span class="pro-mobile-bar-cta">
			<Icon name="LuArrowRight" size={13} />
		</span>
	</a>
</aside>
