<script>
	import { formatPeriod } from '../../utils/Period.js';

	let { labs } = $props();
</script>

<h1 id="labs">Labs</h1>
<ul>
	{#each labs as lab (lab.slug)}
		<li>
			<a href={'/labs/' + lab.slug}>
				<img src={lab.thumbnail} alt="" />
				<span class="title">{lab.title}</span>
				<span class="metadata">{formatPeriod(lab.period)}</span>
			</a>
		</li>
	{/each}
</ul>

<style>
	ul {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 260px), 1fr));
		gap: 44px 36px;
		margin: 2.2rem 5% 0 0;
		padding: 0;
		list-style: none;
	}

	li {
		break-inside: avoid;
	}

	a {
		display: block;
		color: var(--darkgray);
		text-decoration: none;
	}

	a:focus-visible {
		outline: 3px solid var(--darkgreen);
		outline-offset: 4px;
	}

	img {
		display: block;
		width: 100%;
		height: 170px;
		object-fit: contain;
		object-position: left bottom;
	}

	.title {
		display: block;
		margin-top: 14px;
		font-family: 'Poppins', sans-serif;
		font-weight: 500;
		line-height: 1.4;
	}

	a:hover .title {
		text-decoration: underline;
		text-decoration-color: var(--green);
		text-decoration-thickness: 2px;
		text-underline-offset: 0.25em;
	}

	.metadata {
		color: var(--green-text);
	}

	@media (max-width: 800px) {
		ul {
			margin-right: 0;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: 32px 18px;
		}

		img {
			height: 110px;
		}
	}

	@media print {
		ul {
			grid-template-columns: repeat(3, minmax(0, 1fr));
			gap: 12px 20px;
			margin-top: 0.5rem;
		}

		img {
			height: 70px;
		}

		.title {
			margin-top: 4px;
		}
	}
</style>
