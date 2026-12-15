export type MotionPreference = 'system' | 'full' | 'reduced';

const STORAGE_KEY = 'svelte-bits-motion';
const isBrowser = typeof window !== 'undefined';

const normalize = (value: string | null): MotionPreference =>
	value === 'reduced' || value === 'full' ? value : 'system';

function readPreference(): MotionPreference {
	try {
		return normalize(window.localStorage.getItem(STORAGE_KEY));
	} catch {
		return 'system';
	}
}

const device = isBrowser ? window.matchMedia?.('(prefers-reduced-motion: reduce)') : null;

class MotionState {
	#preference = $state<MotionPreference>(isBrowser ? readPreference() : 'system');
	#device = $state(Boolean(device?.matches));
	#hydrated = $state(isBrowser);

	get preference(): MotionPreference {
		return this.#preference;
	}

	get reduced(): boolean {
		if (!this.#hydrated) return true;
		return this.#preference === 'system' ? this.#device : this.#preference === 'reduced';
	}

	setPreference = (value: MotionPreference) => {
		const next = normalize(value);
		try {
			if (next === 'system') window.localStorage.removeItem(STORAGE_KEY);
			else window.localStorage.setItem(STORAGE_KEY, next);
		} catch {
			this.#apply(next);
			return;
		}
		this.#apply(next);
	};

	#apply(value: MotionPreference) {
		if (this.#preference === value) return;
		this.#preference = value;
		this.sync();
	}

	setDevice(matches: boolean) {
		this.#device = matches;
		if (this.#preference === 'system') this.sync();
	}

	reload() {
		this.#apply(readPreference());
	}

	sync() {
		if (!isBrowser) return;
		document.documentElement.dataset.sbMotion = this.reduced ? 'reduced' : 'full';
	}
}

export const motion = new MotionState();

export const prefersReducedMotion = () => motion.reduced;

export const scrollBehavior = (): ScrollBehavior => (motion.reduced ? 'instant' : 'smooth');

if (isBrowser) {
	device?.addEventListener?.('change', (event) => motion.setDevice(event.matches));
	window.addEventListener('storage', (event) => {
		if (event.key === STORAGE_KEY || event.key === null) motion.reload();
	});
	motion.sync();
}
