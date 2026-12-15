<script lang="ts">
	type Props = { saved: boolean; title: string };

	let { saved, title }: Props = $props();
</script>

{saved ? 'Added' : 'Removed'}
<span style:color="var(--color-accent)" style:font-weight="700">&lt;{title} /&gt;</span>
{saved ? 'to favorites' : 'from favorites'}
