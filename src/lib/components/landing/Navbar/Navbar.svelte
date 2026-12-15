<script lang="ts">
	import { page } from '$app/state';
	import { portal } from '$lib/components/docs/preview/lib/portal';
	import { useStars } from '$lib/hooks/useStars.svelte';
	import { GITHUB_URL } from '$lib/constants/site';
	import { CATEGORIES } from '$lib/constants/categories';
	import { TOTAL_COMPONENTS, navSlug } from '$lib/constants/docsNav';
	import SearchDialog from '$lib/components/common/SearchDialog.svelte';
	import ThemeToggle from '$lib/components/common/ThemeToggle.svelte';
	import HugeIcon from '$lib/components/common/HugeIcon.svelte';
	import Icon from '$lib/components/docs/preview/Icon.svelte';
	import Preferences from './Preferences.svelte';
	import { PRO_SECTIONS, proFreeCount } from '$lib/constants/pro';
	import { proLinkProps } from '$lib/utils/pro';
	import Logo from '$lib/components/common/Logo.svelte';
	import './Navbar.css';

	type Props = { showDocs?: boolean };

	let { showDocs = false }: Props = $props();

	const DOCS_MATCHES = ['/c', '/favorites', ...CATEGORIES.map((category) => `/${navSlug(category.name)}`)];

	const NAV_LINKS = [{ label: 'Docs', to: '/get-started/introduction', match: DOCS_MATCHES }];

	const stars = useStars();

	let scrolled = $state(false);
	let menuOpen = $state(false);
	let searchOpen = $state(false);
	let mobileFilter = $state('');
	let headerEl = $state<HTMLElement | null>(null);
	let menuButtonEl = $state<HTMLButtonElement | null>(null);
	let mobileMenuEl = $state<HTMLElement | null>(null);
	let linksEl = $state<HTMLElement | null>(null);
	let highlightEl = $state<HTMLElement | null>(null);

	const pathname = $derived(page.url.pathname);
	const formattedStars = $derived(stars.value ?? '0');
	const mobileFilterQuery = $derived(mobileFilter.trim().toLowerCase());
	const onIndexPage = $derived(pathname === '/get-started/index');
	const mobileCategories = $derived(
		CATEGORIES.map((category, index) => ({
			...category,
			index,
			subcategories:
				mobileFilterQuery && !category.name.toLowerCase().includes(mobileFilterQuery)
					? category.subcategories.filter((item) => item.toLowerCase().includes(mobileFilterQuery))
					: category.subcategories
		}))
	);
	const mobileProSections = $derived(
		mobileFilterQuery
			? PRO_SECTIONS.filter((section) =>
					`${section.sidebarLabel ?? ''} ${section.label}`.toLowerCase().includes(mobileFilterQuery)
				)
			: PRO_SECTIONS
	);
	const showMobileFavorites = $derived(!mobileFilterQuery || 'favorites saved'.includes(mobileFilterQuery));
	const mobileHasResults = $derived(
		showMobileFavorites ||
			mobileProSections.length > 0 ||
			mobileCategories.some((category) => category.subcategories.length > 0)
	);

	const isActive = (match: string[]) =>
		match.some((path) => pathname === path || pathname.startsWith(`${path}/`));

	function positionHighlight(el: HTMLElement | null) {
		if (!el || !highlightEl || !linksEl) return;
		const linkRect = el.getBoundingClientRect();
		const containerRect = linksEl.getBoundingClientRect();
		highlightEl.style.width = `${linkRect.width}px`;
		highlightEl.style.height = `${linkRect.height}px`;
		highlightEl.style.transform = `translateX(${linkRect.left - containerRect.left}px)`;
		highlightEl.style.opacity = '1';
	}

	const getActiveEl = () => linksEl?.querySelector<HTMLElement>('.ln-navbar-link-active') ?? null;

	function handleLinksLeave() {
		const activeEl = getActiveEl();
		if (activeEl) positionHighlight(activeEl);
		else if (highlightEl) highlightEl.style.opacity = '0';
	}

	const closeMenu = () => (menuOpen = false);

	function handleMobileMenuKey(event: KeyboardEvent) {
		if (event.defaultPrevented || event.isComposing) return;
		const button = menuButtonEl;
		if (!button) return;
		if (event.key === 'Escape') {
			event.preventDefault();
			menuOpen = false;
			button.focus({ preventScroll: true });
			return;
		}
		if (!showDocs || event.key !== 'Tab' || !mobileMenuEl) return;
		const items = mobileMenuEl.querySelectorAll<HTMLElement>('a[href]:not([tabindex="-1"]), input');
		const first = items[0];
		const last = items[items.length - 1];
		if (event.target === button && !event.shiftKey) {
			event.preventDefault();
			first?.focus();
		} else if (event.target === (event.shiftKey ? first : last)) {
			event.preventDefault();
			button.focus({ preventScroll: true });
		}
	}

	$effect(() => {
		document.body.style.overflow = menuOpen ? 'hidden' : '';
		return () => {
			document.body.style.overflow = '';
		};
	});

	$effect(() => {
		if (!menuOpen && mobileFilter) mobileFilter = '';
	});

	$effect(() => {
		void pathname;
		menuOpen = false;
	});

	$effect(() => {
		if (!menuOpen) return;
		const wide = window.matchMedia(`(min-width: ${showDocs ? 968 : 769}px)`);
		const close = () => {
			if (wide.matches) menuOpen = false;
		};
		wide.addEventListener('change', close);
		return () => wide.removeEventListener('change', close);
	});

	$effect(() => {
		if (!menuOpen) return;
		const onKeyDown = (event: KeyboardEvent) => {
			const target = event.target as Node | null;
			if (!target || !(headerEl?.contains(target) || mobileMenuEl?.contains(target))) return;
			handleMobileMenuKey(event);
		};
		document.addEventListener('keydown', onKeyDown);
		return () => document.removeEventListener('keydown', onKeyDown);
	});

	$effect(() => {
		if (showDocs) return;
		const onScroll = () => (scrolled = window.scrollY > 8);
		onScroll();
		window.addEventListener('scroll', onScroll, { passive: true });
		return () => window.removeEventListener('scroll', onScroll);
	});

	$effect.pre(() => {
		void pathname;
		const links = linksEl;
		if (!links) return;
		handleLinksLeave();
		const observer = new ResizeObserver(handleLinksLeave);
		observer.observe(links);
		return () => observer.disconnect();
	});
</script>

<header
	bind:this={headerEl}
	class="ln-navbar {showDocs ? 'ln-navbar-docs' : 'ln-navbar-landing'}"
	class:ln-navbar-scrolled={scrolled}
>
	<div class="ln-navbar-inner">
		<div class="ln-navbar-left">
			<a href="/" class="ln-navbar-logo" aria-label="Svelte Bits home">
				<Logo />
			</a>

			<span class="ln-navbar-divider" aria-hidden="true">/</span>

			<nav class="ln-navbar-links" bind:this={linksEl} onmouseleave={handleLinksLeave}>
				<div class="ln-navbar-link-highlight" bind:this={highlightEl}></div>
				{#each NAV_LINKS as { label, to, match } (to)}
					<a
						class="ln-navbar-link"
						class:ln-navbar-link-active={isActive(match)}
						href={to}
						onmouseenter={(event) => positionHighlight(event.currentTarget)}
					>
						{label}
					</a>
				{/each}
			</nav>
		</div>

		<div class="ln-navbar-right">
			{#if showDocs}
				<button
					type="button"
					class="ln-navbar-icon-btn ln-navbar-search-btn"
					onclick={() => (searchOpen = !searchOpen)}
					aria-label="Search"
				>
					<Icon name="LuSearch" size={15} />
					<span class="ln-navbar-search-text">Search components</span>
					<kbd class="ln-navbar-kbd">/</kbd>
				</button>

				<Preferences onOpen={closeMenu} />
			{/if}

			<div class="ln-navbar-actions">
				{#if showDocs}
					<ThemeToggle />
				{/if}

				<a
					class="ln-navbar-github"
					href={GITHUB_URL}
					target="_blank"
					rel="noopener noreferrer"
					aria-label={`Svelte Bits on GitHub, ${formattedStars} stars`}
				>
					<Icon name="FaGithub" size={16} />
					<span>{formattedStars}</span>
				</a>

				{#if showDocs}
					<a {...proLinkProps('/', 'docs-navbar')} class="ln-navbar-pro ln-navbar-pro-docs">
						<span class="ln-navbar-pro-label">React Bits Pro</span>
						<Icon name="ArrowUpRight" size={13} />
					</a>
				{/if}
			</div>

			<button
				bind:this={menuButtonEl}
				type="button"
				class="ln-navbar-hamburger"
				class:open={menuOpen}
				onclick={(event) => {
					if (!menuOpen) event.currentTarget.focus({ preventScroll: true });
					menuOpen = !menuOpen;
				}}
				aria-label="Menu"
				aria-expanded={menuOpen}
				aria-controls={menuOpen ? 'mobile-navigation' : undefined}
			>
				<span></span>
				<span></span>
				<span></span>
			</button>
		</div>

		{#if menuOpen && !showDocs}
			<div class="ln-navbar-mobile-menu" id="mobile-navigation">
				{#each NAV_LINKS as { label, to } (to)}
					<a class="ln-navbar-mobile-link" href={to} onclick={closeMenu}>{label}</a>
				{/each}
				<a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" class="ln-navbar-mobile-link" onclick={closeMenu}>
					<span style="display: inline-flex; align-items: center; gap: 8px;">
						<Icon name="FaGithub" size={14} /> GitHub
					</span>
					<span style="opacity: 0.6;">{formattedStars}</span>
				</a>
			</div>
		{/if}
	</div>
</header>

{#if menuOpen && showDocs}
	<div use:portal class="ln-navbar-mobile-layer">
		<div class="ln-navbar-mobile-backdrop" onclick={closeMenu} role="presentation"></div>
		<div class="ln-navbar-mobile-menu ln-navbar-mobile-menu-docs" id="mobile-navigation" bind:this={mobileMenuEl}>
			<div class="ln-navbar-mobile-scroll">
				<a
					class="sidebar-browse sidebar-browse--menu"
					href="/get-started/index"
					aria-current={onIndexPage ? 'page' : undefined}
					tabindex={onIndexPage ? -1 : undefined}
					onclick={closeMenu}
				>
					<Icon name="LuLayoutGrid" size={14} class="sidebar-browse__icon" />
					<span class="sidebar-browse__label">
						{onIndexPage ? 'Viewing all components' : 'Browse all components'}
					</span>
				</a>

				<label class="ln-navbar-mobile-filter">
					<Icon name="LuSearch" size={14} />
					<input
						bind:value={mobileFilter}
						placeholder={`Filter ${TOTAL_COMPONENTS} components...`}
						aria-label="Filter navigation"
					/>
				</label>

				{#each mobileCategories as cat (cat.name)}
					<div class="ln-navbar-mobile-section">
						{#if cat.subcategories.length > 0 || (cat.index === 0 && showMobileFavorites)}
							<span class="ln-navbar-mobile-label">{cat.name}</span>
							<div class="ln-navbar-mobile-group">
								{#each cat.subcategories as sub (sub)}
									{@const path = `/${navSlug(cat.name)}/${navSlug(sub)}`}
									<a
										class="ln-navbar-mobile-link"
										class:ln-navbar-mobile-link-active={pathname === path}
										href={path}
										onclick={closeMenu}
									>
										{sub}
									</a>
								{/each}
								{#if cat.index === 0 && showMobileFavorites}
									<a
										class="ln-navbar-mobile-link"
										class:ln-navbar-mobile-link-active={pathname === '/favorites'}
										href="/favorites"
										onclick={closeMenu}
									>
										Favorites
									</a>
								{/if}
							</div>
						{/if}

						{#if cat.index === 0 && mobileProSections.length > 0}
							<div class="ln-navbar-mobile-subsection">
								<span class="ln-navbar-mobile-label ln-navbar-mobile-label-pro">React Bits Pro</span>
								<div class="ln-navbar-mobile-group">
									{#each mobileProSections as section (section.slug)}
										{@const free = proFreeCount(section)}
										<a
											class="ln-navbar-mobile-link ln-navbar-mobile-pro-link"
											{...proLinkProps(section.proPath, 'mobile-menu')}
											onclick={closeMenu}
										>
											<HugeIcon icon={section.icon} size={14} strokeWidth={1.8} aria-hidden="true" />
											<span>{section.sidebarLabel ?? section.label}</span>
											{#if free > 0}
												<span class="ln-navbar-mobile-free-tag">{free} Free</span>
											{/if}
										</a>
									{/each}
								</div>
							</div>
						{/if}
					</div>
				{/each}

				{#if !mobileHasResults}
					<p class="ln-navbar-mobile-empty">No matching pages</p>
				{/if}
			</div>
		</div>
	</div>
{/if}

<SearchDialog isOpen={searchOpen} onClose={() => (searchOpen = false)} onToggle={() => (searchOpen = !searchOpen)} />