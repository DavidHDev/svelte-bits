import { untrack } from 'svelte';

export const QUALITY_STEPS = [
	{ dpr: 1.5, pixels: 900000, quality: 'medium', lite: false },
	{ dpr: 1.15, pixels: 640000, quality: 'medium', lite: false },
	{ dpr: 0.9, pixels: 450000, quality: 'medium', lite: false },
	{ dpr: 0.75, pixels: 330000, quality: 'low', lite: false },
	{ dpr: 0.6, pixels: 230000, quality: 'low', lite: true }
];

export type QualityStep = (typeof QUALITY_STEPS)[number];

const STORAGE_KEY = 'sb-landing-quality';
const LAST = QUALITY_STEPS.length - 1;
const SLOW_FRAME_MS = 23;
const WINDOW_MS = 800;
let liteSurfaces = 0;

const startLevel = () => {
	if (typeof window === 'undefined') return 0;
	const nav = navigator as Navigator & { deviceMemory?: number };
	const cores = nav.hardwareConcurrency || 8;
	const memory = nav.deviceMemory || 8;
	if (cores <= 2 || memory <= 2 || window.matchMedia('(prefers-reduced-transparency: reduce)').matches) return LAST;
	const base = cores <= 4 || memory <= 4 ? 2 : 0;
	try {
		const saved = Number(sessionStorage.getItem(STORAGE_KEY));
		if (Number.isInteger(saved) && saved > base) return Math.min(LAST, saved);
	} catch {
		return base;
	}
	return base;
};

export function adaptiveQuality(active: () => boolean) {
	let level = $state(startLevel());

	$effect(() => {
		if (level !== LAST) return;
		if (++liteSurfaces === 1) document.documentElement.setAttribute('data-lite', '');
		return () => {
			if (--liteSurfaces === 0) document.documentElement.removeAttribute('data-lite');
		};
	});

	$effect(() => {
		const current = level;
		if (!active() || current >= LAST) return;
		const known = untrack(startLevel);
		if (known > current) {
			level = known;
			return;
		}
		let frame = 0;
		let last = 0;
		let samples = 0;
		let slow = 0;
		let start = performance.now() + 500;
		const tick = (now: number) => {
			if (last && now >= start) {
				samples++;
				if (now - last > SLOW_FRAME_MS) slow++;
				if (now - start >= WINDOW_MS) {
					if (slow >= 3 && slow > samples * 0.25) {
						const next = Math.min(LAST, current + (slow > samples * 0.8 ? 2 : 1));
						try {
							sessionStorage.setItem(STORAGE_KEY, String(next));
						} catch {
							level = next;
							return;
						}
						level = next;
						return;
					}
					samples = slow = 0;
					start = now;
				}
			}
			last = now;
			frame = requestAnimationFrame(tick);
		};
		frame = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(frame);
	});

	return {
		get step() {
			return QUALITY_STEPS[level];
		}
	};
}
