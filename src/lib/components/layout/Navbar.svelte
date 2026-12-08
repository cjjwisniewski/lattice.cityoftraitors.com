<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import { logoutSession } from '$lib/api';
	import Icon from '$lib/components/brand/Icon.svelte';
	import Logo from '$lib/components/brand/Logo.svelte';
	import MobileBottomNav from '$lib/components/layout/MobileBottomNav.svelte';
	import OutboxPopover from '$lib/components/layout/OutboxPopover.svelte';
	import ThemeToggle from '$lib/components/layout/ThemeToggle.svelte';
	import UserAccountMenu from '$lib/components/layout/UserAccountMenu.svelte';
	import {
		demoModeStore,
		exitDemoMode,
		formatStore,
		onlineStore,
		openQuickLogModal,
		outboxStore,
		syncingOutboxStore
	} from '$lib/stores/app';
	import { isAuthenticatedStore, userStore } from '$lib/stores/auth';
	import type { ActiveFormatId } from '$lib/types/lattice';
	import { sanitizeAvatarUrl } from '$lib/utils/metrics';

	let dropdownOpen = false;
	let outboxOpen = false;

	$: pathname = $page.url.pathname;
	$: inDemo = $demoModeStore && !$isAuthenticatedStore;
	$: hasSessionOrDemo = $isAuthenticatedStore || inDemo;
	$: navUsername = $isAuthenticatedStore
		? $userStore?.username || $userStore?.display_name || 'Pilot'
		: 'Demo Pilot';
	$: initial = navUsername.charAt(0).toUpperCase();
	$: safeAvatarUrl = sanitizeAvatarUrl($userStore?.avatar_url);

	function setFormat(next: ActiveFormatId): void {
		formatStore.set(next);
	}

	function toggleDropdown(event: MouseEvent): void {
		event.stopPropagation();
		outboxOpen = false;
		dropdownOpen = !dropdownOpen;
	}

	function toggleOutbox(event: MouseEvent): void {
		event.stopPropagation();
		dropdownOpen = false;
		outboxOpen = !outboxOpen;
	}

	function closeMenu(): void {
		dropdownOpen = false;
		outboxOpen = false;
	}

	function handleWindowClick(e: MouseEvent): void {
		const target = e.target as HTMLElement | null;
		if (dropdownOpen && !target?.closest('.user-dropdown')) {
			dropdownOpen = false;
		}
		if (outboxOpen && !target?.closest('.outbox-wrap')) {
			outboxOpen = false;
		}
	}

	function handleWindowKeydown(e: KeyboardEvent): void {
		if (e.key === 'Escape') {
			dropdownOpen = false;
			outboxOpen = false;
		}
	}

	function handleLogMatch(): void {
		closeMenu();
		openQuickLogModal({ isDemo: inDemo });
	}

	async function handleLogout(): Promise<void> {
		closeMenu();
		await logoutSession();
		goto('/');
	}

	function handleExitDemo(): void {
		closeMenu();
		exitDemoMode();
		if (pathname.startsWith('/demo')) {
			goto('/');
		}
	}
</script>

<svelte:window on:click={handleWindowClick} on:keydown={handleWindowKeydown} />

<nav class="navbar">
	<div class="nav-content">
		<div class="nav-left">
			<a href={inDemo ? '/demo' : '/'} class="nav-brand" on:click={closeMenu}>
				<Logo size="1.75rem" />
				<span class="brand-name">Lattice</span>
			</a>

			<div class="format-switch" role="group" aria-label="Format selector">
				<button
					type="button"
					class="fmt-btn"
					class:active={$formatStore === 'premodern'}
					aria-pressed={$formatStore === 'premodern'}
					on:click={() => setFormat('premodern')}
				>
					<span class="fmt-full">Premodern</span>
					<span class="fmt-short">PM</span>
				</button>
				<button
					type="button"
					class="fmt-btn"
					class:active={$formatStore === 'legacy'}
					aria-pressed={$formatStore === 'legacy'}
					on:click={() => setFormat('legacy')}
				>
					<span class="fmt-full">Legacy</span>
					<span class="fmt-short">LEG</span>
				</button>
			</div>
		</div>

		<div class="nav-right">
			<a
				href={inDemo ? '/demo' : '/'}
				class="nav-link"
				class:active={inDemo ? pathname.startsWith('/demo') : pathname === '/'}
				aria-current={(inDemo ? pathname.startsWith('/demo') : pathname === '/')
					? 'page'
					: undefined}
				title="Matchup Lattice"
				aria-label="Matchup Lattice"
				on:click={closeMenu}
			>
				<Icon name="table-cells" className="nav-icon" />
				<span class="nav-label">Matchups</span>
			</a>
			<a
				href="/events"
				class="nav-link"
				class:active={pathname.startsWith('/events')}
				aria-current={pathname.startsWith('/events') ? 'page' : undefined}
				title="Events & Tournaments"
				aria-label="Events & Tournaments"
				on:click={closeMenu}
			>
				<Icon name="trophy" className="nav-icon" />
				<span class="nav-label">Events</span>
			</a>
			<a
				href="/decks"
				class="nav-link"
				class:active={pathname.startsWith('/decks')}
				aria-current={pathname.startsWith('/decks') ? 'page' : undefined}
				title="Decks"
				aria-label="Decks"
				on:click={closeMenu}
			>
				<Icon name="layer-group" className="nav-icon" />
				<span class="nav-label">Decks</span>
			</a>
			<a
				href="/meta"
				class="nav-link"
				class:active={pathname.startsWith('/meta')}
				aria-current={pathname.startsWith('/meta') ? 'page' : undefined}
				title="Metagame"
				aria-label="Metagame"
				on:click={closeMenu}
			>
				<Icon name="chart-bar" className="nav-icon" />
				<span class="nav-label">Metagame</span>
			</a>
			<a
				href="/about"
				class="nav-link"
				class:active={pathname.startsWith('/about')}
				aria-current={pathname.startsWith('/about') ? 'page' : undefined}
				title="About"
				aria-label="About"
				on:click={closeMenu}
			>
				<Icon name="circle-info" className="nav-icon" />
				<span class="nav-label">About</span>
			</a>

			{#if !$onlineStore || $outboxStore.length > 0}
				<div class="outbox-wrap">
					<button
						type="button"
						class="outbox-badge mono"
						class:offline={!$onlineStore || ($outboxStore.length > 0 && !$syncingOutboxStore)}
						class:syncing={$onlineStore && $syncingOutboxStore}
						on:click={toggleOutbox}
						aria-expanded={outboxOpen}
						aria-haspopup="dialog"
						title={!$onlineStore
							? 'Offline mode: matches queue locally'
							: `${$outboxStore.length} queued matches pending sync`}
					>
						{#if !$onlineStore}
							<Icon name="wifi" />
							<span>
								{$outboxStore.length > 0 ? `Offline · ${$outboxStore.length}` : 'Offline'}
							</span>
						{:else if $syncingOutboxStore}
							<Icon name="rotate" spin={true} />
							<span>Syncing {$outboxStore.length}…</span>
						{:else}
							<Icon name="cloud-arrow-up" />
							<span>{$outboxStore.length} Queued</span>
						{/if}
					</button>
					{#if outboxOpen}
						<OutboxPopover onClose={() => (outboxOpen = false)} />
					{/if}
				</div>
			{/if}

			{#if hasSessionOrDemo}
				<button
					type="button"
					class="log-btn"
					on:click={handleLogMatch}
					title="Log Match"
					aria-label="Log Match"
				>
					<Icon name="plus" />
					<span class="nav-label">Log Match</span>
				</button>

				<UserAccountMenu
					isAuthenticated={$isAuthenticatedStore}
					isAdmin={Boolean($userStore?.is_admin)}
					{safeAvatarUrl}
					{navUsername}
					{initial}
					{dropdownOpen}
					onToggle={toggleDropdown}
					onClose={closeMenu}
					onLogout={handleLogout}
					onExitDemo={handleExitDemo}
				/>
			{:else}
				<div class="public-theme-toggle">
					<ThemeToggle compactMobile={true} />
				</div>
				<a
					href="/demo"
					class="login-button demo-nav-btn"
					title="Open Demo"
					aria-label="Open Demo"
					on:click={closeMenu}
				>
					<span class="demo-try-prefix">Open</span>
					<span>Demo</span>
				</a>
				<a href="/login" class="login-button" on:click={closeMenu}>Login</a>
			{/if}
		</div>
	</div>
</nav>

<MobileBottomNav
	{pathname}
	{inDemo}
	{hasSessionOrDemo}
	onCloseMenu={closeMenu}
	onLogMatch={handleLogMatch}
/>

<style>
	.navbar {
		position: sticky;
		top: 0;
		left: 0;
		right: 0;
		height: var(--nav-height);
		padding: 0 1rem;
		background: var(--color-bg-elevated);
		z-index: 1000;
		border-top: 2px solid var(--color-primary);
		border-bottom: 1px solid var(--color-border);
		display: flex;
		align-items: center;
		transition:
			background-color var(--transition-normal),
			border-color var(--transition-normal);
	}

	.nav-content {
		width: 100%;
		max-width: 1540px;
		margin: 0 auto;
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 0.75rem;
	}

	.nav-left {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		flex-shrink: 0;
	}

	.nav-brand {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		text-decoration: none;
		color: var(--color-primary);
	}

	.nav-brand:hover {
		text-decoration: none;
	}

	.brand-name {
		font-size: 1.15rem;
		font-weight: 700;
		color: var(--color-text-primary);
		letter-spacing: -0.025em;
	}

	.format-switch {
		display: inline-flex;
		padding: 0.14rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--color-border);
		background: var(--color-bg-secondary);
		gap: 0.125rem;
	}

	.fmt-btn {
		border: 1px solid transparent;
		background: transparent;
		color: var(--color-text-secondary);
		font-size: 0.76rem;
		font-weight: 600;
		padding: 0.24rem 0.58rem;
		border-radius: calc(var(--radius-sm) - 2px);
		cursor: pointer;
		transition:
			background-color var(--transition-fast),
			border-color var(--transition-fast),
			color var(--transition-fast);
	}

	.fmt-btn:hover:not(.active) {
		color: var(--color-text-primary);
	}

	.fmt-btn.active {
		background: var(--color-primary-alpha);
		border-color: var(--color-primary-border);
		color: var(--color-primary);
	}

	.fmt-short {
		display: none;
	}

	.nav-right {
		display: flex;
		gap: 0.45rem;
		align-items: center;
	}

	.nav-link {
		color: var(--color-text-secondary);
		text-decoration: none;
		height: 34px;
		padding: 0 0.72rem;
		border-radius: var(--radius-sm);
		border: 1px solid transparent;
		transition:
			background-color var(--transition-fast),
			border-color var(--transition-fast),
			color var(--transition-fast);
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.4rem;
		font-size: 0.84rem;
		font-weight: 500;
		white-space: nowrap;
	}

	.nav-link :global(.nav-icon) {
		font-size: 0.9rem;
		opacity: 0.82;
	}

	.nav-link:hover {
		color: var(--color-text-primary);
		background: var(--color-bg-hover);
		text-decoration: none;
	}

	.nav-link.active {
		color: var(--color-primary);
		background: var(--color-primary-alpha);
		border-color: var(--color-primary-border);
		font-weight: 600;
	}

	.nav-link.active :global(.nav-icon) {
		opacity: 1;
	}

	.outbox-wrap {
		position: relative;
		display: inline-flex;
	}

	.outbox-badge {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		height: 30px;
		padding: 0 0.55rem;
		border-radius: var(--radius-xs);
		border: 1px solid var(--color-border);
		background: var(--color-bg-secondary);
		color: var(--color-text-secondary);
		font-size: 0.72rem;
		font-weight: 600;
		white-space: nowrap;
		cursor: pointer;
	}

	.outbox-badge.offline {
		border-color: var(--color-warning-border);
		background: var(--color-warning-bg);
		color: var(--color-warning);
	}

	.outbox-badge.syncing {
		border-color: var(--color-primary-border);
		background: var(--color-primary-alpha);
		color: var(--color-primary);
	}

	.log-btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.38rem;
		height: 34px;
		padding: 0 0.85rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--color-primary-border);
		background: var(--color-primary-alpha);
		color: var(--color-primary);
		font-size: 0.84rem;
		font-weight: 600;
		cursor: pointer;
		white-space: nowrap;
		transition:
			background-color var(--transition-fast),
			border-color var(--transition-fast),
			color var(--transition-fast);
	}

	.log-btn:hover {
		background: var(--color-primary);
		border-color: var(--color-primary);
		color: var(--color-text-on-primary);
	}

	.login-button {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.3em;
		height: 34px;
		padding: 0 0.9rem;
		background: var(--color-primary-alpha);
		color: var(--color-primary);
		border: 1px solid var(--color-primary-border);
		border-radius: var(--radius-sm);
		text-decoration: none;
		font-size: 0.84rem;
		font-weight: 600;
		line-height: 1;
		white-space: nowrap;
		flex-shrink: 0;
		transition:
			background-color var(--transition-fast),
			border-color var(--transition-fast),
			color var(--transition-fast);
	}

	.login-button:hover {
		background: var(--color-primary);
		border-color: var(--color-primary);
		color: var(--color-text-on-primary);
		text-decoration: none;
	}

	.demo-nav-btn {
		background: var(--color-etherium-bg);
		color: var(--color-etherium);
		border-color: var(--color-etherium-border);
	}

	.demo-nav-btn:hover {
		background: var(--color-etherium);
		border-color: var(--color-etherium);
		color: var(--color-text-on-etherium);
	}

	@media (max-width: 960px) {
		.fmt-full {
			display: none;
		}
		.fmt-short {
			display: inline;
		}
	}

	@media (max-width: 768px) {
		.navbar {
			padding: 0 0.75rem;
		}

		.nav-content {
			gap: 0.5rem;
		}

		.nav-left {
			gap: 0.55rem;
		}

		.nav-brand {
			gap: 0.38rem;
		}

		.nav-right {
			gap: 0.35rem;
			min-width: 0;
		}

		.nav-link,
		.log-btn,
		.nav-label {
			display: none;
		}

		.login-button {
			padding: 0 0.72rem;
			font-size: 0.8rem;
		}
	}

	@media (max-width: 480px) {
		.navbar {
			padding: 0 0.625rem;
		}

		.nav-content {
			gap: 0.35rem;
		}

		.brand-name {
			font-size: 1rem;
		}

		.fmt-btn {
			padding: 0.22rem 0.48rem;
			font-size: 0.72rem;
		}

		.nav-right {
			gap: 0.25rem;
		}

		.demo-try-prefix {
			display: none;
		}

		.login-button {
			height: 32px;
			padding: 0 0.62rem;
			font-size: 0.78rem;
		}
	}
</style>
