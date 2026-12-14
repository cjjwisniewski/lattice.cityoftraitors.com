<script lang="ts">
	import '@fontsource/ibm-plex-sans/400.css';
	import '@fontsource/ibm-plex-sans/500.css';
	import '@fontsource/ibm-plex-sans/600.css';
	import '@fontsource/ibm-plex-sans/700.css';
	import '@fontsource/ibm-plex-mono/400.css';
	import '@fontsource/ibm-plex-mono/500.css';
	import '@fontsource/ibm-plex-mono/600.css';
	import '$lib/styles/theme.css';

	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import {
		ApiError,
		fetchBanner,
		fetchCardDictionary,
		fetchUserInfo,
		logMatchBatch
	} from '$lib/api';
	import DemoBanner from '$lib/components/brand/DemoBanner.svelte';
	import Banner from '$lib/components/layout/Banner.svelte';
	import Footer from '$lib/components/layout/Footer.svelte';
	import Navbar from '$lib/components/layout/Navbar.svelte';
	import QuickLogModal from '$lib/components/logging/QuickLogModal.svelte';
	import { getCachedCardDictionary, saveCachedCardDictionary } from '$lib/offline/cardIndex';
	import { setOutboxUserScope } from '$lib/offline/outbox';
	import type { BannerData } from '$lib/types/lattice';
	import {
		formatStore,
		initDemoMode,
		initTheme,
		onlineStore,
		refreshOutbox,
		toastsStore,
		triggerOutboxFlush
	} from '$lib/stores/app';
	import {
		authCheckedStore,
		captureHashToken,
		clearAuthSession,
		getSessionToken,
		isDemoSessionStore,
		readCachedUser,
		restoreAuthSession,
		setCachedUser,
		TOKEN_STORAGE_KEY
	} from '$lib/stores/auth';

	let bannerData: BannerData | null = null;
	$: pathname = $page.url.pathname;
	$: showChrome = !pathname.startsWith('/login');
	const NOINDEX_PREFIXES = ['/login', '/account', '/admin', '/log', '/decks', '/events'];
	$: isNoindexRoute = NOINDEX_PREFIXES.some(
		(prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
	);
	$: canonicalPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
	$: canonicalUrl = `https://lattice.cityoftraitors.com${canonicalPath}`;

	onMount(() => {
		initTheme();
		initDemoMode();
		onlineStore.set(typeof navigator !== 'undefined' ? navigator.onLine : true);

		const bootstrap = async () => {
			const captured = captureHashToken();
			const restoredToken = restoreAuthSession();
			const cachedUser = readCachedUser();
			setOutboxUserScope(cachedUser?.user_id ?? null);
			if (
				cachedUser &&
				(cachedUser.default_format === 'premodern' || cachedUser.default_format === 'legacy')
			) {
				formatStore.set(cachedUser.default_format);
			}
			// Mark auth checked immediately using synchronous session restoration so pages
			// don't block behind banner/userinfo/outbox network round-trips.
			authCheckedStore.set(true);

			if (captured?.redirectTo && captured.redirectTo !== window.location.pathname) {
				void goto(captured.redirectTo, { replaceState: true });
			}

			const bannerTask = fetchBanner()
				.then((b) => {
					bannerData = b;
				})
				.catch(() => {
					bannerData = null;
				});

			const outboxInitTask = refreshOutbox();

			const profileTask = (async () => {
				if (!restoredToken && !getSessionToken()) return;
				try {
					const profile = await fetchUserInfo();
					setCachedUser(profile);
					await refreshOutbox();
					if (profile.default_format === 'premodern' || profile.default_format === 'legacy') {
						formatStore.set(profile.default_format);
					}
					await triggerOutboxFlush(logMatchBatch);
				} catch (err) {
					if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
						clearAuthSession();
					}
				}
			})();

			const cardDictTask = (async () => {
				try {
					const existing = await getCachedCardDictionary();
					if (existing.length === 0) {
						const dict = await fetchCardDictionary();
						if (dict.cards?.length) {
							await saveCachedCardDictionary(dict.cards, dict.updated_utc);
						}
					}
				} catch {
					// Ignore offline warmup error
				}
			})();

			await Promise.all([bannerTask, outboxInitTask, profileTask, cardDictTask]);
		};

		bootstrap();

		const handleOnline = async () => {
			onlineStore.set(true);
			if (getSessionToken()) {
				await triggerOutboxFlush(logMatchBatch);
			}
		};
		const handleOffline = () => onlineStore.set(false);
		const handleVisibility = async () => {
			if (document.visibilityState === 'visible' && navigator.onLine && getSessionToken()) {
				await triggerOutboxFlush(logMatchBatch);
			}
		};

		const handleStorage = async (event: StorageEvent) => {
			if (event.key === null || (event.key === TOKEN_STORAGE_KEY && !event.newValue)) {
				clearAuthSession();
				return;
			}
			if (event.key === TOKEN_STORAGE_KEY && event.newValue) {
				restoreAuthSession();
				try {
					const profile = await fetchUserInfo();
					setCachedUser(profile);
					await refreshOutbox();
				} catch {
					clearAuthSession();
				}
			}
		};

		window.addEventListener('online', handleOnline);
		window.addEventListener('offline', handleOffline);
		window.addEventListener('storage', handleStorage);
		document.addEventListener('visibilitychange', handleVisibility);

		return () => {
			window.removeEventListener('online', handleOnline);
			window.removeEventListener('offline', handleOffline);
			window.removeEventListener('storage', handleStorage);
			document.removeEventListener('visibilitychange', handleVisibility);
		};
	});
</script>

<svelte:head>
	{#if $page.error}
		<meta name="robots" content="noindex" />
	{:else if isNoindexRoute}
		<meta name="robots" content="noindex, nofollow" />
	{:else}
		<link rel="canonical" href={canonicalUrl} />
	{/if}
</svelte:head>

<a href="#main-content" class="skip-link">Skip to main content</a>

<div class="app-shell" class:has-chrome={showChrome}>
	{#if showChrome && bannerData && !$isDemoSessionStore}
		<Banner {bannerData} />
	{/if}
	{#if showChrome}
		<Navbar />
		{#if $isDemoSessionStore}
			<DemoBanner />
		{/if}
	{/if}

	<main id="main-content" tabindex="-1" class="app-main">
		<slot />
	</main>

	<QuickLogModal />

	{#if $toastsStore.length > 0}
		<div class="toast-stack" role="status" aria-live="polite">
			{#each $toastsStore as toast (toast.id)}
				<div class="toast surface-card {toast.tone}">{toast.text}</div>
			{/each}
		</div>
	{/if}

	{#if showChrome}
		<Footer />
	{/if}
</div>

<style>
	.app-shell {
		min-height: 100vh;
		display: flex;
		flex-direction: column;
	}
	.app-main {
		flex: 1;
		background: transparent;
	}
	.toast-stack {
		position: fixed;
		bottom: 1rem;
		right: 1rem;
		z-index: 1200;
		display: flex;
		flex-direction: column;
		gap: 0.45rem;
		max-width: 340px;
	}
	.toast {
		padding: 0.6rem 0.85rem;
		font-size: 0.83rem;
		font-weight: 500;
		box-shadow: var(--shadow-lg);
	}
	.toast.success {
		border-color: var(--color-success-border);
		color: var(--color-success);
	}
	.toast.warning {
		border-color: var(--color-warning-border);
		color: var(--color-warning);
	}
	.toast.error {
		border-color: var(--color-error-border);
		color: var(--color-error);
	}
	@media (max-width: 768px) {
		.app-shell.has-chrome {
			padding-bottom: calc(60px + env(safe-area-inset-bottom));
		}
		.toast-stack {
			bottom: calc(68px + env(safe-area-inset-bottom));
			left: 0.75rem;
			right: 0.75rem;
			max-width: none;
		}
	}
</style>
