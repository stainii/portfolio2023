<script>
	import { onMount } from 'svelte';
	import { beforeNavigate } from '$app/navigation';

	let { contentsNode } = $props();

	const uniqueId = (Math.random() + 1).toString(36).substring(7);
	let nodes = $state.raw([]);
	let scrollY = $state(0);
	let innerHeight = $state(0);
	let componentActive = true;

	const treshold = $derived(innerHeight * 0.30);
	const middleOfScreen = $derived(scrollY + treshold);
	const nodeInScrollView = $derived(nodes.filter(node => node.position <= middleOfScreen)
		.reduce((n1, n2) => n1 && n1.position >= n2.position ? n1 : n2, undefined));
	const nextNode = $derived(nodes[nodes.indexOf(nodeInScrollView) + 1]);
	const distanceToNextNodeInPercentage = $derived(!nodeInScrollView || !nextNode ? 0 : Math.max(100 - ((nextNode.position - middleOfScreen) / (nextNode.position - nodeInScrollView.position) * 100), 0));

	const shouldFocusMainNode = (node) => nodeInScrollView === node && distanceToNextNodeInPercentage < 33;
	const shouldFocusFirstSubNode = (node) => nodeInScrollView === node && distanceToNextNodeInPercentage >= 33 && distanceToNextNodeInPercentage < 66;
	const shouldFocusSecondSubNode = (node) => nodeInScrollView === node && distanceToNextNodeInPercentage >= 66;

	const scrollPageTo = (position) => {
		window.scroll({
			top: position - treshold + 10,
			behavior: 'smooth'
		});
	};

	const scrollNodeIntoViewOfTableOfContents = () => {
		let parentElement = document.getElementById(uniqueId);
		let node = document.querySelector('.main-node-or-its-sub-nodes-in-focus');
		if (parentElement && node) {
			const parentRect = parentElement.getBoundingClientRect();
			const parentHeight = parentRect.height;

			const subRect = node.getBoundingClientRect();
			const subHeight = subRect.height;
			const subTopRelativeToParent = subRect.top - parentRect.top;

			const scrollTo = subTopRelativeToParent - (parentHeight / 2) + (subHeight / 2);

			parentElement.scrollTo({
				top: parentElement.scrollTop + scrollTo,
				behavior: 'smooth'
			});
		}

		return true;
	};

	const recalculateTableOfContentsNodes = () => {
		if (!componentActive) {
			return;
		}

		nodes = [...document.querySelectorAll(contentsNode)]
			.map(header => {
				return {
					name: header.textContent,
					position: header.getBoundingClientRect().top + window.pageYOffset || document.documentElement.scrollTop
				};
			});
	};

	// images that load later can move the headers, so recalculate on every scroll as well
	const onScroll = () => {
		recalculateTableOfContentsNodes();
		scrollNodeIntoViewOfTableOfContents();
	};

	onMount(recalculateTableOfContentsNodes);

	beforeNavigate(() => {
		componentActive = false;
	});
</script>

<svelte:window bind:scrollY bind:innerHeight onresize={recalculateTableOfContentsNodes}
							 onscroll={onScroll} />

{#if nodes.length > 0}
	<nav class='toc' id={uniqueId} aria-label='Table of contents'>
		{#each nodes as node, i}
			<button type='button' class={['main node', {
					focus: shouldFocusMainNode(node),
					'before-focus': shouldFocusFirstSubNode(node),
					'main-node-or-its-sub-nodes-in-focus': node === nodeInScrollView
				}]}
					 aria-current={node === nodeInScrollView ? 'location' : undefined}
					 onclick={() => scrollPageTo(node.position)}>
				{node.name}
			</button>
			{#if i < nodes.length - 1}
				<!-- the steps between two titles have no text, so only the mouse can use them -->
				<div aria-hidden='true' class={['sub node', {
						focus: shouldFocusFirstSubNode(node),
						'before-focus': shouldFocusSecondSubNode(node)
					}]}
						 onclick={() => scrollPageTo(node.position + (nodes[nodes.indexOf(node) + 1]?.position - node.position) * 0.33)}>
				</div>
				<div aria-hidden='true' class={['sub node', {
						focus: shouldFocusSecondSubNode(node),
						'before-focus': shouldFocusMainNode(nodes[i+1])
					}]}
						 onclick={() => scrollPageTo(node.position + (nodes[nodes.indexOf(node) + 1]?.position - node.position) * 0.66)}>
				</div>
			{/if}
		{/each}
	</nav>
{/if}

<style>
    .toc {
        position: sticky;
        position: -webkit-sticky;
        top: 20%;
        height: 70dvh;
        overflow-y: scroll;
        scrollbar-width: none;
        -ms-overflow-style: none;
    }

    .toc::-webkit-scrollbar {
        width: 0;
        height: 0;
    }

    .node {
        transition: all 200ms;
        cursor: pointer;
        display: block;
        min-height: 1.5rem;
        padding-left: 20px;
        max-width: 70%; /* when the scale goes up 30% when focused, it should still be contained in the menu. */
    }

    /* a button that looks like plain text */
    button.node {
        box-sizing: content-box;
        display: flex; /* a block button centers its text vertically */
        align-items: flex-start;
        width: 100%;
        margin: 0;
        padding: 0 0 0 20px;
        border: none;
        background: none;
        color: inherit;
        font: inherit;
        letter-spacing: inherit;
        text-align: start;
    }

    button.node:focus-visible {
        outline: 2px solid var(--darkgreen);
        outline-offset: -2px; /* .toc hides what falls outside of it */
    }

    .node::before {
        content: '-';
        display: inline-block;
        width: 15px;
        height: 15px;
        color: var(--green);
        margin-right: 18px;
        left: 0;
        position: absolute;
    }

    .node.focus::before {
        margin-right: 8px;
        font-weight: bold;
    }

    .node.focus, .node.focus + .node, .node.before-focus {
        transform: scale(105%);
        transform-origin: left;
    }

    .main.node.main-node-or-its-sub-nodes-in-focus {
        font-weight: bold;
    }

    .node.focus {
        transform: scale(115%);
        transform-origin: left;
    }
</style>
