import { getStarsCount } from '$lib/utils/stars';

const CACHE_KEY = 'github_stars_cache';
const CACHE_DURATION = 24 * 60 * 60 * 1000;
const DEFAULT_STARS = '430';

const readCache = () => {
	try {
		const { count, timestamp } = JSON.parse(localStorage.getItem(CACHE_KEY) as string) || {};
		if (!count || count === 'NAN') return null;
		return { stars: String(count), fresh: Date.now() - timestamp < CACHE_DURATION };
	} catch {
		return null;
	}
};

let request: Promise<string | null> | null = null;

const fetchStars = () => {
	request ??= getStarsCount().then((count) => {
		if (!count || count === 'NAN') return null;
		try {
			localStorage.setItem(CACHE_KEY, JSON.stringify({ count, timestamp: Date.now() }));
		} catch {
			return count;
		}
		return count;
	});
	return request;
};

export function useStars() {
	let stars = $state<string>(DEFAULT_STARS);

	$effect(() => {
		const cached = readCache();
		if (cached) stars = cached.stars;
		if (cached?.fresh) return;
		let active = true;
		fetchStars().then((count) => {
			if (active && count) stars = count;
		});
		return () => {
			active = false;
		};
	});

	return {
		get value() {
			return stars;
		}
	};
}
