<script lang="ts" module>
	import { componentMetadata, type ComponentMetadata } from '$lib/constants/information';
	import { CATEGORIES, IMPLEMENTED_DEMOS } from '$lib/constants/categories';

	export type ComponentListEntry = [string, ComponentMetadata];

	const docsPath = (meta: ComponentMetadata) => new URL(meta.docsUrl).pathname;

	export const isListed = (meta: ComponentMetadata) =>
		IMPLEMENTED_DEMOS.has(docsPath(meta).split('/').filter(Boolean).pop() ?? '');

	export const listedEntries = (filter: (meta: ComponentMetadata) => boolean = () => true) =>
		Object.entries(componentMetadata).filter(([, meta]) => isListed(meta) && filter(meta)) as ComponentListEntry[];

	const fromPascal = (str: string) =>
		(str || '')
			.replace(/([a-z0-9])([A-Z])/g, '$1 $2')
			.replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
			.replace(/_/g, ' ')
			.trim();

	const squash = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, '');

	const revealsHidden = (item: { title: string }, term: string) => {
		const query = squash(term);
		return query.length >= 4 && squash(item.title).startsWith(query);
	};

	const CATEGORY_OPTIONS = [
		'All components',
		...CATEGORIES.filter((category) => category.name !== 'Get Started')
			.map((category) => category.name)
			.sort((a, b) => a.localeCompare(b))
	];
</script>

<script lang="ts">
	import { onMount, untrack } from 'svelte';
	import { toast } from 'svelte-sonner';
	import { HugeiconsIcon } from '@hugeicons/svelte';
	import {
		ArrowDown01Icon,
		Cancel01Icon,
		GridViewIcon,
		Search01Icon,
		Sorting01Icon,
		Tick02Icon,
		Undo03Icon
	} from '@hugeicons/core-free-icons';
	import DocsMenu from '$lib/components/docs/preview/DocsMenu.svelte';
	import Icon from '$lib/components/docs/preview/Icon.svelte';
	import FavoriteToast from './FavoriteToast.svelte';
	import { NEW_KEYS } from '$lib/constants/badges';
	import { theme } from '$lib/theme.svelte';
	import { rankComponentSearch } from '$lib/utils/componentSearch';
	import { getSavedComponents, isComponentSaved, removeSavedComponent, toggleSavedComponent } from '$lib/utils/favorites';
	import { usePreviewMediaAllowed } from '$lib/hooks/docsMedia.svelte';

	const ALL_COMPONENTS = 'All components';
	const SORT_NAME = 'A to Z';
	const SORT_NEWEST = 'Newest';
	const CARD_RADIUS = 22;

	type Props = {
		list: ComponentListEntry[];
		title?: string;
		hasDeleteButton?: boolean;
		hasFavoriteButton?: boolean;
		sorting?: 'none' | 'newest' | 'alphabetical';
		newSinceLastVisit?: Set<string>;
		basePath?: string;
		showCategoryFilter?: boolean;
		showSortControl?: boolean;
		showDirectory?: boolean;
	};

	let {
		list,
		title,
		hasDeleteButton = false,
		hasFavoriteButton = false,
		sorting = 'none',
		newSinceLastVisit = new Set<string>(),
		basePath = '',
		showCategoryFilter = true,
		showSortControl = false,
		showDirectory = false
	}: Props = $props();

	const previewMedia = usePreviewMediaAllowed();

	const initialSorting = untrack(() => sorting);
	const defaultSort = initialSorting === 'newest' ? SORT_NEWEST : initialSorting === 'alphabetical' ? SORT_NAME : null;
	let sortMode = $state<string | null>(defaultSort);
	let selectedCategory = $state(ALL_COMPONENTS);
	let search = $state('');
	let newOnly = $state(false);
	let hoveredKey = $state<string | null>(null);
	let savedSet = $state(new Set<string>());
	let failedVideos = $state(new Set<string>());
	let rootEl = $state<HTMLElement | null>(null);
	let searchEl = $state<HTMLInputElement | null>(null);
	const videoEls = new Map<string, HTMLVideoElement>();

	const videoSuffix = $derived(theme.isLight ? '-light' : '');

	const items = $derived.by(() => {
		let arr = list.map(([key, meta]) => {
			const [cat, comp] = key.split('/');
			return {
				key,
				categoryKey: cat,
				componentKey: comp,
				categoryLabel: fromPascal(meta.category ?? cat),
				title: fromPascal(meta.name ?? comp),
				description: meta.description ?? '',
				videoUrl: meta.videoUrl ?? '',
				tags: Array.isArray(meta.tags) ? meta.tags : [],
				path: docsPath(meta),
				isNew: NEW_KEYS.has(key),
				added: meta.added ?? '',
				isNewSinceLastVisit: newSinceLastVisit.has(key),
				hidden: Boolean(meta.hidden)
			};
		});
		if (sortMode === SORT_NEWEST) {
			arr = arr.sort((a, b) => b.added.localeCompare(a.added) || a.title.localeCompare(b.title));
		} else if (sortMode === SORT_NAME) {
			arr = arr.sort((a, b) => {
				if (a.isNewSinceLastVisit !== b.isNewSinceLastVisit) return a.isNewSinceLastVisit ? -1 : 1;
				if (a.isNew !== b.isNew) return a.isNew ? -1 : 1;
				return a.title.localeCompare(b.title);
			});
		}
		return arr;
	});

	const filtered = $derived.by(() => {
		const term = search.trim();
		const all = !showCategoryFilter || selectedCategory === ALL_COMPONENTS;
		return items
			.filter((item) => !item.hidden || revealsHidden(item, term))
			.filter((item) => (all || item.categoryLabel === selectedCategory) && (!newOnly || item.isNewSinceLastVisit))
			.map((item) => ({ item, match: term ? rankComponentSearch(item, term) : { score: 1 } }))
			.filter(({ match }) => Boolean(match))
			.sort((a, b) => (term ? (b.match?.score ?? 0) - (a.match?.score ?? 0) : 0))
			.map(({ item }) => item);
	});

	const directory = $derived([...filtered].sort((a, b) => a.title.localeCompare(b.title)));
	const hasCategoryFilter = $derived(showCategoryFilter && selectedCategory !== ALL_COMPONENTS);
	const newSinceLastVisitCount = $derived(items.filter((item) => !item.hidden && item.isNewSinceLastVisit).length);
	const hasActiveFilters = $derived(hasCategoryFilter || newOnly || search.trim().length > 0);
	const canReset = $derived(hasActiveFilters || (showSortControl && sortMode !== defaultSort));
	const showNewStatus = $derived(newSinceLastVisitCount > 0 && (!hasActiveFilters || newOnly));

	$effect(() => {
		const playing = previewMedia.current ? hoveredKey : null;
		for (const [key, video] of videoEls) {
			if (key === playing) video.play()?.catch(() => {});
			else video.pause();
		}
	});

	const scrollToList = () => {
		if (window.scrollY > 0) rootEl?.scrollIntoView({ block: 'start', behavior: 'instant' });
	};

	function setSearch(value: string) {
		search = value;
		scrollToList();
	}

	function setCategory(value: string) {
		selectedCategory = value;
		scrollToList();
	}

	function setSort(value: string) {
		sortMode = value;
		scrollToList();
	}

	function toggleNewOnly() {
		newOnly = !newOnly;
		scrollToList();
	}

	function clearSearch() {
		setSearch('');
		searchEl?.focus({ preventScroll: true });
	}

	function clearFilters() {
		clearSearch();
		selectedCategory = ALL_COMPONENTS;
		newOnly = false;
		sortMode = defaultSort;
	}

	function trackVideo(node: HTMLVideoElement, key: string) {
		videoEls.set(key, node);
		return {
			destroy() {
				if (videoEls.get(key) === node) videoEls.delete(key);
			}
		};
	}

	function markFailed(key: string) {
		failedVideos = new Set(failedVideos).add(key);
	}

	function setHoverToItemAtPoint(x: number, y: number) {
		let node = document.elementFromPoint(x, y) as HTMLElement | null;
		while (node && node !== document.body) {
			if (node.dataset?.itemKey) {
				hoveredKey = node.dataset.itemKey;
				return;
			}
			node = node.parentElement;
		}
		hoveredKey = null;
	}

	function removeItem(event: MouseEvent, key: string) {
		event.preventDefault();
		event.stopPropagation();
		const { clientX, clientY } = event;
		savedSet = new Set(removeSavedComponent(key));
		if (event.detail) requestAnimationFrame(() => setHoverToItemAtPoint(clientX, clientY));
	}

	function toggleItem(event: MouseEvent, key: string, itemTitle: string) {
		event.preventDefault();
		event.stopPropagation();
		const { saved, list: next } = toggleSavedComponent(key);
		savedSet = new Set(next);
		toast[saved ? 'success' : 'error'](FavoriteToast, { componentProps: { saved, title: itemTitle } });
	}

	onMount(() => {
		const update = () => (savedSet = new Set(getSavedComponents()));
		const onStorage = (event: StorageEvent) => {
			if (!event || event.key === 'savedComponents') update();
		};
		update();
		window.addEventListener('favorites:updated', update);
		window.addEventListener('storage', onStorage);
		return () => {
			window.removeEventListener('favorites:updated', update);
			window.removeEventListener('storage', onStorage);
		};
	});
</script>

{#snippet toolbarSelect(
	options: string[],
	value: string | null,
	onChange: (next: string) => void,
	label: string,
	icon: typeof Search01Icon,
	width: string
)}
	<div class="docs-catalog-picker" style:width>
		<DocsMenu placement="bottom-start" gutter={8} minWidth={width} contentClass="docs-menu docs-catalog-menu">
			{#snippet trigger({ props })}
				<button type="button" class="docs-catalog-trigger" aria-label={label} {...props}>
					<HugeiconsIcon {icon} size={15} strokeWidth={1.7} aria-hidden="true" />
					<span data-part="value-text">{value}</span>
					<HugeiconsIcon icon={ArrowDown01Icon} size={13} strokeWidth={1.8} aria-hidden="true" />
				</button>
			{/snippet}
			{#each options as option (option)}
				<button
					type="button"
					role="menuitemradio"
					aria-checked={option === value}
					data-part="item"
					data-state={option === value ? 'checked' : 'unchecked'}
					class="docs-menu-item cl-menu-item"
					onclick={() => onChange(option)}
				>
					{option}
					{#if option === value}
						<span class="cl-menu-check" data-part="item-indicator">
							<HugeiconsIcon icon={Tick02Icon} size={14} strokeWidth={1.8} aria-hidden="true" />
						</span>
					{/if}
				</button>
			{/each}
		</DocsMenu>
	</div>
{/snippet}

<div class="category-page docs-catalog" bind:this={rootEl}>
	<header class="docs-catalog-header page-transition-fade">
		{#if title}
			<div class="docs-catalog-heading">
				<h1 class="docs-catalog-title">{title}</h1>
				<div class="docs-catalog-status" aria-live="polite">
					{#if showNewStatus}
						<button
							type="button"
							onclick={toggleNewOnly}
							aria-pressed={newOnly}
							title={newOnly ? 'Show all components' : 'Show new components'}
						>
							{newOnly ? filtered.length : newSinceLastVisitCount} new since your last visit
						</button>
					{:else if items.length}
						<span>
							{filtered.length}
							{filtered.length === 1 ? 'component' : 'components'}{hasActiveFilters ? ' found' : ''}
						</span>
					{/if}
				</div>
			</div>
		{/if}

		{#if items.length > 0}
			<div class="docs-catalog-controls" role="group" aria-label="Component filters">
				{#if canReset}
					<button
						type="button"
						class="docs-catalog-reset"
						aria-label="Clear filters"
						title="Clear filters"
						onclick={clearFilters}
					>
						<HugeiconsIcon icon={Undo03Icon} size={15} strokeWidth={1.7} aria-hidden="true" />
						<span>Clear filters</span>
					</button>
				{/if}
				<div class="docs-catalog-toolbar">
					<div class="docs-catalog-search">
						<HugeiconsIcon icon={Search01Icon} size={15} strokeWidth={1.7} aria-hidden="true" />
						<input
							bind:this={searchEl}
							type="search"
							value={search}
							oninput={(event) => setSearch(event.currentTarget.value)}
							placeholder="Search components"
							aria-label="Search components"
						/>
						{#if search}
							<button type="button" aria-label="Clear search" onclick={clearSearch}>
								<HugeiconsIcon icon={Cancel01Icon} size={14} strokeWidth={1.8} aria-hidden="true" />
							</button>
						{/if}
					</div>

					<div class="docs-catalog-pickers">
						{#if showCategoryFilter}
							{@render toolbarSelect(CATEGORY_OPTIONS, selectedCategory, setCategory, 'Category', GridViewIcon, '158px')}
						{/if}

						{#if showSortControl}
							{@render toolbarSelect([SORT_NAME, SORT_NEWEST], sortMode, setSort, 'Sort by', Sorting01Icon, '108px')}
						{/if}
					</div>
				</div>
			</div>
		{/if}
	</header>

	<div class="cl-body">
		{#if filtered.length === 0}
			<div class="docs-catalog-empty" role="status">
				<div class="cl-empty-inner">
					<span class="docs-catalog-empty-icon" aria-hidden="true">
						{#if items.length}
							<HugeiconsIcon icon={Search01Icon} size={22} />
						{:else}
							<Icon name="RiHeartLine" size={22} />
						{/if}
					</span>
					<p class="cl-empty-title">{items.length > 0 ? 'No matching components' : 'No favorites yet'}</p>
					<p class="cl-empty-text">
						{items.length > 0
							? 'Try a different search or clear the filters.'
							: 'Select the heart on a component to save it here.'}
					</p>
					<div class="cl-empty-actions">
						{#if items.length > 0}
							<button type="button" class="cl-pill" onclick={clearFilters}>Clear filters</button>
						{:else}
							<a href="/get-started/index" class="cl-pill cl-pill--link">Browse components</a>
						{/if}
					</div>
				</div>
			</div>
		{:else}
			<div class="cl-grid">
				{#each filtered as item (item.key)}
					{@const isSaved = savedSet.has(item.key) || isComponentSaved(item.key)}
					{@const hovered = hoveredKey === item.key}
					{@const showVideo = Boolean(item.videoUrl) && !failedVideos.has(item.key)}
					{@const base = item.videoUrl.replace(/\.(webm|mp4)$/i, '') + (item.videoUrl ? videoSuffix : '')}
					<div class="cl-cell">
						<a
							href={`${basePath}${item.path}`}
							data-item-key={item.key}
							class="browse-card"
							style:border-radius="{CARD_RADIUS}px"
							onmouseenter={() => (hoveredKey = item.key)}
							onmouseleave={() => {
								if (hoveredKey === item.key) hoveredKey = null;
							}}
						>
							<div class="browse-card-media">
								<div class="browse-card-well">
									{#if showVideo}
										{#key base}
											<video
												use:trackVideo={item.key}
												loop
												muted
												playsinline
												preload="none"
												poster={`${base}.webp`}
												class="browse-card-video"
											>
												<source src={`${base}.webm`} type="video/webm" />
												<source src={`${base}.mp4`} type="video/mp4" onerror={() => markFailed(item.key)} />
											</video>
										{/key}
									{:else}
										<div class="browse-card-empty" aria-hidden="true">
											<span>{`<${item.title.replace(/\s+/g, '')} />`}</span>
										</div>
									{/if}
								</div>

								{#if item.isNew || item.isNewSinceLastVisit}
									<span class="cl-badge">{item.isNewSinceLastVisit ? 'Since last visit' : 'New'}</span>
								{/if}

								{#if hasDeleteButton}
									<button
										type="button"
										class="cl-fav cl-fav--delete"
										aria-label="Remove from favorites"
										style:opacity={hovered ? 1 : 0}
										style:pointer-events={hovered ? 'auto' : 'none'}
										onclick={(event) => removeItem(event, item.key)}
									>
										<Icon name="FiTrash2" size={13} />
									</button>
								{:else if hasFavoriteButton}
									<button
										type="button"
										class="cl-fav"
										aria-label={isSaved ? 'Remove from favorites' : 'Add to favorites'}
										style:opacity={isSaved || hovered ? 1 : 0}
										style:pointer-events={isSaved || hovered ? 'auto' : 'none'}
										style:color={isSaved ? '#fff' : 'rgba(255,255,255,0.85)'}
										onclick={(event) => toggleItem(event, item.key, item.title)}
									>
										<Icon name={isSaved ? 'RiHeartFill' : 'RiHeartLine'} size={13} />
									</button>
								{/if}
							</div>
							<div class="cl-card-text">
								<p class="browse-card-title">{item.title}</p>
								<p class="cl-card-category">{item.categoryLabel}</p>
							</div>
						</a>
					</div>
				{/each}
			</div>
		{/if}
	</div>

	{#if showDirectory && filtered.length > 0}
		<details class="docs-directory">
			<summary>Browse by name</summary>
			<nav aria-label="Component directory">
				<ul>
					{#each directory as item (item.key)}
						<li><a href={`${basePath}${item.path}`}>{item.title}</a></li>
					{/each}
				</ul>
			</nav>
		</details>
	{/if}
</div>

<style>
	:where(.docs-catalog-picker) {
		display: flex;
		flex-direction: column;
		gap: 6px;
		position: relative;
	}

	:where(.docs-catalog-trigger) {
		width: 100%;
		justify-content: space-between;
		text-align: start;
		user-select: none;
	}

	.cl-menu-item {
		justify-content: space-between;
		line-height: 20px;
	}

	.cl-menu-check {
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.cl-menu-check :global(svg) {
		width: 16px;
		height: 16px;
	}

	.cl-body {
		margin-top: 16px;
		container-type: inline-size;
	}

	.cl-grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		grid-auto-rows: 272px;
		column-gap: 12px;
	}

	@container (min-width: 480px) {
		.cl-grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}

	@container (min-width: 700px) {
		.cl-grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}

	.cl-cell {
		padding-bottom: 12px;
		min-width: 0;
	}

	.browse-card {
		display: block;
		padding: 6px;
		overflow: hidden;
		text-decoration: none;
	}

	.browse-card-media {
		position: relative;
		overflow: hidden;
		border-radius: 16px;
	}

	.browse-card-well {
		height: 190px;
		border-radius: 16px;
		overflow: hidden;
	}

	.browse-card-empty {
		display: flex;
		height: 100%;
		align-items: center;
		justify-content: center;
	}

	.browse-card-empty span {
		padding: 0 16px;
		color: var(--text-muted);
		font-family: 'Geist Mono', monospace;
		font-size: 12px;
		font-weight: 500;
		letter-spacing: -0.2px;
		text-align: center;
	}

	.cl-badge {
		position: absolute;
		top: 8px;
		left: 8px;
		z-index: 2;
		padding: 3px 8px;
		border: 1px solid transparent;
		border-radius: 6px;
		background: var(--new-badge-bg);
		box-shadow: var(--surface-ghost-highlight);
		backdrop-filter: var(--surface-ghost-blur);
		-webkit-backdrop-filter: var(--surface-ghost-blur);
		color: var(--new-badge-text);
		font-size: 10px;
		font-weight: 500;
		line-height: 1;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		pointer-events: none;
	}

	.cl-fav {
		position: absolute;
		top: 8px;
		right: 8px;
		z-index: 2;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 28px;
		height: 28px;
		min-width: unset;
		padding: 0;
		border: 1px solid transparent;
		border-radius: 8px;
		background: rgba(0, 0, 0, 0.4);
		box-shadow: var(--surface-ghost-highlight);
		backdrop-filter: var(--surface-ghost-blur);
		-webkit-backdrop-filter: var(--surface-ghost-blur);
		color: rgba(255, 255, 255, 0.85);
		cursor: pointer;
		transition:
			opacity 0.2s ease,
			background-color 0.2s ease,
			transform 0.2s ease;
	}

	.cl-fav:hover {
		background: rgba(0, 0, 0, 0.6);
		transform: scale(1.1);
	}

	.cl-fav:focus-visible {
		opacity: 1 !important;
		pointer-events: auto !important;
	}

	@media (hover: none), (pointer: coarse) {
		.cl-fav {
			width: 36px;
			height: 36px;
			opacity: 1 !important;
			pointer-events: auto !important;
		}
	}

	.cl-fav--delete:hover {
		background: rgba(0, 0, 0, 0.55);
		color: #ef4444;
	}

	.cl-card-text {
		padding: 12px 10px 8px;
	}

	.browse-card-title {
		margin: 0;
		color: var(--text-primary);
		font-size: 14.5px;
		font-weight: 500;
		line-height: 1.25;
		letter-spacing: -0.25px;
	}

	.cl-card-category {
		margin: 3px 0 0;
		color: var(--text-dimmed);
		font-size: 12px;
		font-weight: 500;
	}

	.cl-empty-inner {
		position: relative;
	}

	.cl-empty-title {
		margin: 0 0 4px;
		color: var(--text-primary);
		font-size: 24px;
		font-weight: 500;
	}

	.cl-empty-text {
		margin: 0 0 24px;
		color: var(--text-muted);
		font-size: 15px;
	}

	.cl-empty-actions {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 8px;
	}

	.cl-pill {
		display: flex;
		align-items: center;
		justify-content: center;
		height: 42px;
		padding: 0 16px;
		border: 1px solid transparent;
		border-radius: 10px;
		background: var(--color-primary);
		color: var(--text-on-accent);
		font-size: 14px;
		font-weight: 500;
		cursor: pointer;
		transition:
			background var(--transition-base),
			transform var(--dur-press) var(--ease-out);
	}

	.cl-pill--link {
		line-height: 0;
	}

	.cl-pill:hover {
		opacity: 0.9;
	}

	.cl-pill:active {
		transform: scale(0.97);
	}
</style>
