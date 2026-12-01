<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import { getLoginUrl, logoutSession } from '$lib/api';
	import Logo from '$lib/components/brand/Logo.svelte';
	import ThemeToggle from '$lib/components/layout/ThemeToggle.svelte';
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

	let dropdownOpen = false;
	let mobileMenuOpen = false;

	$: pathname = $page.url.pathname;
	$: inDemo = $demoModeStore && !$isAuthenticatedStore;
	$: hasSessionOrDemo = $isAuthenticatedStore || inDemo;
	$: displayName = $isAuthenticatedStore ? $userStore?.display_name || 'Pilot' : 'Demo Pilot';
	$: initial = displayName.charAt(0).toUpperCase();

	function setFormat(next: ActiveFormatId): void {
		formatStore.set(next);
	}

	function toggleDropdown(event: MouseEvent): void {
		event.stopPropagation();
		dropdownOpen = !dropdownOpen;
	}

	function closeMenu(): void {
		dropdownOpen = false;
		mobileMenuOpen = false;
	}

	function handleWindowClick(): void {
		if (dropdownOpen) dropdownOpen = false;
	}

	function handleWindowKeydown(e: KeyboardEvent): void {
		if (e.key === 'Escape') {
			dropdownOpen = false;
			mobileMenuOpen = false;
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
				<Logo size="32px" />
				<span class="brand-name">Lattice</span>
			</a>

			<div class="format-switch" role="group" aria-label="Format selector">
				<button
					type="button"
					class="fmt-btn"
					class:active={$formatStore === 'premodern'}
					on:click={() => setFormat('premodern')}
				>
					Premodern
				</button>
				<button
					type="button"
					class="fmt-btn"
					class:active={$formatStore === 'legacy'}
					on:click={() => setFormat('legacy')}
				>
					Legacy
				</button>
			</div>
		</div>

		<button
			type="button"
			class="mobile-toggle"
			on:click={() => (mobileMenuOpen = !mobileMenuOpen)}
			aria-label="Toggle navigation menu"
			aria-expanded={mobileMenuOpen}
		>
			<i class={mobileMenuOpen ? 'fa-solid fa-xmark' : 'fa-solid fa-bars'} aria-hidden="true"></i>
		</button>

		<div class="nav-right" class:mobile-open={mobileMenuOpen}>
			<div class="nav-links">
				<a
					href={inDemo ? '/demo' : '/'}
					class="nav-link"
					class:active={inDemo ? pathname.startsWith('/demo') : pathname === '/'}
					on:click={closeMenu}
				>
					<i class="fa-solid fa-table-cells" aria-hidden="true"></i>
					<span>Matrix</span>
				</a>
				<a
					href="/decks"
					class="nav-link"
					class:active={pathname.startsWith('/decks')}
					on:click={closeMenu}
				>
					<i class="fa-solid fa-layer-group" aria-hidden="true"></i>
					<span>Decks</span>
				</a>
				<a
					href="/meta"
					class="nav-link"
					class:active={pathname.startsWith('/meta')}
					on:click={closeMenu}
				>
					<i class="fa-solid fa-chart-pie" aria-hidden="true"></i>
					<span>Metagame</span>
				</a>
				<a
					href="/about"
					class="nav-link"
					class:active={pathname.startsWith('/about')}
					on:click={closeMenu}
				>
					<i class="fa-solid fa-circle-info" aria-hidden="true"></i>
					<span>About</span>
				</a>
			</div>

			{#if !$onlineStore || $outboxStore.length > 0}
				<span
					class="outbox-badge mono"
					class:offline={!$onlineStore}
					title={!$onlineStore
						? 'Offline mode — matches queue locally'
						: `${$outboxStore.length} queued matches pending sync`}
				>
					{#if !$onlineStore}
						<i class="fa-solid fa-wifi" aria-hidden="true"></i> Offline
					{:else if $syncingOutboxStore}
						<i class="fa-solid fa-rotate fa-spin" aria-hidden="true"></i> Syncing
					{:else}
						{$outboxStore.length} queued
					{/if}
				</span>
			{/if}

			{#if hasSessionOrDemo}
				<button type="button" class="log-btn" on:click={handleLogMatch}>
					<i class="fa-solid fa-plus" aria-hidden="true"></i>
					<span>Log Match</span>
				</button>

				<div class="user-dropdown">
					<button
						type="button"
						class="user-button"
						on:click={toggleDropdown}
						aria-expanded={dropdownOpen}
						aria-haspopup="menu"
					>
						{#if $isAuthenticatedStore && $userStore?.avatar_url}
							<img src={$userStore.avatar_url} alt={displayName} class="user-avatar" />
						{:else}
							<span class="avatar-placeholder">{initial}</span>
						{/if}
						<span class="user-name">{displayName}</span>
						<i
							class="fa-solid fa-chevron-down chevron"
							class:rotated={dropdownOpen}
							aria-hidden="true"
						></i>
					</button>

					{#if dropdownOpen}
						<div class="dropdown-menu" role="menu">
							{#if $isAuthenticatedStore}
								<a href="/account" class="dropdown-item" role="menuitem" on:click={closeMenu}>
									<i class="fa-solid fa-user-gear" aria-hidden="true"></i>
									<span>Account</span>
								</a>
								{#if $userStore?.is_admin}
									<a href="/admin" class="dropdown-item" role="menuitem" on:click={closeMenu}>
										<i class="fa-solid fa-shield-halved" aria-hidden="true"></i>
										<span>Admin</span>
									</a>
								{/if}
								<button
									type="button"
									class="dropdown-item danger"
									role="menuitem"
									on:click={handleLogout}
								>
									<i class="fa-solid fa-right-from-bracket" aria-hidden="true"></i>
									<span>Logout</span>
								</button>
							{:else}
								<a
									href={getLoginUrl(pathname)}
									class="dropdown-item"
									role="menuitem"
									on:click={closeMenu}
								>
									<i class="fa-brands fa-discord" aria-hidden="true"></i>
									<span>Sign In with Discord</span>
								</a>
								<button
									type="button"
									class="dropdown-item danger"
									role="menuitem"
									on:click={handleExitDemo}
								>
									<i class="fa-solid fa-right-from-bracket" aria-hidden="true"></i>
									<span>Exit Demo</span>
								</button>
							{/if}
							<div class="dropdown-divider"></div>
							<div class="dropdown-theme" role="presentation" on:click|stopPropagation>
								<span class="theme-heading">Theme</span>
								<ThemeToggle />
							</div>
						</div>
					{/if}
				</div>
			{:else}
				<div class="logged-out-controls">
					<ThemeToggle />
					<a
						href="/demo"
						class="demo-link"
						class:active={pathname.startsWith('/demo')}
						on:click={closeMenu}
					>
						Try Demo
					</a>
					<a href={getLoginUrl(pathname)} class="login-link" on:click={closeMenu}> Login </a>
				</div>
			{/if}
		</div>
	</div>
</nav>

<style>
	.navbar {
		position: sticky;
		top: 0;
		z-index: 90;
		background: var(--color-bg-elevated);
		border-bottom: 1px solid var(--color-border);
	}

	.nav-content {
		max-width: 1540px;
		margin: 0 auto;
		min-height: var(--nav-height);
		padding: 0 1.25rem;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
	}

	.nav-left {
		display: flex;
		align-items: center;
		gap: 0.9rem;
		flex-shrink: 0;
	}

	.nav-brand {
		display: flex;
		align-items: center;
		gap: 0.65rem;
		text-decoration: none;
		color: var(--color-text-primary);
		font-weight: 700;
		font-size: 1.15rem;
		letter-spacing: -0.02em;
	}

	.nav-brand:hover {
		color: var(--color-primary);
		text-decoration: none;
	}

	.format-switch {
		display: inline-flex;
		padding: 0.16rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--color-border);
		background: var(--color-bg-secondary);
		gap: 0.125rem;
	}

	.fmt-btn {
		border: none;
		background: transparent;
		color: var(--color-text-secondary);
		font-size: 0.78rem;
		font-weight: 600;
		padding: 0.28rem 0.65rem;
		border-radius: calc(var(--radius-sm) - 2px);
		cursor: pointer;
		transition:
			background-color var(--transition-fast),
			color var(--transition-fast);
	}

	.fmt-btn:hover {
		color: var(--color-text-primary);
	}

	.fmt-btn.active {
		background: var(--color-primary);
		color: var(--color-text-on-primary);
	}

	.mobile-toggle {
		display: none;
		background: transparent;
		border: 1px solid var(--color-border);
		border-radius: var(--radius-sm);
		color: var(--color-text-secondary);
		width: 34px;
		height: 34px;
		align-items: center;
		justify-content: center;
		cursor: pointer;
	}

	.nav-right {
		display: flex;
		align-items: center;
		gap: 0.65rem;
	}

	.nav-links {
		display: flex;
		align-items: center;
		gap: 0.25rem;
	}

	.nav-link {
		display: inline-flex;
		align-items: center;
		gap: 0.42rem;
		padding: 0.42rem 0.72rem;
		border-radius: var(--radius-sm);
		color: var(--color-text-secondary);
		font-size: 0.88rem;
		font-weight: 500;
		text-decoration: none;
		transition:
			background-color var(--transition-fast),
			color var(--transition-fast);
	}

	.nav-link:hover {
		background: var(--color-bg-hover);
		color: var(--color-text-primary);
		text-decoration: none;
	}

	.nav-link.active {
		color: var(--color-primary);
		background: var(--color-primary-alpha);
		font-weight: 600;
	}

	.outbox-badge {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		padding: 0.24rem 0.55rem;
		border-radius: var(--radius-full);
		border: 1px solid var(--color-etherium-border);
		background: var(--color-etherium-bg);
		color: var(--color-etherium);
		font-size: 0.73rem;
		font-weight: 600;
	}

	.outbox-badge.offline {
		border-color: var(--color-warning);
		background: var(--color-warning-bg);
		color: var(--color-warning);
	}

	.log-btn {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		padding: 0.42rem 0.85rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--color-primary);
		background: var(--color-primary);
		color: var(--color-text-on-primary);
		font-size: 0.85rem;
		font-weight: 600;
		cursor: pointer;
		transition: background-color var(--transition-fast);
	}

	.log-btn:hover {
		background: var(--color-primary-dark);
	}

	.user-dropdown {
		position: relative;
	}

	.user-button {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.32rem 0.68rem;
		background: transparent;
		border: 1px solid var(--color-border);
		border-radius: var(--radius-sm);
		color: var(--color-text-primary);
		cursor: pointer;
		transition:
			background-color var(--transition-fast),
			border-color var(--transition-fast);
	}

	.user-button:hover {
		background: var(--color-bg-hover);
		border-color: var(--color-border-hover);
	}

	.user-avatar {
		width: 28px;
		height: 28px;
		border-radius: 50%;
		object-fit: cover;
		border: 1px solid var(--color-border);
	}

	.avatar-placeholder {
		width: 28px;
		height: 28px;
		border-radius: 50%;
		background: var(--color-primary);
		color: var(--color-text-on-primary);
		display: flex;
		align-items: center;
		justify-content: center;
		font-weight: 600;
		font-size: 0.82rem;
	}

	.user-name {
		font-weight: 500;
		font-size: 0.88rem;
		max-width: 140px;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.chevron {
		font-size: 0.72rem;
		color: var(--color-text-muted);
		transition: transform var(--transition-fast);
	}

	.chevron.rotated {
		transform: rotate(180deg);
	}

	.dropdown-menu {
		position: absolute;
		right: 0;
		top: calc(100% + 0.45rem);
		background: var(--color-bg-elevated);
		border: 1px solid var(--color-border);
		border-radius: var(--radius-md);
		box-shadow: var(--shadow-lg);
		min-width: 196px;
		padding: 0.4rem;
		z-index: 120;
	}

	.dropdown-item {
		width: 100%;
		padding: 0.55rem 0.72rem;
		border: none;
		background: transparent;
		color: var(--color-text-primary);
		font-size: 0.86rem;
		font-weight: 500;
		text-align: left;
		cursor: pointer;
		border-radius: var(--radius-xs);
		display: flex;
		align-items: center;
		gap: 0.55rem;
		text-decoration: none;
		transition:
			background-color var(--transition-fast),
			color var(--transition-fast);
	}

	.dropdown-item:hover {
		background: var(--color-bg-hover);
		text-decoration: none;
	}

	.dropdown-item.danger {
		color: var(--color-error);
	}

	.dropdown-item.danger:hover {
		background: var(--color-error-bg);
	}

	.dropdown-divider {
		height: 1px;
		background: var(--color-border);
		margin: 0.35rem 0;
	}

	.dropdown-theme {
		padding: 0.45rem 0.6rem 0.35rem;
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
	}

	.theme-heading {
		font-size: 0.72rem;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		color: var(--color-text-muted);
	}

	.logged-out-controls {
		display: flex;
		align-items: center;
		gap: 0.55rem;
	}

	.demo-link {
		padding: 0.4rem 0.75rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--color-etherium-border);
		background: var(--color-etherium-bg);
		color: var(--color-etherium);
		font-size: 0.84rem;
		font-weight: 600;
		text-decoration: none;
	}

	.demo-link:hover,
	.demo-link.active {
		filter: brightness(1.08);
		text-decoration: none;
	}

	.login-link {
		padding: 0.42rem 0.95rem;
		background: var(--color-primary);
		color: var(--color-text-on-primary);
		border-radius: var(--radius-sm);
		font-weight: 600;
		font-size: 0.86rem;
		text-decoration: none;
		transition: background-color var(--transition-fast);
	}

	.login-link:hover {
		background: var(--color-primary-dark);
		text-decoration: none;
	}

	@media (max-width: 860px) {
		.nav-content {
			padding: 0.5rem 0.9rem;
			flex-wrap: wrap;
		}
		.mobile-toggle {
			display: inline-flex;
		}
		.nav-right {
			display: none;
			width: 100%;
			padding: 0.65rem 0 0.35rem;
			border-top: 1px solid var(--color-border);
			flex-direction: column;
			align-items: stretch;
			gap: 0.55rem;
		}
		.nav-right.mobile-open {
			display: flex;
		}
		.nav-links {
			flex-direction: column;
			align-items: stretch;
		}
		.user-name {
			max-width: none;
		}
		.logged-out-controls {
			justify-content: space-between;
		}
	}
</style>
