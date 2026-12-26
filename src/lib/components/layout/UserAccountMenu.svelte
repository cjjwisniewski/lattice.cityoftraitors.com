<script lang="ts">
	import { page } from '$app/stores';
	import Icon from '$lib/components/brand/Icon.svelte';
	import ThemeToggle from './ThemeToggle.svelte';

	export let isAuthenticated: boolean;
	export let isAdmin: boolean;
	export let safeAvatarUrl: string | null;
	export let navUsername: string;
	export let initial: string;
	export let dropdownOpen: boolean;
	export let onToggle: (event: MouseEvent) => void;
	export let onClose: () => void;
	export let onLogout: () => void;
	export let onExitDemo: () => void;
</script>

<div class="user-dropdown">
	<button
		type="button"
		class="user-button"
		on:click={onToggle}
		aria-expanded={dropdownOpen}
		aria-haspopup="menu"
	>
		{#if isAuthenticated && safeAvatarUrl}
			<img src={safeAvatarUrl} alt={navUsername} class="user-avatar" />
		{:else}
			<div class="user-avatar default-avatar">{initial}</div>
		{/if}
		<span class="user-name">{navUsername}</span>
		<Icon name="chevron-down" className="chev-icon" />
	</button>

	{#if dropdownOpen}
		<div class="dropdown-menu" role="menu" tabindex="-1">
			{#if isAuthenticated}
				<a
					href="/account"
					class="dropdown-item"
					class:active={$page.url.pathname === '/account'}
					role="menuitem"
					on:click={onClose}
				>
					<Icon name="user" className="menu-icon" />
					Account
				</a>
				{#if isAdmin}
					<a
						href="/admin"
						class="dropdown-item"
						class:active={$page.url.pathname === '/admin'}
						role="menuitem"
						on:click={onClose}
					>
						<Icon name="shield" className="menu-icon" />
						Admin
					</a>
				{/if}
				<a
					href="/about"
					class="dropdown-item mobile-only-item"
					class:active={$page.url.pathname === '/about'}
					role="menuitem"
					on:click={onClose}
				>
					<Icon name="circle-info" className="menu-icon" />
					About
				</a>
				<button type="button" class="dropdown-item" role="menuitem" on:click={onLogout}>
					<Icon name="right-from-bracket" className="menu-icon" />
					Sign out
				</button>
			{:else}
				<a href="/login" class="dropdown-item" role="menuitem" on:click={onClose}>
					<Icon name="discord" className="menu-icon" />
					Sign in
				</a>
				<a
					href="/about"
					class="dropdown-item mobile-only-item"
					class:active={$page.url.pathname === '/about'}
					role="menuitem"
					on:click={onClose}
				>
					<Icon name="circle-info" className="menu-icon" />
					About
				</a>
				<button type="button" class="dropdown-item" role="menuitem" on:click={onExitDemo}>
					<Icon name="right-from-bracket" className="menu-icon" />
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

<style>
	.user-dropdown {
		position: relative;
		display: inline-block;
	}

	.user-button {
		display: flex;
		align-items: center;
		gap: 0.55rem;
		height: var(--control-height, 34px);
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

	.user-button :global(.chev-icon) {
		font-size: 0.78em;
		margin-left: 0.1rem;
		transition: transform var(--transition-fast);
		color: var(--color-text-muted);
	}

	.user-button[aria-expanded='true'] :global(.chev-icon) {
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

	.dropdown-item :global(.menu-icon) {
		width: 1.05em;
		height: 1.05em;
		color: var(--color-text-muted);
		transition: color var(--transition-fast);
	}

	.dropdown-item:hover {
		background: var(--color-bg-hover);
		color: var(--color-text-primary);
		text-decoration: none;
	}

	.dropdown-item:hover :global(.menu-icon) {
		color: var(--color-primary);
	}

	.dropdown-item.active {
		color: var(--color-primary);
		background: var(--color-primary-alpha);
		font-weight: 600;
	}

	.dropdown-item.active :global(.menu-icon) {
		color: var(--color-primary);
	}

	.mobile-only-item {
		display: none;
	}

	@media (max-width: 768px) {
		.user-name {
			display: none;
		}
		.mobile-only-item {
			display: flex;
		}
		.user-button {
			gap: 0.3rem;
			padding: 0 0.42rem 0 0.25rem;
		}
	}
</style>
