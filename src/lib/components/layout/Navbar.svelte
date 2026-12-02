<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import { logoutSession } from '$lib/api';
	import Logo from '$lib/components/brand/Logo.svelte';
	import OutboxPopover from '$lib/components/layout/OutboxPopover.svelte';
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
				<i class="fa-solid fa-table-cells" aria-hidden="true"></i>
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
				<i class="fa-solid fa-trophy" aria-hidden="true"></i>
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
				<i class="fa-solid fa-layer-group" aria-hidden="true"></i>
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
				<i class="fa-solid fa-chart-pie" aria-hidden="true"></i>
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
				<i class="fa-solid fa-circle-info" aria-hidden="true"></i>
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
							<i class="fa-solid fa-wifi" aria-hidden="true"></i>
							<span>
								{$outboxStore.length > 0 ? `Offline · ${$outboxStore.length}` : 'Offline'}
							</span>
						{:else if $syncingOutboxStore}
							<i class="fa-solid fa-rotate fa-spin" aria-hidden="true"></i>
							<span>Syncing {$outboxStore.length}…</span>
						{:else}
							<i class="fa-solid fa-cloud-arrow-up" aria-hidden="true"></i>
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
					<i class="fa-solid fa-plus" aria-hidden="true"></i>
					<span class="nav-label">Log Match</span>
				</button>

				<div class="user-dropdown">
					<button
						type="button"
						class="user-button"
						on:click={toggleDropdown}
						aria-expanded={dropdownOpen}
						aria-haspopup="menu"
					>
						{#if $isAuthenticatedStore && safeAvatarUrl}
							<img src={safeAvatarUrl} alt={navUsername} class="user-avatar" />
						{:else}
							<div class="user-avatar default-avatar">{initial}</div>
						{/if}
						<span class="user-name">{navUsername}</span>
						<i class="fa-solid fa-chevron-down" aria-hidden="true"></i>
					</button>

					{#if dropdownOpen}
						<div class="dropdown-menu" role="menu" tabindex="-1">
							{#if $isAuthenticatedStore}
								<a href="/account" class="dropdown-item" role="menuitem" on:click={closeMenu}>
									<i class="fa-solid fa-user" aria-hidden="true"></i>
									Account
								</a>
								{#if $userStore?.is_admin}
									<a href="/admin" class="dropdown-item" role="menuitem" on:click={closeMenu}>
										<i class="fa-solid fa-shield" aria-hidden="true"></i>
										Admin
									</a>
								{/if}
								<a
									href="/about"
									class="dropdown-item mobile-only-item"
									role="menuitem"
									on:click={closeMenu}
								>
									<i class="fa-solid fa-circle-info" aria-hidden="true"></i>
									About
								</a>
								<button type="button" class="dropdown-item" role="menuitem" on:click={handleLogout}>
									<i class="fa-solid fa-right-from-bracket" aria-hidden="true"></i>
									Logout
								</button>
							{:else}
								<a href="/login" class="dropdown-item" role="menuitem" on:click={closeMenu}>
									<i class="fa-brands fa-discord" aria-hidden="true"></i>
									Login
								</a>
								<a
									href="/about"
									class="dropdown-item mobile-only-item"
									role="menuitem"
									on:click={closeMenu}
								>
									<i class="fa-solid fa-circle-info" aria-hidden="true"></i>
									About
								</a>
								<button
									type="button"
									class="dropdown-item"
									role="menuitem"
									on:click={handleExitDemo}
								>
									<i class="fa-solid fa-right-from-bracket" aria-hidden="true"></i>
									Exit Demo
								</button>
							{/if}
							<div class="dropdown-divider"></div>
							<div class="theme-toggle-container" role="presentation" on:click|stopPropagation>
								<ThemeToggle />
							</div>
						</div>
					{/if}
				</div>
			{:else}
				<div class="public-theme-toggle">
					<ThemeToggle />
				</div>
				<a
					href="/demo"
					class="login-button demo-nav-btn"
					title="Try Demo"
					aria-label="Try Demo"
					on:click={closeMenu}
				>
					<span class="demo-try-prefix">Try</span>
					<span>Demo</span>
				</a>
				<a href="/login" class="login-button" on:click={closeMenu}>Login</a>
			{/if}
		</div>
	</div>
</nav>

<nav class="mobile-bottom-nav" aria-label="Mobile navigation">
	<a
		href={inDemo ? '/demo' : '/'}
		class="mob-tab"
		class:active={inDemo ? pathname.startsWith('/demo') : pathname === '/'}
		aria-current={(inDemo ? pathname.startsWith('/demo') : pathname === '/') ? 'page' : undefined}
		on:click={closeMenu}
	>
		<i class="fa-solid fa-table-cells" aria-hidden="true"></i>
		<span>{hasSessionOrDemo ? 'Matchups' : 'Home'}</span>
	</a>
	<a
		href="/events"
		class="mob-tab"
		class:active={pathname.startsWith('/events')}
		aria-current={pathname.startsWith('/events') ? 'page' : undefined}
		on:click={closeMenu}
	>
		<i class="fa-solid fa-trophy" aria-hidden="true"></i>
		<span>Events</span>
	</a>
	{#if hasSessionOrDemo}
		<button type="button" class="mob-tab mob-log-tab" on:click={handleLogMatch}>
			<i class="fa-solid fa-plus" aria-hidden="true"></i>
			<span>Log</span>
		</button>
	{/if}
	<a
		href="/decks"
		class="mob-tab"
		class:active={pathname.startsWith('/decks')}
		aria-current={pathname.startsWith('/decks') ? 'page' : undefined}
		on:click={closeMenu}
	>
		<i class="fa-solid fa-layer-group" aria-hidden="true"></i>
		<span>Decks</span>
	</a>
	<a
		href="/meta"
		class="mob-tab"
		class:active={pathname.startsWith('/meta')}
		aria-current={pathname.startsWith('/meta') ? 'page' : undefined}
		on:click={closeMenu}
	>
		<i class="fa-solid fa-chart-pie" aria-hidden="true"></i>
		<span>Meta</span>
	</a>
	{#if !hasSessionOrDemo}
		<a
			href="/about"
			class="mob-tab"
			class:active={pathname.startsWith('/about')}
			aria-current={pathname.startsWith('/about') ? 'page' : undefined}
			on:click={closeMenu}
		>
			<i class="fa-solid fa-circle-info" aria-hidden="true"></i>
			<span>About</span>
		</a>
	{/if}
</nav>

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
		border: none;
		background: transparent;
		color: var(--color-text-secondary);
		font-size: 0.76rem;
		font-weight: 600;
		padding: 0.24rem 0.58rem;
		border-radius: calc(var(--radius-sm) - 2px);
		cursor: pointer;
		transition:
			background-color var(--transition-fast),
			color var(--transition-fast);
	}

	.fmt-btn:hover:not(.active) {
		color: var(--color-text-primary);
	}

	.fmt-btn.active {
		background: var(--color-primary);
		color: var(--color-text-on-primary);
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

	.nav-link i {
		font-size: 0.8rem;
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
		border-color: var(--color-primary-alpha);
		font-weight: 600;
	}

	.nav-link.active i {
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
		border-color: var(--color-primary);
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
		border: 1px solid var(--color-primary);
		background: var(--color-primary);
		color: var(--color-text-on-primary);
		font-size: 0.84rem;
		font-weight: 600;
		cursor: pointer;
		white-space: nowrap;
		transition:
			background-color var(--transition-fast),
			border-color var(--transition-fast);
	}

	.log-btn:hover {
		background: var(--color-primary-dark);
		border-color: var(--color-primary-dark);
	}

	.user-dropdown {
		position: relative;
		display: inline-block;
	}

	.user-button {
		display: flex;
		align-items: center;
		gap: 0.55rem;
		height: 36px;
		padding: 0 0.65rem 0 0.3rem;
		border: 1px solid transparent;
		background: transparent;
		cursor: pointer;
		border-radius: var(--radius-sm);
		transition:
			background-color var(--transition-fast),
			border-color var(--transition-fast);
	}

	.user-button:hover,
	.user-button[aria-expanded='true'] {
		background: var(--color-bg-hover);
		border-color: var(--color-border);
	}

	.user-button i.fa-chevron-down {
		font-size: 0.68em;
		margin-left: 0.15rem;
		transition: transform var(--transition-fast);
		color: var(--color-text-muted);
	}

	.user-button[aria-expanded='true'] i.fa-chevron-down {
		transform: rotate(180deg);
	}

	.user-avatar {
		width: 28px;
		height: 28px;
		border-radius: var(--radius-xs);
		object-fit: cover;
		border: 1px solid var(--color-border);
	}

	.default-avatar {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 28px;
		height: 28px;
		border-radius: var(--radius-xs);
		background: var(--color-primary);
		color: var(--color-text-on-primary);
		font-weight: 600;
		font-size: 0.85rem;
		border: 1px solid var(--color-primary-dark);
	}

	.user-name {
		color: var(--color-text-primary);
		font-size: 0.85rem;
		font-weight: 600;
		max-width: 140px;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.dropdown-menu {
		position: absolute;
		top: calc(100% + 0.45rem);
		right: 0;
		background: var(--color-bg-elevated);
		border: 1px solid var(--color-border);
		border-radius: var(--radius-md);
		box-shadow: var(--shadow-lg);
		min-width: 185px;
		padding: 0.4rem;
		z-index: 1001;
		transform-origin: top right;
		animation: scaleIn 0.14s ease-out forwards;
	}

	@keyframes scaleIn {
		from {
			opacity: 0;
			transform: scale(0.97);
		}
		to {
			opacity: 1;
			transform: scale(1);
		}
	}

	.dropdown-menu::before {
		content: '';
		position: absolute;
		top: -0.5rem;
		left: 0;
		right: 0;
		height: 0.5rem;
	}

	.dropdown-divider {
		height: 1px;
		background-color: var(--color-border);
		margin: 0.4rem 0;
	}

	.theme-toggle-container {
		padding: 0 0.25rem;
		margin-top: 0.2rem;
		display: flex;
		justify-content: center;
	}

	.dropdown-item {
		display: flex;
		align-items: center;
		gap: 0.65rem;
		width: 100%;
		padding: 0.5rem 0.75rem;
		border: none;
		background: none;
		cursor: pointer;
		color: var(--color-text-secondary);
		text-align: left;
		text-decoration: none;
		font-size: 0.85rem;
		white-space: nowrap;
		border-radius: var(--radius-xs);
		transition:
			background-color var(--transition-fast),
			color var(--transition-fast);
		font-weight: 500;
	}

	.dropdown-item i {
		width: 1.15em;
		text-align: center;
		color: var(--color-text-muted);
		transition: color var(--transition-fast);
	}

	.dropdown-item:hover {
		background: var(--color-bg-hover);
		color: var(--color-text-primary);
		text-decoration: none;
	}

	.dropdown-item:hover i {
		color: var(--color-primary);
	}

	.login-button {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.3em;
		height: 34px;
		padding: 0 0.9rem;
		background: var(--color-primary);
		color: var(--color-text-on-primary);
		border: 1px solid var(--color-primary);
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
		background: var(--color-primary-dark);
		border-color: var(--color-primary-dark);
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

	.mobile-only-item {
		display: none;
	}

	.mobile-bottom-nav {
		display: none;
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
		.user-name,
		.nav-label {
			display: none;
		}

		.mobile-only-item {
			display: flex;
		}

		.user-button {
			gap: 0.3rem;
			padding: 0 0.42rem 0 0.25rem;
		}

		.login-button {
			padding: 0 0.72rem;
			font-size: 0.8rem;
		}

		.mobile-bottom-nav {
			position: fixed;
			bottom: 0;
			left: 0;
			right: 0;
			z-index: 1000;
			background: var(--color-bg-elevated);
			border-top: 1px solid var(--color-border);
			display: grid;
			grid-template-columns: repeat(5, minmax(0, 1fr));
			padding: 0.25rem 0.25rem calc(0.25rem + env(safe-area-inset-bottom));
			gap: 0.15rem;
		}

		.mob-tab {
			display: flex;
			flex-direction: column;
			align-items: center;
			justify-content: center;
			gap: 0.2rem;
			min-height: 50px;
			padding: 0.3rem 0.2rem;
			border: 1px solid transparent;
			border-radius: var(--radius-sm);
			background: transparent;
			color: var(--color-text-secondary);
			font-size: 0.69rem;
			font-weight: 500;
			text-decoration: none;
			cursor: pointer;
			line-height: 1.1;
		}

		.mob-tab i {
			font-size: 0.96rem;
		}

		.mob-tab:hover {
			text-decoration: none;
			color: var(--color-text-primary);
		}

		.mob-tab.active {
			color: var(--color-primary);
			background: var(--color-primary-alpha);
			font-weight: 600;
		}

		.mob-log-tab {
			color: var(--color-primary);
			border-color: var(--color-primary-alpha);
			background: var(--color-bg-secondary);
			font-weight: 600;
		}
	}

	@media (max-width: 520px) {
		.public-theme-toggle {
			display: none;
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
