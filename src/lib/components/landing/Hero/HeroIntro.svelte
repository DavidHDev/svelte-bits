<script lang="ts">
	import { ArrowRight02Icon } from '@hugeicons/core-free-icons';
	import HugeIcon from '$lib/components/common/HugeIcon.svelte';
	import { GITHUB_URL } from '$lib/constants/site';
	import { TOTAL_COMPONENTS } from '../shared/catalog';
	import HeroChip from './HeroChip.svelte';

	const DETAIL = { browser: ' in your browser', your: 'your ', agent: ' agent' };
</script>

<header class="lh-top">
	<HeroChip />
	<h1 class="lh-title">
		Animated Svelte components <br />
		for memorable websites.
	</h1>
	<p class="lh-lede">
		<span>Customize <strong>{TOTAL_COMPONENTS} free Svelte components</strong><span class="lh-lede-detail">{DETAIL.browser}</span>.</span>
		<span>Copy the code or let <span class="lh-lede-detail">{DETAIL.your}</span>AI<span class="lh-lede-detail">{DETAIL.agent}</span> install them.</span>
	</p>
	<div class="lh-actions">
		<a href="/get-started/index" class="lh-btn lh-btn--primary">
			Browse components
			<HugeIcon icon={ArrowRight02Icon} size={17} strokeWidth={1.8} />
		</a>
		<a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" class="lh-btn lh-btn--ghost">Star on GitHub</a>
	</div>
	<div class="lh-audience"></div>
</header>
