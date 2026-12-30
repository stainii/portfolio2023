import adapter from '@sveltejs/adapter-node';
import { sveltekit } from '@sveltejs/kit/vite';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vite';

export default defineConfig({
	server: {
		// On AWS, CloudFront serves the photos and videos. During development, Vite gets them elsewhere.
		proxy: process.env.RESOURCES_URL
			? { '/resources': { target: process.env.RESOURCES_URL, changeOrigin: true } }
			: undefined
	},
	plugins: [
		sveltekit({
			preprocess: vitePreprocess(),
			adapter: adapter()
		})
	]
});
