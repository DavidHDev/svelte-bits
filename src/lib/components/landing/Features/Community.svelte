<script lang="ts">
	import Icon from '$lib/components/docs/preview/Icon.svelte';
	import { useStars } from '$lib/hooks/useStars.svelte';

	const stars = useStars();
</script>

<div class="ln-feat-sky" aria-hidden="true">
	<div class="ln-feat-starfield"></div>
	<span>
		<Icon name="Star" size={15} strokeWidth={1.6} /> GitHub Stars
	</span>
	<strong>{stars.value}</strong>
	<div class="ln-feat-horizon"></div>
</div>
