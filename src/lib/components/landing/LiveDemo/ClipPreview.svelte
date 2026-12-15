<script lang="ts">
	type Props = { asset: string };

	let { asset }: Props = $props();

	function clip(host: HTMLDivElement, source: string) {
		let stop = play(host, source);
		return {
			update(next: string) {
				stop();
				stop = play(host, next);
			},
			destroy: () => stop()
		};
	}

	function play(host: HTMLDivElement, source: string) {
		const video = document.createElement('video');
		video.muted = true;
		video.loop = true;
		video.playsInline = true;
		video.tabIndex = -1;
		for (const format of ['mp4', 'webm']) {
			const element = document.createElement('source');
			element.type = `video/${format}`;
			element.src = `${source}.${format}`;
			video.append(element);
		}

		const canvas = document.createElement('canvas');
		const context = 'requestVideoFrameCallback' in video ? canvas.getContext('2d', { alpha: false }) : null;
		const output = context ? canvas : video;
		host.append(output);
		let frame: number | undefined;
		if (context) {
			const draw = () => {
				if (!canvas.hasAttribute('data-ready')) {
					canvas.width = Math.min(video.videoWidth, Math.ceil(canvas.clientWidth * window.devicePixelRatio));
					canvas.height = Math.round((canvas.width * video.videoHeight) / video.videoWidth);
					canvas.dataset.ready = '';
				}
				context.drawImage(video, 0, 0, canvas.width, canvas.height);
				frame = video.requestVideoFrameCallback(draw);
			};
			frame = video.requestVideoFrameCallback(draw);
		} else {
			video.onplaying = () => (video.dataset.ready = '');
		}
		video.play().catch(() => {});

		return () => {
			if (frame !== undefined) video.cancelVideoFrameCallback(frame);
			video.pause();
			video.replaceChildren();
			video.load();
			output.remove();
		};
	}
</script>

<div use:clip={asset} aria-hidden="true"></div>
