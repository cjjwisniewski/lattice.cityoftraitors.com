<script lang="ts">
	import Icon from '$lib/components/brand/Icon.svelte';

	export let pathname: string;
	export let inDemo: boolean;
	export let hasSessionOrDemo: boolean;
	export let onCloseMenu: () => void;
	export let onLogMatch: () => void;
</script>

<nav class="mobile-bottom-nav" aria-label="Mobile navigation">
	<a
		href={inDemo ? '/demo' : '/'}
		class="mob-tab"
		class:active={inDemo ? pathname.startsWith('/demo') : pathname === '/'}
		aria-current={(inDemo ? pathname.startsWith('/demo') : pathname === '/') ? 'page' : undefined}
		on:click={onCloseMenu}
	>
		<Icon name="table-cells" className="mob-icon" />
		<span>{hasSessionOrDemo ? 'Matchups' : 'Home'}</span>
	</a>
	<a
		href="/events"
		class="mob-tab"
		class:active={pathname.startsWith('/events')}
		aria-current={pathname.startsWith('/events') ? 'page' : undefined}
		on:click={onCloseMenu}
	>
		<Icon name="trophy" className="mob-icon" />
		<span>Events</span>
	</a>
	{#if hasSessionOrDemo}
		<button type="button" class="mob-tab mob-log-tab" on:click={onLogMatch}>
			<Icon name="plus" className="mob-icon" />
			<span>Log</span>
		</button>
	{/if}
	<a
		href="/decks"
		class="mob-tab"
		class:active={pathname.startsWith('/decks')}
		aria-current={pathname.startsWith('/decks') ? 'page' : undefined}
		on:click={onCloseMenu}
	>
		<Icon name="layer-group" className="mob-icon" />
		<span>Decks</span>
	</a>
	<a
		href="/meta"
		class="mob-tab"
		class:active={pathname.startsWith('/meta')}
		aria-current={pathname.startsWith('/meta') ? 'page' : undefined}
		on:click={onCloseMenu}
	>
		<Icon name="chart-bar" className="mob-icon" />
		<span>Meta</span>
	</a>
	{#if !hasSessionOrDemo}
		<a
			href="/about"
			class="mob-tab"
			class:active={pathname.startsWith('/about')}
			aria-current={pathname.startsWith('/about') ? 'page' : undefined}
			on:click={onCloseMenu}
		>
			<Icon name="circle-info" className="mob-icon" />
			<span>About</span>
		</a>
	{/if}
</nav>

<style>
	.mobile-bottom-nav {
		display: none;
	}

	@media (max-width: 768px) {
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

		.mob-tab :global(.mob-icon) {
			font-size: 1rem;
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
			border-color: var(--color-primary-border);
			background: var(--color-bg-secondary);
			font-weight: 600;
		}
	}
</style>
