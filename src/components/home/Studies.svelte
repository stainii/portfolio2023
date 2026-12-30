<script>
	import { formatPeriod } from '../../utils/Period.js';

	let { studies } = $props();

	const isCertificate = ({ title }) => /certified/i.test(title);
	const groups = $derived([
		{ title: 'Certificates', items: studies.filter(isCertificate) },
		{ title: 'Degree and trainings', items: studies.filter((study) => !isCertificate(study)) }
	]);
</script>

<h1>Studies and trainings</h1>
{#each groups as { title, items } (title)}
	<h2>{title}</h2>
	<ul>
		{#each items as study (study.title)}
			<li>
				<img src={study.thumbnail} alt="" />
				<div>
					<p class="title">{study.title}</p>
					<p class="metadata">{formatPeriod(study.period)}, {study.company}</p>
				</div>
			</li>
		{/each}
	</ul>
{/each}

<style>
	h2 {
		margin: 2.5rem 0 1rem;
		font-size: 1.05rem;
		font-weight: 500;
	}

	ul {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 380px), 1fr));
		gap: 24px 40px;
		margin: 0 5% 0 0;
		padding: 0;
		list-style: none;
	}

	li {
		display: grid;
		grid-template-columns: 76px minmax(0, 1fr);
		gap: 20px;
		align-items: center;
		break-inside: avoid;
	}

	img {
		width: 76px;
		height: 60px;
		object-fit: contain;
	}

	p {
		margin: 0;
		line-height: 1.55;
	}

	.title {
		font-weight: 700;
	}

	.metadata {
		color: var(--green-text);
	}

	@media (max-width: 800px) {
		ul {
			margin-right: 0;
		}
	}

	@media print {
		h2 {
			margin: 0.6rem 0 0.3rem;
			font-size: 0.8rem;
		}

		ul {
			grid-template-columns: 1fr 1fr;
			gap: 8px 20px;
		}

		li {
			grid-template-columns: 40px minmax(0, 1fr);
			gap: 10px;
		}

		img {
			width: 40px;
			height: 32px;
		}
	}
</style>
