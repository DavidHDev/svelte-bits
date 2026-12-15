<script lang="ts">
	import { onMount, type Snippet } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import Navbar from '$lib/components/landing/Navbar/Navbar.svelte';
	import Sidebar from './Sidebar.svelte';
	import ProCard from '$lib/components/common/Pro/ProCard.svelte';
	import ProCardMobile from '$lib/components/common/Pro/ProCardMobile.svelte';
	import '$lib/css/sidebar.css';
	import '$lib/css/category.css';
	import '$lib/css/docs.css';
	import '$lib/css/docs-overview.css';
	import '$lib/css/preview-slider.css';
	import '$lib/css/color-picker.css';
	import '$lib/css/prop-table.css';
	import '$lib/css/background-content.css';

	type Props = { children: Snippet };
	let { children }: Props = $props();

	const sidebarQuery = new MediaQuery('(min-width: 968px)', true);
	const mobileBarQuery = new MediaQuery('(max-width: 1000px)', false);

	let mounted = $state(false);

	onMount(() => {
		mounted = true;
	});

	const showSidebar = $derived(!mounted || sidebarQuery.current);
	const showMobileBar = $derived(mounted && mobileBarQuery.current);
</script>

<main class="app-container">
	<Navbar showDocs />
	<section class="category-wrapper">
		{#if showSidebar}
			<Sidebar />
		{/if}

		{@render children()}

		{#if !showMobileBar}
			<aside class="right-panel">
				<div class="right-panel-inner">
					<ProCard />
				</div>
			</aside>
		{/if}
	</section>
	{#if showMobileBar}
		<ProCardMobile />
	{/if}
</main>
