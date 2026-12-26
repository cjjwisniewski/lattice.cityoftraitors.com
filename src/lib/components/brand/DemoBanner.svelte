<script lang="ts">
	import { onDestroy } from 'svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import Icon from '$lib/components/brand/Icon.svelte';
	import { demoMatchesStore, exitDemoMode, resetDemoMatches } from '$lib/stores/app';

	let confirmReset = false;
	let resetSuccess = false;
	let resetTimer: ReturnType<typeof setTimeout> | null = null;

	onDestroy(() => {
		if (resetTimer) {
			clearTimeout(resetTimer);
			resetTimer = null;
		}
	});

	function handleResetClick(): void {
		if (!confirmReset) {
			confirmReset = true;
			if (resetTimer) clearTimeout(resetTimer);
			resetTimer = setTimeout(() => {
				confirmReset = false;
			}, 4000);
			return;
		}
		confirmReset = false;
		if (resetTimer) clearTimeout(resetTimer);
		resetDemoMatches();
		resetSuccess = true;
		resetTimer = setTimeout(() => {
			resetSuccess = false;
		}, 3000);
	}

	function handleExitDemo(): void {
		exitDemoMode();
		if ($page.url.pathname.startsWith('/demo')) {
			goto('/');
		}
	}
</script>

<div class="demo-banner" role="region" aria-label="Demo controls">
	<div class="demo-banner-inner">
		<div class="demo-banner-info">
			<span class="badge badge-etherium">
				<Icon name="flask" />
				DEMO
			</span>
			<span class="demo-copy">
				Sample Premodern and Legacy data seeded from MTGTop8 snapshots. Changes stay in your
				browser.
			</span>
		</div>

		<div class="demo-banner-actions">
			{#if $demoMatchesStore.length > 0 || resetSuccess}
				<button
					type="button"
					class="btn-sec sm demo-compact-btn"
					class:confirm-active={confirmReset}
					on:click={handleResetClick}
				>
					<Icon name="rotate" />
					<span>
						{#if resetSuccess}
							Restored
						{:else if confirmReset}
							Confirm?
						{:else}
							Reset
						{/if}
					</span>
				</button>
			{/if}

			<a href="/login" class="btn-pri sm demo-compact-btn">
				<Icon name="discord" />
				<span>Sign in</span>
			</a>

			<button
				type="button"
				class="btn-sec sm demo-btn-exit"
				on:click={handleExitDemo}
				title="Exit Demo"
				aria-label="Exit Demo"
			>
				<Icon name="xmark" />
			</button>
		</div>
	</div>
</div>

<style>
	.demo-banner {
		background: var(--color-bg-secondary);
		border-bottom: 1px solid var(--color-border);
		padding: 0.42rem 1rem;
		font-size: 0.8rem;
	}

	.demo-banner-inner {
		max-width: var(--container-max);
		margin: 0 auto;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		flex-wrap: wrap;
	}

	.demo-banner-info {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		flex: 1 1 280px;
		min-width: 0;
	}

	.demo-copy {
		color: var(--color-text-secondary);
		line-height: 1.35;
	}

	.demo-banner-actions {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		flex-wrap: wrap;
	}

	.demo-compact-btn {
		height: 28px;
		padding: 0 0.62rem;
		font-size: 0.76rem;
	}

	.demo-compact-btn.confirm-active {
		background: var(--color-warning-bg);
		border-color: var(--color-warning-border);
		color: var(--color-warning);
	}

	.demo-btn-exit {
		height: 28px;
		width: 28px;
		padding: 0;
		background: transparent;
		border-color: transparent;
		color: var(--color-text-muted);
	}

	.demo-btn-exit:hover {
		border-color: var(--color-error-border);
		background: var(--color-error-bg);
		color: var(--color-error);
	}
</style>
