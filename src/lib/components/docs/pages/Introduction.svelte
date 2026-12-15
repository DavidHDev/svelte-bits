<script lang="ts">
	import { onMount } from 'svelte';
	import { HugeiconsIcon } from '@hugeicons/svelte';
	import {
		ArrowRight02Icon,
		ArrowTurnBackwardIcon,
		ArrowUpRight01Icon,
		Copy01Icon,
		Image02Icon,
		McpServerIcon,
		PaintBoardIcon,
		Search01Icon,
		Shapes01Icon,
		Tick02Icon,
		TextFontIcon,
		Video01Icon,
		VolumeHighIcon
	} from '@hugeicons/core-free-icons';
	import CopyPageButton from '$lib/components/docs/getstarted/CopyPageButton.svelte';
	import CommandList from '$lib/components/docs/getstarted/CommandList.svelte';
	import DocsButtonBar from '$lib/components/docs/getstarted/DocsButtonBar.svelte';
	import InstallPreferenceFields from '$lib/components/docs/getstarted/InstallPreferenceFields.svelte';
	import { CATEGORIES } from '$lib/constants/categories';
	import { CATALOG, TOTAL_COMPONENTS } from '$lib/components/landing/shared/catalog';
	import { CATEGORY_ICONS, navSlug } from '$lib/constants/docsNav';
	import { GITHUB_URL } from '$lib/constants/site';
	import { PKG_TO_RUNNER, registryUrl } from '$lib/constants/cli';
	import { installation } from '$lib/components/docs/preview/lib/installation.svelte';
	import { proLinkProps, toolsLinkProps } from '$lib/utils/pro';

	const TOOLS = [
		{
			id: 'background-studio',
			label: 'Background Studio',
			path: '/tools/background-studio',
			icon: PaintBoardIcon,
			blurb:
				'Start from a preset, tune any animated background live, then export the code, a 4K image or a looping video.'
		},
		{
			id: 'center-stage',
			label: 'Center Stage',
			path: '/tools/center-stage',
			icon: Video01Icon,
			blurb:
				'Put a screenshot or recording on lifelike devices with depth and shadows. Perfect for launch videos or demos.'
		},
		{
			id: 'shape-magic',
			label: 'Shape Magic',
			path: '/tools/shape-magic',
			icon: Shapes01Icon,
			blurb: 'Design a logo mark or style your own logo with 3D materials. Export SVG, PNG, favicons, video or React.'
		},
		{
			id: 'texture-lab',
			label: 'Texture Lab',
			path: '/tools/texture-lab',
			icon: Image02Icon,
			blurb: 'Run photos, videos or your camera through 160 styles and 75+ effects, then export images, videos or GIFs.'
		},
		{
			id: 'sound-lab',
			label: 'Sound Lab',
			path: '/tools/sound-lab',
			icon: VolumeHighIcon,
			blurb:
				'Tune polished interface and video sounds live, then install one with a single command or download WAV, MP3 or OGG.'
		}
	];

	const AI_CHAT_ICON = [
		['path', { d: 'M14.1706 20.8905C18.3536 20.6125 21.6856 17.2332 21.9598 12.9909C22.0134 12.1607 22.0134 11.3009 21.9598 10.4707C21.6856 6.22838 18.3536 2.84913 14.1706 2.57107C12.7435 2.47621 11.2536 2.47641 9.8294 2.57107C5.64639 2.84913 2.31441 6.22838 2.04024 10.4707C1.98659 11.3009 1.98659 12.1607 2.04024 12.9909C2.1401 14.536 2.82343 15.9666 3.62791 17.1746C4.09501 18.0203 3.78674 19.0758 3.30021 19.9978C2.94941 20.6626 2.77401 20.995 2.91484 21.2351C3.05568 21.4752 3.37026 21.4829 3.99943 21.4982C5.24367 21.5285 6.08268 21.1757 6.74868 20.6846C7.1264 20.4061 7.31527 20.2668 7.44544 20.2508C7.5756 20.2348 7.83177 20.3403 8.34401 20.5513C8.8044 20.7409 9.33896 20.8579 9.8294 20.8905C11.2536 20.9852 12.7435 20.9854 14.1706 20.8905Z', stroke: 'currentColor', strokeLinejoin: 'round', strokeWidth: '1.5', key: '0' }],
		['path', { d: 'M7.5 15L9.34189 9.47434C9.43631 9.19107 9.7014 9 10 9C10.2986 9 10.5637 9.19107 10.6581 9.47434L12.5 15M15.5 9V15M8.5 13H11.5', stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round', strokeWidth: '1.5', key: '1' }]
	] as const;

	const SLIDERS = [
		{ label: 'Delay', value: '40ms', fill: '34%' },
		{ label: 'Duration', value: '0.6s', fill: '64%' },
		{ label: 'Threshold', value: '0.1', fill: '22%' }
	];

	const QUICK_START_STEPS = [
		{
			title: 'Browse components',
			path: '/get-started/index',
			description: 'Find an effect by name or explore a category.',
			visual: 'search'
		},
		{
			title: 'Try Split Text',
			path: '/text-animations/split-text',
			description: 'Adjust the timing and see each change live.',
			visual: 'sliders'
		},
		{
			title: 'Installation guide',
			path: '/get-started/installation',
			description: 'Add it with one command or copy the source.',
			visual: 'cli'
		}
	];

	const CATEGORY_DETAILS: Record<string, string> = {
		'Text Animations': 'Split, scramble, blur and morph text, from headlines to scroll-driven reveals.',
		Animations: 'Cursor effects, hover interactions and reveals that wrap around any element.',
		Components: 'Carousels, galleries, cards, menus and docks with the motion built in.',
		Micro: 'Small interactive pieces like toggles, sliders, buttons and loaders.',
		Backgrounds: 'Shader and canvas backgrounds for heroes and full pages, most with presets.'
	};

	const LIBRARY = CATEGORIES.filter((category) => CATEGORY_DETAILS[category.name]).map((category) => ({
		name: category.name,
		path: `/c/${navSlug(category.name)}`,
		count: CATALOG.filter((item) => item.category === category.name).length,
		description: CATEGORY_DETAILS[category.name],
		icon: CATEGORY_ICONS[category.name as keyof typeof CATEGORY_ICONS]
	}));

	const PRINCIPLES = [
		{
			title: 'You own the code',
			text: 'Components land in your project as source files, not an import, so you can change anything.'
		},
		{
			title: 'Props first',
			text: 'The details you would want to adjust are exposed as props, so most tweaks need no code edits.'
		},
		{
			title: 'Nothing to depend on',
			text: 'Svelte Bits is not an npm package. Install only what you use; each component lists its own dependencies.'
		},
		{
			title: 'One file each',
			text: 'Every component is a single TypeScript and Tailwind file, written with Svelte 5 runes.'
		}
	];

	const runner = $derived(PKG_TO_RUNNER[installation.packageManager]);
	const tool = $derived(installation.cliTool);
	const installItem = $derived({
		key: `${tool}-${installation.packageManager}`,
		label: `Install Split Text with ${tool}`,
		command: tool === 'jsrepo' ? `${runner} jsrepo add` : `${runner} shadcn@latest add`,
		target: registryUrl('split-text')
	});

	onMount(() => {
		const hash = window.location.hash;
		const target = hash ? document.getElementById(hash.slice(1)) : null;
		if (target) target.scrollIntoView();
		else window.scrollTo(0, 0);
	});
</script>

<section class="docs-section docs-intro">
	<div class="docs-page-header">
		<h1 class="docs-title">Introduction</h1>
		<CopyPageButton />
	</div>

	<p class="docs-lead">
		Svelte Bits is a free, open source library of {TOTAL_COMPONENTS} animated Svelte components and backgrounds. Customize
		them in the browser, then add the source to your project.
	</p>

	<div class="docs-quickstart">
		{#each QUICK_START_STEPS as step (step.title)}
			<a class="docs-quickstart-step" href={step.path}>
				<div class="docs-quickstart-well" aria-hidden="true">
					<div class="docs-qs-preview">
						{#if step.visual === 'search'}
							<span class="docs-qs-field">
								<HugeiconsIcon icon={Search01Icon} size={14} />
								split
								<span class="docs-qs-caret"></span>
							</span>
							{#each ['Split Text', 'Split Flap Text'] as name, index (name)}
								<span class="docs-qs-result">
									<HugeiconsIcon icon={TextFontIcon} size={13} />
									{name}
									{#if index === 0}<HugeiconsIcon icon={ArrowTurnBackwardIcon} size={13} />{/if}
								</span>
							{/each}
						{:else if step.visual === 'sliders'}
							{#each SLIDERS as slider (slider.label)}
								<span class="docs-qs-slider" style:--fill={slider.fill}>
									{slider.label}
									<span>{slider.value}</span>
								</span>
							{/each}
						{:else}
							<span class="docs-qs-cli">
								<span class="docs-qs-terminal">Terminal</span>
								<span class="docs-qs-command">
									<span class="docs-qs-install">
										<span>$</span> npx shadcn@latest add
										<br />
										@sveltebits/split-text
									</span>
									<span class="docs-qs-files">SplitText.svelte</span>
									<span class="docs-qs-success">
										<HugeiconsIcon icon={Tick02Icon} size={12} /> Installed
									</span>
								</span>
							</span>
						{/if}
					</div>
				</div>
				<div class="docs-quickstart-text">
					<h2>
						{step.title}
						<HugeiconsIcon icon={ArrowRight02Icon} size={15} strokeWidth={1.8} aria-hidden="true" />
					</h2>
					<p>{step.description}</p>
				</div>
			</a>
		{/each}
	</div>

	<h2 class="docs-section-title">What&apos;s inside</h2>

	<p class="docs-paragraph">
		Browse all {TOTAL_COMPONENTS} components across {LIBRARY.length} categories.
	</p>

	<div class="docs-intro-cats">
		{#each LIBRARY as category (category.name)}
			<a href={category.path} class="docs-intro-cat">
				<span class="docs-intro-cat-icon" aria-hidden="true">
					<HugeiconsIcon icon={category.icon} size={22} strokeWidth={1.6} />
				</span>
				<div class="docs-intro-cat-text">
					<h3>{category.name} <span class="docs-intro-count">{category.count}</span></h3>
					<p>{category.description}</p>
				</div>
				<HugeiconsIcon class="docs-intro-arrow" icon={ArrowUpRight01Icon} size={16} strokeWidth={1.8} />
			</a>
		{/each}
	</div>

	<h2 class="docs-section-title">Choose your CLI</h2>

	<p class="docs-paragraph">
		Set the CLI and package manager for every install command. You can change them here or in any component&apos;s Code
		tab.
	</p>

	<div class="docs-intro-setup">
		<div class="docs-code-options">
			<InstallPreferenceFields />
		</div>
		<CommandList items={[installItem]} />
	</div>

	<p class="docs-intro-after">
		The
		<a class="docs-inline-link" href="/get-started/installation">installation guide</a>
		also covers copying the source by hand.
	</p>

	<h2 class="docs-section-title">Working with AI</h2>

	<ul class="docs-intro-ai">
		<li>
			<HugeiconsIcon icon={AI_CHAT_ICON} size={19} aria-hidden="true" />
			<div>
				<strong>Copy for AI</strong>
				<p>Copy code or an install command, or open a prompt in ChatGPT, Claude or v0.</p>
			</div>
		</li>
		<li>
			<HugeiconsIcon icon={Copy01Icon} size={19} aria-hidden="true" />
			<div>
				<strong>Copy as Markdown</strong>
				<p>Copy any docs page, including its code examples, into a chat.</p>
			</div>
		</li>
		<li>
			<HugeiconsIcon icon={McpServerIcon} size={19} aria-hidden="true" />
			<div>
				<a href="/get-started/mcp">
					Set up MCP <HugeiconsIcon icon={ArrowRight02Icon} size={15} aria-hidden="true" />
				</a>
				<p>Let your agent find and install components through the shadcn MCP server.</p>
			</div>
		</li>
	</ul>

	<h2 class="docs-section-title">Free tools</h2>

	<p class="docs-paragraph">Five browser tools, free to use.</p>

	<div class="docs-intro-cats">
		{#each TOOLS as tool (tool.id)}
			<a {...toolsLinkProps(tool.path, `docs-introduction-${tool.id}`)} class="docs-intro-cat">
				<span class="docs-intro-cat-icon" aria-hidden="true">
					<HugeiconsIcon icon={tool.icon} size={22} strokeWidth={1.6} />
				</span>
				<div class="docs-intro-cat-text">
					<h3>{tool.label}</h3>
					<p>{tool.blurb}</p>
				</div>
				<HugeiconsIcon class="docs-intro-arrow" icon={ArrowUpRight01Icon} size={16} strokeWidth={1.8} />
			</a>
		{/each}
	</div>

	<h2 class="docs-section-title">Principles</h2>

	<p class="docs-paragraph">
		Svelte Bits exists to make expressive interfaces easy to build, and free. Four ideas shape every component:
	</p>

	<div class="docs-intro-principles">
		{#each PRINCIPLES as principle (principle.title)}
			<div class="docs-intro-principle">
				<h3>{principle.title}</h3>
				<p>{principle.text}</p>
			</div>
		{/each}
	</div>

	<h2 class="docs-section-title">Use motion with care</h2>

	<ul class="docs-list docs-intro-list">
		<li class="docs-list-item">
			<strong>Two or three per page.</strong> Effects compete for attention and for the GPU, so save them for the moments
			that matter.
		</li>
		<li class="docs-list-item">
			<strong>Plan for mobile.</strong> Swap heavy effects for lighter versions or static images on small screens.
		</li>
		<li class="docs-list-item">
			<strong>Test on real devices.</strong> Your machine is likely faster than your users&apos;, so check low-end phones
			and laptops before you ship.
		</li>
	</ul>

	<h2 class="docs-section-title">License</h2>

	<p class="docs-paragraph">
		Svelte Bits is free for personal and commercial work under the MIT + Commons Clause license. Use the components in
		any app, website or product, client work included. What you can&apos;t do is sell, sublicense or redistribute the
		components themselves, on their own, in a bundle or as a port.
		<a class="docs-inline-link" href={`${GITHUB_URL}/blob/main/LICENSE.md`} target="_blank" rel="noopener noreferrer">
			Read the license
		</a>
	</p>

	<h2 class="docs-section-title">Keep exploring</h2>

	<ul class="docs-list docs-intro-list">
		<li class="docs-list-item">
			<strong>What&apos;s new.</strong> The
			<a class="docs-inline-link" href="/get-started/changelog">changelog</a>
			lists every new component and update by month, with an RSS feed.
		</li>
		<li class="docs-list-item">
			<strong>React, Vue and Solid.</strong> Official versions live at
			<a class="docs-inline-link" href="https://reactbits.dev/" target="_blank" rel="noopener noreferrer">React Bits</a>,
			<a class="docs-inline-link" href="https://vue-bits.dev/" target="_blank" rel="noopener noreferrer">Vue Bits</a>
			and
			<a class="docs-inline-link" href="https://solid-bits.dev/" target="_blank" rel="noopener noreferrer">Solid Bits</a>.
		</li>
		<li class="docs-list-item">
			<strong>The whole product.</strong>
			<a class="docs-inline-link" {...proLinkProps('/', 'docs-introduction')}>React Bits Pro</a>
			adds animated React components, marketing blocks, App UI, Next.js and Astro templates, and the Agent Kit. You can
			browse and install components from your editor through the Pro MCP server.
		</li>
	</ul>

	<DocsButtonBar next={{ label: 'Installation', route: '/get-started/installation' }} />
</section>
