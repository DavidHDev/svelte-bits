<script module lang="ts">
	let next = '';

	export const setEmoji = (value: string) => {
		next = value;
	};
</script>

<script lang="ts">
	const emoji = next;
</script>

<span aria-hidden="true">{emoji}</span>
