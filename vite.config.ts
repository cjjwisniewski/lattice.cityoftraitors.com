import { sveltekit } from '@sveltejs/kit/vite';
import { SvelteKitPWA } from '@vite-pwa/sveltekit';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		sveltekit(),
		SvelteKitPWA({
			registerType: 'autoUpdate',
			manifest: {
				name: 'Lattice — Competitive MTG Matchup Telemetry',
				short_name: 'Lattice',
				description:
					'Field-weighted competitive Magic: The Gathering matchup telemetry, offline match logger, and decklist package tracker.',
				start_url: '/',
				scope: '/',
				display: 'standalone',
				background_color: '#0b0f17',
				theme_color: '#0b0f17',
				icons: [
					{
						src: '/icons/icon-192.png',
						sizes: '192x192',
						type: 'image/png'
					},
					{
						src: '/icons/icon-512.png',
						sizes: '512x512',
						type: 'image/png'
					},
					{
						src: '/icons/icon-maskable-512.png',
						sizes: '512x512',
						type: 'image/png',
						purpose: 'maskable'
					}
				]
			},
			workbox: {
				globPatterns: ['**/*.{js,css,html,svg,png,woff,woff2,ico}'],
				runtimeCaching: [
					{
						urlPattern: ({ url }) =>
							/^\/api\/(matrix|meta|decklists|cards)/.test(url.pathname) ||
							((url.hostname === 'lattice.azure-api.net' || url.hostname.includes('lattice-api')) &&
								/^\/api\/(matrix|meta|decklists|cards)/.test(url.pathname)),
						handler: 'StaleWhileRevalidate',
						options: {
							cacheName: 'lattice-api-telemetry',
							expiration: {
								maxEntries: 64,
								maxAgeSeconds: 60 * 60 * 24 * 7
							},
							cacheableResponse: {
								statuses: [0, 200]
							}
						}
					}
				]
			}
		})
	],
	test: {
		include: ['src/**/*.{test,spec}.{js,ts}']
	}
});
