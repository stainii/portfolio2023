<script>
	let { type, urlToType, title } = $props();
</script>
<nav>
	<a class='home' href='/'>Stijn Hooft</a>
	<div class='breadcrumbs'>
		<a class='type' href={urlToType}>{type}</a> / <span class='slug' aria-current='page'>{title}</span>
	</div>
</nav>

<style>
    nav {
        font-family: 'Poppins', sans-serif;
        display: grid;
        grid-template-columns: 250px minmax(0, 1fr);
        grid-column-gap: 3rem;
				align-items: baseline;
				background-color: var(--white2);
				padding: 3% var(--window-padding-left-right);
    }

    a {
        text-decoration: none;
        color: var(--darkgray);
        cursor: pointer;
    }

    a::after {
        display: none;
    }

    .home {
        font-size: 200%;
        width: 250px;
        display: inline-block;
    }

    .slug {
        font-weight: bold;
        opacity: 0.75; /* the same as a link */
        padding: 0 2px;
    }

    @media (max-width: 1000px) {
        nav {
            grid-template-columns: 1fr;
				}

        .home, .breadcrumbs {
            text-align: center;
            margin: 0 auto;
        }
    }

</style>
