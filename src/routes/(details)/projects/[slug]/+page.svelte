<script>
	import Details from '../../../../components/details/Details.svelte';
	import Menu from '../../../../components/details/Menu.svelte';
	import Footer from '../../../../components/shared/Footer.svelte';

	let { data } = $props();
	const { metadata, contents } = $derived(data);
</script>

<div class='container'>
	<Menu title={metadata.title} type={'projects'} urlToType={'/#projects'}></Menu>
	<Details contents={contents} metadata={metadata}></Details>
</div>
<Footer />
