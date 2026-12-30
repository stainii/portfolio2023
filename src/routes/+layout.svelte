<script>
	import '../app.css';
	import '../../node_modules/prismjs/themes/prism.min.css';
	import '../../node_modules/prismjs/themes/prism-okaidia.min.css';
	import { fade } from 'svelte/transition';
	import { initializeCarouselWebComponent } from '../utils/Carousel.js';
	import { browser } from '$app/env';

	let { data, children } = $props();

	if (browser) {
		initializeCarouselWebComponent();
	}
</script>
<div class='pages'>
	{#key data.url}
		<div class='container'
				 in:fade={{duration: 300, delay: 300 }}
				 out:fade={{duration: 300 }}>
			{@render children()}
		</div>
	{/key}
</div>

<style>
    /* During the fade there are two pages. They share one cell, so the old page cannot push the new
       page down. Otherwise a link such as /#labs scrolls too far. */
    .pages {
        display: grid;
        grid-template: 100% / 100%;
        height: 100%;
    }

    .container {
        grid-area: 1 / 1;
        height: 100%;
        width: 100%;
    }
</style>
