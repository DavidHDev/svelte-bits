<script module lang="ts">
	import {
		ArrowDown01Icon,
		ArrowRight01Icon,
		ArrowTurnBackwardIcon,
		ArrowUp01Icon,
		Cancel01Icon,
		DashboardSquare01Icon,
		Image01Icon,
		Motion01Icon,
		MousePointerClickIcon,
		PuzzleIcon,
		Search01Icon,
		TextFontIcon
	} from '@hugeicons/core-free-icons';
	import { CATEGORIES } from '$lib/constants/categories';
	import { METADATA_BY_PATH, navSlug } from '$lib/constants/docsNav';
	import { getComponentMatchLabel, rankComponentSearch } from '$lib/utils/componentSearch';

	type IconNode = typeof Search01Icon;

	type Item = {
		name: string;
		href: string;
		icon: IconNode;
		category?: string;
		description?: string;
		tags?: string[];
		context?: string;
	};

	type Group = { title: string; items: Item[]; grid?: boolean };

	const RECENTS_KEY = 'sveltebits:search-recents';
	const MAX_RECENTS = 5;

	const readPreference = <T,>(key: string, fallback: T): T => {
		try {
			return JSON.parse(localStorage.getItem(key) as string) ?? fallback;
		} catch {
			return fallback;
		}
	};

	const savePreference = (key: string, value: unknown) => {
		try {
			localStorage.setItem(key, JSON.stringify(value));
		} catch {
			return;
		}
	};

	const categoryIcons: Record<string, IconNode> = {
		'Text Animations': TextFontIcon,
		Animations: Motion01Icon,
		Components: PuzzleIcon,
		Micro: MousePointerClickIcon,
		Backgrounds: Image01Icon
	};

	const categories = CATEGORIES.filter((category) => category.name !== 'Get Started');

	const shortcuts: Item[] = [
		{ name: 'All components', href: '/get-started/index', icon: DashboardSquare01Icon },
		...categories.map(({ name }) => ({ name, href: '/c/' + navSlug(name), icon: categoryIcons[name] }))
	];

	const components: Item[] = categories.flatMap(({ name: category, subcategories }) =>
		subcategories.map((name) => {
			const href = '/' + navSlug(category) + '/' + navSlug(name);
			const metadata = METADATA_BY_PATH.get(href)?.meta;
			return {
				name,
				href,
				category,
				description: metadata?.description,
				tags: metadata?.tags,
				icon: categoryIcons[category]
			};
		})
	);

	function searchComponents(query: string): Item[] {
		const results: (Item & { score: number })[] = [];
		for (const item of components) {
			const match = rankComponentSearch(item, query);
			if (match)
				results.push({
					...item,
					context: getComponentMatchLabel(item.category as string, match.type),
					score: match.score
				});
		}
		return results.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name)).slice(0, 8);
	}

	function getGroups(query: string, history: string[]): Group[] {
		if (!query) {
			const recents = history
				.map((href) => components.find((item) => item.href === href))
				.filter((item): item is Item => Boolean(item));
			return [
				{ title: 'Recent', items: recents },
				{ title: 'Jump to', items: shortcuts, grid: true }
			];
		}
		return [{ title: 'Svelte Bits', items: searchComponents(query) }];
	}

	const readHistory = () => {
		const saved = readPreference<unknown>(RECENTS_KEY, []);
		return Array.isArray(saved)
			? saved.filter((href): href is string => typeof href === 'string').slice(0, MAX_RECENTS)
			: [];
	};
</script>

<script lang="ts">
	import { goto } from '$app/navigation';
	import { HugeiconsIcon } from '@hugeicons/svelte';
	import './SearchDialog.css';

	type Props = {
		isOpen?: boolean;
		onClose?: () => void;
		onToggle?: () => void;
	};

	let { isOpen = false, onClose, onToggle }: Props = $props();

	let input = $state('');
	let selectedHref = $state<string | null>(null);
	let history = $state<string[]>([]);
	let resultsEl = $state<HTMLDivElement | null>(null);
	let inputEl = $state<HTMLInputElement | null>(null);

	const query = $derived(input.trim());
	const groups = $derived(getGroups(query, history));
	const rows = $derived(groups.flatMap((group) => group.items));
	const selected = $derived(
		Math.max(
			0,
			rows.findIndex((item) => item.href === selectedHref)
		)
	);
	const active = $derived(rows[selected]);
	const highlight = $derived.by(() => {
		const tokens = query.match(/[a-z0-9]+/gi);
		return tokens ? new RegExp('(' + tokens.join('|') + ')', 'gi') : null;
	});

	const close = () => onClose?.();

	$effect(() => {
		const onKey = (event: KeyboardEvent) => {
			if (event.defaultPrevented || event.isComposing || event.ctrlKey || event.metaKey || event.altKey) return;
			if (event.key === 'Escape' && isOpen) close();
			const target = event.target as HTMLElement | null;
			if (event.key !== '/' || target?.isContentEditable || target?.closest?.('input, textarea, select')) return;
			event.preventDefault();
			if (!isOpen) onToggle?.();
		};
		window.addEventListener('keydown', onKey);
		return () => window.removeEventListener('keydown', onKey);
	});

	function modal(node: HTMLDialogElement) {
		input = '';
		selectedHref = null;
		history = readHistory();
		const previous = document.body.style.overflow;
		document.body.style.overflow = 'hidden';
		node.showModal();
		node.querySelector('input')?.focus({ preventScroll: true });
		return {
			destroy() {
				node.close();
				document.body.style.overflow = previous;
			}
		};
	}

	const resetSelection = () => {
		selectedHref = null;
		if (resultsEl) resultsEl.scrollTop = 0;
	};

	const clear = () => {
		input = '';
		resetSelection();
		inputEl?.focus();
	};

	const select = (item: Item) => {
		if (!shortcuts.includes(item)) {
			savePreference(RECENTS_KEY, [item.href, ...history.filter((href) => href !== item.href)].slice(0, MAX_RECENTS));
		}
		void goto(item.href);
		close();
	};

	const onKeyDown = (event: KeyboardEvent) => {
		if (event.isComposing || !rows.length) return;
		if (event.key === 'Enter' && active) {
			event.preventDefault();
			select(active);
		} else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
			event.preventDefault();
			const next = (selected + (event.key === 'ArrowDown' ? 1 : -1) + rows.length) % rows.length;
			selectedHref = rows[next].href;
			const results = resultsEl;
			if (!results) return;
			if (next === 0) results.scrollTop = 0;
			else results.querySelector('#search-result-' + next)?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
		}
	};

	const splitName = (name: string) => (highlight ? name.split(highlight) : [name]);
</script>

{#snippet glyph(icon: IconNode, size = 17)}
	<HugeiconsIcon {icon} {size} strokeWidth={1.7} aria-hidden="true" />
{/snippet}

{#if isOpen}
	<dialog
		class="search-backdrop"
		use:modal
		aria-label="Search"
		oncancel={(event) => {
			event.preventDefault();
			close();
		}}
		onclick={(event) => {
			if (event.target === event.currentTarget) close();
		}}
	>
		<div class="search-dialog">
			<div class="search-input-row">
				{@render glyph(Search01Icon, 19)}
				<input
					bind:this={inputEl}
					class="search-input"
					role="combobox"
					aria-label="Search components"
					aria-controls="search-results"
					aria-activedescendant={active ? 'search-result-' + selected : undefined}
					aria-expanded={rows.length > 0}
					aria-autocomplete="list"
					autocomplete="off"
					spellcheck={false}
					value={input}
					oninput={(event) => {
						input = event.currentTarget.value;
						resetSelection();
					}}
					onkeydown={onKeyDown}
					placeholder="Search Svelte Bits…"
				/>
				<button
					type="button"
					class="search-dismiss"
					onclick={input ? clear : close}
					aria-label={input ? 'Clear search' : 'Close search'}
				>
					{#if !input}<kbd>esc</kbd>{/if}
					{@render glyph(Cancel01Icon, 16)}
				</button>
			</div>

			<div class="search-results" bind:this={resultsEl}>
				<div id="search-results" role="listbox" aria-label="Search results" hidden={!rows.length}>
					{#each groups as group (group.title)}
						{#if group.items.length > 0}
							<div role="group" aria-label={group.title}>
								<div class="search-group-label">{group.title}</div>
								<div class={group.grid ? 'search-shortcuts' : 'search-list'}>
									{#each group.items as item (item.href)}
										{@const index = rows.indexOf(item)}
										{@const context = item.context ?? item.category}
										<div
											id={'search-result-' + index}
											class="search-row"
											role="option"
											tabindex="-1"
											aria-selected={selected === index}
											onpointermove={(event) => {
												if (event.pointerType === 'mouse' && (event.movementX || event.movementY))
													selectedHref = item.href;
											}}
											onmousedown={(event) => event.preventDefault()}
											onclick={() => select(item)}
											onkeydown={() => {}}
										>
											<span class="search-row-icon">
												{@render glyph(item.icon ?? Search01Icon, 18)}
											</span>
											<span class="search-row-text">
												<span class="search-row-title">
													{#each splitName(item.name) as part, i (i)}{#if i % 2}<mark>{part}</mark>{:else}{part}{/if}{/each}
												</span>
												{#if context}<span class="search-row-meta">{context}</span>{/if}
											</span>
											<span class="search-row-trail">
												{@render glyph(ArrowRight01Icon, 16)}
											</span>
										</div>
									{/each}
								</div>
							</div>
						{/if}
					{/each}
				</div>
				{#if !rows.length}
					<div class="search-no-results">
						<span class="search-row-icon">
							{@render glyph(Search01Icon, 21)}
						</span>
						<p role="status">No results for <strong>“{query}”</strong></p>
						<button type="button" onclick={clear}>Clear search</button>
					</div>
				{/if}
			</div>

			<div class="search-footer">
				<div class="search-hints" aria-hidden="true">
					<span>
						<kbd>{@render glyph(ArrowUp01Icon, 13)}</kbd>
						<kbd>{@render glyph(ArrowDown01Icon, 13)}</kbd>
						Navigate
					</span>
					<span>
						<kbd>{@render glyph(ArrowTurnBackwardIcon, 13)}</kbd>
						Open
					</span>
				</div>
				<span role="status">
					{query && rows.length ? rows.length + (rows.length === 1 ? ' result' : ' results') : ''}
				</span>
			</div>
		</div>
	</dialog>
{/if}
