<script>
	import { toSummary } from '../../utils/Summary.js';

	let { title, description = undefined } = $props();
	const summary = $derived(toSummary(description));
</script>

<svelte:head>
	<title>{title}</title>
	<meta property="og:title" content={title} />
	{#if summary}
		<meta name="description" content={summary} />
		<meta property="og:description" content={summary} />
	{/if}
</svelte:head>
