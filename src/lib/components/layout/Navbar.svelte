<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import { getLoginUrl, logoutSession } from '$lib/api';
	import Logo from '$lib/components/brand/Logo.svelte';
	import OutboxPopover from '$lib/components/layout/OutboxPopover.svelte';
	import ThemeToggle from '$lib/components/layout/ThemeToggle.svelte';
	import {
		formatStore,
		onlineStore,
		openQuickLogModal,
		outboxStore,
		syncingOutboxStore
	} from '$lib/stores/app';
	import { isAuthenticatedStore, userStore } from '$lib/stores/auth';
	import type { ActiveFormatId } from '$lib/types/lattice';

	let outboxOpen = false;
	let menuOpen = false;

	$: pathname = $page.url.pathname;
	$: isDemo = pathname.startsWith('/demo');

	function setFormat(fmt: ActiveFormatId) {
		formatStore.set(fmt);
	}

	function handleQuickLog() {
		if (typeof window !== 'undefined' && window.innerWidth <= 768) {
			goto('/log');
			return;
		}
		openQuickLogModal({ isDemo });
	}

	async function handleLogout() {
		menuOpen = false;
		await logoutSession();
		goto('/login');
	}
</script>

<nav class="navbar" aria-label="Primary navigation">
	<div class="nav-inner">
		<div class="nav-left">
			<a href="/" class="brand-link" aria-label="Lattice home">
				<span class="brand-icon">
					<Logo size="1.75rem" />
				</span>
				<span class="brand-name">Lattice</span>
			</a>

			<div class="format-switch" role="group" aria-label="Format selector">
				<button
					type="button"
					class="fmt-btn mono"
					class:active={$formatStore === 'premodern'}
					on:click={() => setFormat('premodern')}
				>
					PREM
				</button>
				<button
					type="button"
					class="fmt-btn mono"
					class:active={$formatStore === 'legacy'}
					on:click={() => setFormat('legacy')}
				>
					LE
				</button>
			</div>
		</div>

		<div class="nav-center">
			<a
				href={isDemo ? '/demo' : '/'}
				class="nav-link"
				class:active={pathname === '/' || pathname === '/demo'}
				aria-current={pathname === '/' || pathname === '/demo' ? 'page' : undefined}
			>
				<i class="fa-solid fa-table-cells" aria-hidden="true"></i>
				<span class="nav-label">Matrix</span>
			</a>
			<a
				href="/decks"
				class="nav-link"
				class:active={pathname.startsWith('/decks')}
				aria-current={pathname.startsWith('/decks') ? 'page' : undefined}
			>
				<i class="fa-solid fa-layer-group" aria-hidden="true"></i>
				<span class="nav-label">Decks</span>
			</a>
			<a
				href="/meta"
				class="nav-link"
				class:active={pathname.startsWith('/meta')}
				aria-current={pathname.startsWith('/meta') ? 'page' : undefined}
			>
				<i class="fa-solid fa-chart-bar" aria-hidden="true"></i>
				<span class="nav-label">Metagame</span>
			</a>
		</div>

		<div class="nav-right">
			{#if !$onlineStore || $outboxStore.length > 0 || $syncingOutboxStore}
				<div class="outbox-wrap">
					<button
						type="button"
						class="status-badge mono"
						class:warning={!$onlineStore || $outboxStore.length > 0}
						class:syncing={$syncingOutboxStore}
						on:click={() => (outboxOpen = !outboxOpen)}
					>
						<i
							class={$syncingOutboxStore ? 'fa-solid fa-cloud-arrow-up' : 'fa-solid fa-wifi'}
							aria-hidden="true"
						></i>
						{#if $syncingOutboxStore}
							<span>Syncing {$outboxStore.length}…</span>
						{:else if !$onlineStore && $outboxStore.length > 0}
							<span>Offline · {$outboxStore.length} Queued</span>
						{:else if !$onlineStore}
							<span>Offline</span>
						{:else}
							<span>{$outboxStore.length} Queued</span>
						{/if}
					</button>
					{#if outboxOpen}
						<OutboxPopover onClose={() => (outboxOpen = false)} />
					{/if}
				</div>
			{/if}

			{#if $isAuthenticatedStore || isDemo}
				<button type="button" class="cta-btn" on:click={handleQuickLog} title="Log Match">
					<i class="fa-solid fa-plus" aria-hidden="true"></i>
					<span class="cta-label">Log Match</span>
				</button>
			{/if}

			<ThemeToggle />

			{#if $isAuthenticatedStore && $userStore}
				<div class="user-wrap">
					<button
						type="button"
						class="user-btn"
						on:click={() => (menuOpen = !menuOpen)}
						aria-expanded={menuOpen}
						aria-label="Account menu"
					>
						{#if $userStore.avatar_url}
							<img src={$userStore.avatar_url} alt="" class="avatar" />
						{:else}
							<i class="fa-solid fa-user" aria-hidden="true"></i>
						{/if}
					</button>

					{#if menuOpen}
						<div class="user-menu surface-card" role="menu">
							<div class="menu-head">
								<span class="menu-name">{$userStore.display_name}</span>
								<span class="menu-role mono">{$userStore.role}</span>
							</div>
							<a href="/account" class="menu-item" on:click={() => (menuOpen = false)}>
								<i class="fa-solid fa-key" aria-hidden="true"></i>
								<span>Account & MCP</span>
							</a>
							<a href="/log" class="menu-item" on:click={() => (menuOpen = false)}>
								<i class="fa-solid fa-plus" aria-hidden="true"></i>
								<span>Tournament Logger</span>
							</a>
							{#if $userStore.is_admin}
								<a href="/admin" class="menu-item" on:click={() => (menuOpen = false)}>
									<i class="fa-solid fa-shield-halved" aria-hidden="true"></i>
									<span>Admin</span>
								</a>
							{/if}
							<button type="button" class="menu-item danger" on:click={handleLogout}>
								<i class="fa-solid fa-right-from-bracket" aria-hidden="true"></i>
								<span>Sign out</span>
							</button>
						</div>
					{/if}
				</div>
			{:else}
				<a href={getLoginUrl(pathname)} class="signin-link">
					<i class="fa-brands fa-discord" aria-hidden="true"></i>
					<span class="nav-label">Sign in</span>
				</a>
			{/if}
		</div>
	</div>
</nav>

<style>
	.navbar {
		position: sticky;
		top: 0;
		z-index: 1000;
		height: var(--nav-height);
		background: var(--color-bg-elevated);
		border-top: 2px solid var(--color-primary);
		border-bottom: 1px solid var(--color-border);
	}
	.nav-inner {
		max-width: 1540px;
		height: 100%;
		margin: 0 auto;
		padding: 0 1rem;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
	}
	.nav-left,
	.nav-center,
	.nav-right {
		display: flex;
		align-items: center;
		gap: 0.6rem;
	}
	.brand-link {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		color: var(--color-text-primary);
		text-decoration: none;
	}
	.brand-icon {
		color: var(--color-primary);
		display: inline-flex;
	}
	.brand-name {
		font-size: 1.05rem;
		font-weight: 700;
		letter-spacing: -0.02em;
	}
	.format-switch {
		display: inline-flex;
		border: 1px solid var(--color-border);
		border-radius: var(--radius-sm);
		background: var(--color-bg-secondary);
		padding: 2px;
		height: 32px;
	}
	.fmt-btn {
		border: none;
		background: transparent;
		color: var(--color-text-secondary);
		font-size: 0.74rem;
		font-weight: 600;
		padding: 0 0.5rem;
		border-radius: var(--radius-xs);
		cursor: pointer;
	}
	.fmt-btn.active {
		background: var(--color-bg-elevated);
		color: var(--color-primary);
		box-shadow: var(--shadow-sm);
	}
	.nav-link {
		height: 34px;
		padding: 0 0.7rem;
		border-radius: var(--radius-sm);
		color: var(--color-text-secondary);
		font-size: 0.875rem;
		font-weight: 500;
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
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
		background: var(--color-primary-alpha);
		color: var(--color-primary);
		font-weight: 600;
	}
	.outbox-wrap,
	.user-wrap {
		position: relative;
	}
	.status-badge {
		height: 30px;
		padding: 0 0.6rem;
		border-radius: var(--radius-xs);
		font-size: 0.75rem;
		font-weight: 600;
		border: 1px solid var(--color-border);
		background: var(--color-bg-secondary);
		color: var(--color-text-secondary);
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		cursor: pointer;
	}
	.status-badge.warning {
		background: var(--color-warning-bg);
		border-color: var(--color-warning-border);
		color: var(--color-warning);
	}
	.status-badge.syncing {
		background: var(--color-primary-alpha);
		border-color: var(--color-primary);
		color: var(--color-primary);
	}
	.cta-btn {
		height: 34px;
		padding: 0 0.8rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--color-primary);
		background: var(--color-primary);
		color: var(--color-text-on-primary);
		font-size: 0.85rem;
		font-weight: 600;
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		cursor: pointer;
	}
	.cta-btn:hover {
		background: var(--color-primary-dark);
		border-color: var(--color-primary-dark);
	}
	.user-btn {
		height: 34px;
		width: 34px;
		border-radius: var(--radius-sm);
		border: 1px solid var(--color-border);
		background: var(--color-bg-secondary);
		padding: 0;
		overflow: hidden;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		cursor: pointer;
	}
	.avatar {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.user-menu {
		position: absolute;
		top: calc(100% + 8px);
		right: 0;
		width: 210px;
		padding: 0.4rem;
		z-index: 1050;
		box-shadow: var(--shadow-lg);
		display: flex;
		flex-direction: column;
		gap: 0.15rem;
	}
	.menu-head {
		padding: 0.45rem 0.55rem;
		border-bottom: 1px solid var(--color-border-light);
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-bottom: 0.2rem;
	}
	.menu-name {
		font-size: 0.84rem;
		font-weight: 600;
	}
	.menu-role {
		font-size: 0.68rem;
		color: var(--color-text-muted);
		text-transform: uppercase;
	}
	.menu-item {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.45rem 0.55rem;
		border-radius: var(--radius-xs);
		font-size: 0.83rem;
		color: var(--color-text-primary);
		background: transparent;
		border: none;
		text-align: left;
		cursor: pointer;
		text-decoration: none;
	}
	.menu-item:hover {
		background: var(--color-bg-hover);
		text-decoration: none;
	}
	.menu-item.danger {
		color: var(--color-error);
	}
	.signin-link {
		height: 34px;
		padding: 0 0.75rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--color-border);
		background: var(--color-bg-secondary);
		color: var(--color-text-primary);
		font-size: 0.84rem;
		font-weight: 600;
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		text-decoration: none;
	}
	.signin-link:hover {
		background: var(--color-bg-hover);
		text-decoration: none;
	}

	@media (max-width: 768px) {
		.brand-name,
		.nav-label,
		.cta-label {
			display: none;
		}
		.nav-link,
		.cta-btn {
			width: 34px;
			padding: 0;
			justify-content: center;
		}
	}
</style>
