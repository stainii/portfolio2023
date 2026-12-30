<script>
	import Details from '../../../../components/details/Details.svelte';
	import Menu from '../../../../components/details/Menu.svelte';
	import Footer from '../../../../components/shared/Footer.svelte';
	import PageHead from '../../../../components/shared/PageHead.svelte';

	let { data } = $props();
	const { metadata, contents } = $derived(data);
</script>

<PageHead title={`${metadata.title} – Stijn Hooft`} description={metadata.description} />
<div class='container'>
	<Menu title={metadata.title} type={'labs'} urlToType={'/#labs'}></Menu>
	<Details contents={contents} metadata={metadata}></Details>
</div>
<Footer />
