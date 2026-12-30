<script>
	import Intro from '../components/home/Intro.svelte';
	import CurriculumVitae from '../components/home/CurriculumVitae.svelte';
	import { browser } from '$app/env';
	import Footer from '../components/shared/Footer.svelte';
	import PageHead from '../components/shared/PageHead.svelte';

	let { data } = $props();
	const { contents } = $derived(data);
	let loaded = $state(false);

	if (browser) {
		initPageWhenLoaded();
	}

	function initPageWhenLoaded() {
		handleReadyState(document.readyState);
		document.addEventListener('readystatechange', (event) => {
			handleReadyState(event.target.readyState);
		});
	}

	function handleReadyState(readyState) {
		switch (readyState) {
			case 'loading':
				break;
			case 'interactive': {
				break;
			}
			case 'complete':
				initPage();
				break;
		}
	}

	function initPage() {
		loaded = true;
		console.debug('page loaded and initialized');
	}

</script>

<style>
    .fade-in-after-intro {
        opacity: 0;
        animation: fade-in 1s 400ms forwards;
    }

    .not-loaded-yet {
        opacity: 0;
    }

</style>

<PageHead title='Stijn Hooft – Software engineer, Java & web'
					description='Portfolio of Stijn Hooft, software engineer, specialized in Java and web technologies.' />
<div class={{ 'not-loaded-yet': !loaded }}>
	<Intro loaded={loaded} />
</div>
<div class={{ 'fade-in-after-intro': loaded, 'not-loaded-yet': !loaded }}>
	<CurriculumVitae contents={contents} />
	<Footer />
</div>
