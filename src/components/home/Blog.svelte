<script>
	import { groupBySeries } from '../../utils/BlogSeries.js';

	let { blogposts } = $props();
	const entries = $derived(groupBySeries(blogposts));
</script>

<h1 id="blog">Blogposts</h1>
<ul>
	{#each entries as { title, year, slug, parts } (title)}
		<li class="entry">
			<span class="metadata">{year}</span>
			{#if parts}
				<div>
					<p class="title">{title}</p>
					<ol>
						{#each parts as part (part.slug)}
							<li><a class="part" href={'/blog/' + part.slug}>{part.title}</a></li>
						{/each}
					</ol>
				</div>
			{:else}
				<div><a class="title" href={'/blog/' + slug}>{title}</a></div>
			{/if}
		</li>
	{/each}
</ul>

<style>
	ul {
		margin: 2.2rem 0 0;
		padding: 0;
		list-style: none;
	}

	.entry {
		display: grid;
		grid-template-columns: 4em minmax(0, 1fr);
		align-items: baseline;
		padding-block: 8px;
		break-inside: avoid;
	}

	.title {
		margin: 0;
		font-family: 'Poppins', sans-serif;
		font-size: 1.05rem;
		font-weight: 300;
		line-height: 1.5;
	}

	.metadata {
		color: var(--green-text);
	}

	ol {
		margin: 0;
		padding: 4px 0 8px 1.3em;
	}

	ol li {
		padding-block: 3px;
		line-height: 1.55;
	}

	a {
		padding: 0;
		color: var(--darkgray);
		opacity: 1;
		text-decoration-color: var(--green);
		text-decoration-thickness: 2px;
		text-underline-offset: 0.25em;
	}

	a::after {
		display: none;
	}

	.part,
	a:hover {
		text-decoration-line: underline;
	}

	.part:hover {
		text-decoration-color: currentColor;
	}

	a:focus-visible {
		outline: 3px solid var(--darkgreen);
		outline-offset: 4px;
	}

	@media print {
		ul {
			margin-top: 0.5rem;
		}

		.entry {
			padding-block: 2px;
		}

		.title {
			font-size: 0.8rem;
		}
	}
</style>
