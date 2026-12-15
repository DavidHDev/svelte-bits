<script lang="ts">
	import { HugeiconsIcon } from '@hugeicons/svelte';
	import { Copy01Icon, Tick02Icon } from '@hugeicons/core-free-icons';
	import { isProPromoActive, PRO_LIBRARY_SUMMARY, PRO_PANEL, PRO_PROMO } from '$lib/constants/pro';
	import { proUrl } from '$lib/utils/pro';
	import ProCardDither from './ProCardDither.svelte';
	import ProCardLight from './ProCardLight.svelte';
	import proLogo from '$lib/assets/logos/react-bits-pro-logo.svg';

	type Props = { placement?: string };

	let { placement = 'right-panel-card' }: Props = $props();

	const offer = `${PRO_PROMO.label} lifetime plans ${PRO_PROMO.dates}`;
	const href = $derived(proUrl(PRO_PANEL.path, placement));

	const promoActive = isProPromoActive();

	let copied = $state(false);
	let timer = 0;

	$effect(() => () => clearTimeout(timer));

	const copy = async () => {
		try {
			await navigator.clipboard.writeText(PRO_PROMO.code);
		} catch {
			return;
		}
		copied = true;
		clearTimeout(timer);
		timer = window.setTimeout(() => (copied = false), 1600);
	};
</script>

<div class="pro-card-link">
	<article class="pro-card">
		<a {href} target="_blank" rel="noopener noreferrer" class="pro-card-cover" tabindex="-1" aria-hidden="true"></a>
		<div class="pro-card-preview" aria-hidden="true">
			<ProCardDither class="pro-card-dither" />
			<img class="pro-card-logo" src={proLogo} alt="" width="144" height="21" />
		</div>

		<div class="pro-card-content">
			<h3 class="pro-card-title">{PRO_PANEL.title}</h3>
			<p class="pro-card-desc">{PRO_LIBRARY_SUMMARY}.</p>

			{#if promoActive}
				<button
					type="button"
					class="pro-card-promo"
					onclick={copy}
					title={offer}
					aria-label={`${offer}. ${copied ? 'Copied' : 'Copy discount code'} ${PRO_PROMO.code}`}
				>
					<span class="pro-card-promo-text">
						<span class="pro-card-promo-label">{PRO_PROMO.label}</span>
						{PRO_PROMO.dates}
					</span>
					<span class="pro-card-promo-code">
						{PRO_PROMO.code}
						{#if copied}
							<HugeiconsIcon icon={Tick02Icon} size={14} strokeWidth={1.8} aria-hidden="true" />
						{:else}
							<HugeiconsIcon icon={Copy01Icon} size={14} strokeWidth={1.8} aria-hidden="true" />
						{/if}
					</span>
				</button>
				<span class="pro-card-promo-status" aria-live="polite">
					{copied ? 'Discount code copied' : ''}
				</span>
			{/if}

			<a {href} target="_blank" rel="noopener noreferrer" class="pro-card-cta">
				<ProCardLight />
				<span>Explore React Bits Pro</span>
			</a>
		</div>
	</article>
</div>
