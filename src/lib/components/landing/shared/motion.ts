export function observeVisible(node: Element, onChange: (visible: boolean) => void, rootMargin = '150px') {
	if (typeof IntersectionObserver === 'undefined') {
		onChange(true);
		return () => {};
	}
	let inViewNow = false;
	let tabVisible = document.visibilityState !== 'hidden';
	const sync = () => onChange(inViewNow && tabVisible);
	const observer = new IntersectionObserver(
		(entries) => {
			inViewNow = entries[entries.length - 1].isIntersecting;
			sync();
		},
		{ rootMargin }
	);
	observer.observe(node);
	const onVisibility = () => {
		tabVisible = document.visibilityState !== 'hidden';
		sync();
	};
	document.addEventListener('visibilitychange', onVisibility);
	return () => {
		observer.disconnect();
		document.removeEventListener('visibilitychange', onVisibility);
	};
}

export function observeNearOnce(node: Element, onNear: () => void, rootMargin = '600px 0px') {
	if (typeof IntersectionObserver === 'undefined') {
		onNear();
		return () => {};
	}
	const observer = new IntersectionObserver(
		([entry]) => {
			if (!entry.isIntersecting) return;
			onNear();
			observer.disconnect();
		},
		{ rootMargin }
	);
	observer.observe(node);
	return () => observer.disconnect();
}
