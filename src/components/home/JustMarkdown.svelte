<script>
	import { portfolioMarked } from '../../utils/PortfolioMarked.js';

	let { markdown } = $props();
	const content = $derived(portfolioMarked.parse(markdown));
</script>
{@html content}
