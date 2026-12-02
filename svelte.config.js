import adapter from '@sveltejs/adapter-static';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

/** @type {import('@sveltejs/kit').Config} */
const config = {
	kit: {
		adapter: adapter({
			pages: 'build',
			assets: 'build',
			fallback: 'index.html',
			precompress: false,
			strict: true
		}),
		// TODO(security): Enforce HTTP Content-Security-Policy (frame-ancestors 'none'), X-Frame-Options: DENY, and X-Content-Type-Options: nosniff at the Cloudflare edge.
		csp: {
			mode: 'hash',
			directives: {
				'default-src': ['self'],
				'script-src': ['self'],
				'style-src': ['self', 'unsafe-inline'],
				'font-src': ['self', 'data:'],
				'img-src': [
					'self',
					'https://cards.scryfall.io',
					'https://svgs.scryfall.io',
					'https://cdn.discordapp.com',
					'data:'
				],
				'connect-src': [
					'self',
					'https://lattice.azure-api.net',
					'https://lattice-api.cityoftraitors.com',
					'https://api.scryfall.com'
				],
				'form-action': ['self'],
				'base-uri': ['self'],
				'object-src': ['none']
			}
		}
	},
	preprocess: vitePreprocess()
};

export default config;
