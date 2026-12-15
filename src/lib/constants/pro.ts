import { BotIcon, CubeIcon, DashboardSquare01Icon, LayoutTemplateIcon, Layers01Icon } from '@hugeicons/core-free-icons';
import proSummary from './pro-summary.generated.json';

type Counts = typeof proSummary.counts;
type CountKey = Exclude<keyof Counts, 'total' | 'blockCategories' | 'appUiCategories'>;

export type ProShowcaseItem = { name: string; slug: string; href: string; image: string; imageLight?: string };

export type ProMediaItem = {
	name: string;
	slug: string;
	href: string;
	media?: { animated?: string; poster?: string; light?: string; dark?: string };
};

export type ProCategory = { count: number; noun: string; pitch?: string; path: string; items: ProMediaItem[] };

export const PRO_COUNTS: Counts = proSummary.counts;
export const PRO_LIBRARY_SUMMARY = `${PRO_COUNTS.total.toLocaleString('en-US')} components, marketing blocks, app UI patterns, full templates and agent skills`;
export const PRO_FREE: Record<string, number> = proSummary.plans.free;
export const PRO_ASSET_BASE: string = proSummary.assets.baseUrl;
export const PRO_SHOWCASE_ITEMS: Record<string, ProShowcaseItem[]> = proSummary.showcase;
export const PRO_CATEGORIES: Record<string, ProCategory> = proSummary.categories;

export type ProSection = {
	slug: string;
	label: string;
	sidebarLabel?: string;
	icon: typeof CubeIcon;
	countKey: CountKey;
	countLabel: string;
	tagline: string;
	proPath: string;
};

export const PRO_SECTIONS: ProSection[] = [
	{
		slug: 'components',
		label: 'Components',
		icon: CubeIcon,
		countKey: 'components',
		countLabel: 'animated components',
		tagline: 'Text effects, galleries, shaders and 3D in Tailwind or plain CSS.',
		proPath: '/docs/components'
	},
	{
		slug: 'blocks',
		label: 'Blocks',
		icon: Layers01Icon,
		countKey: 'blocks',
		countLabel: 'page sections',
		tagline: 'Mix heroes, pricing sections and more in the Landing Builder.',
		proPath: '/docs/blocks'
	},
	{
		slug: 'app-ui',
		label: 'App UI',
		icon: DashboardSquare01Icon,
		countKey: 'appUi',
		countLabel: 'app UI blocks',
		tagline: 'Dashboards, tables and AI interfaces in two styles, with RTL support.',
		proPath: '/docs/app-ui'
	},
	{
		slug: 'templates',
		label: 'Templates',
		icon: LayoutTemplateIcon,
		countKey: 'templates',
		countLabel: 'full templates',
		tagline: 'Complete sites with source code for both Next.js and Astro.',
		proPath: '/docs/templates'
	},
	{
		slug: 'agent-kit',
		label: 'Agent Kit',
		icon: BotIcon,
		countKey: 'agentKit',
		countLabel: 'Agent Kit items',
		tagline: 'Design skills, page prompts and recipes for your coding agent.',
		proPath: '/docs/agent-kit'
	}
];

export const PRO_PROMO = {
	code: 'JOY40',
	label: '40% off',
	dates: 'until 31 Dec',
	start: new Date('2026-12-01T00:00:00+14:00'),
	end: new Date('2027-01-01T00:00:00-12:00')
};

export const isProPromoActive = () => {
	const now = Date.now();
	return now >= PRO_PROMO.start.getTime() && now < PRO_PROMO.end.getTime();
};

export const proFreeCount = (section: ProSection) => PRO_FREE[section.countKey] ?? 0;

export const PRO_PANEL = {
	title: 'Building with React too? Try React Bits Pro.',
	description: 'Components, page blocks, app UI, templates, the Agent Kit and page builders, ready to launch.',
	path: '/'
};
