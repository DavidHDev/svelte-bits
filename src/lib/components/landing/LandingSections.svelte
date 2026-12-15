<script lang="ts">
	import { onMount } from 'svelte';
	import Features from './Features/Features.svelte';
	import LiveDemo from './LiveDemo/LiveDemo.svelte';
	import HowItWorks from './HowItWorks/HowItWorks.svelte';
	import ProSpotlight from './ProSpotlight/ProSpotlight.svelte';
	import Tools from './Tools/Tools.svelte';
	import FAQ from './FAQ/FAQ.svelte';
	import CTA from './CTA/CTA.svelte';
	import Footer from './Footer/Footer.svelte';

	onMount(() => {
		const hash = window.location.hash;
		if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();

		if (typeof IntersectionObserver === 'undefined') return;
		const elements = Array.from(document.querySelectorAll('.landing-wrapper section, .landing-wrapper footer'));
		if (!elements.length) return;
		const observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) entry.target.classList.toggle('ln-anim-paused', !entry.isIntersecting);
			},
			{ rootMargin: '100px' }
		);
		elements.forEach((el) => observer.observe(el));
		return () => {
			observer.disconnect();
			elements.forEach((el) => el.classList.remove('ln-anim-paused'));
		};
	});
</script>

<Features />
<LiveDemo />
<HowItWorks />
<ProSpotlight />
<Tools />
<FAQ />
<Footer>
	{#snippet lead()}
		<CTA />
	{/snippet}
</Footer>
