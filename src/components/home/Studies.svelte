<script>
	import Summary from './Summary.svelte';

	let { studies } = $props();
</script>
<h1>Studies and trainings</h1>
{#each studies as study}
	<Summary item={study} size='small' />
{/each}
