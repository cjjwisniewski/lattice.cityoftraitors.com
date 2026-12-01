<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import { exitDemoMode } from '$lib/stores/app';

	function handleExitDemo(): void {
		exitDemoMode();
		if ($page.url.pathname.startsWith('/demo')) {
			goto('/');
		}
	}
</script>

<div class="demo-banner" role="region" aria-label="Interactive Demo Sandbox Controls">
	<div class="demo-banner-inner">
		<div class="demo-banner-info">
			<span class="demo-tag">
				<i class="fa-solid fa-flask" aria-hidden="true"></i>
				DEMO
			</span>
			<span class="demo-copy">
				Simulated Premodern &amp; Legacy telemetry seeded from MTGTop8 snapshots &mdash; stored
				locally in your browser.
			</span>
		</div>

		<div class="demo-banner-actions">
			<a href="/login" class="demo-btn demo-btn-primary">
				<i class="fa-brands fa-discord" aria-hidden="true"></i>
				<span>Login</span>
			</a>

			<button
				type="button"
				class="demo-btn demo-btn-exit"
				on:click={handleExitDemo}
				title="Exit Demo Sandbox"
				aria-label="Exit Demo Sandbox"
			>
				<i class="fa-solid fa-xmark" aria-hidden="true"></i>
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
		max-width: 1540px;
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

	.demo-tag {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		padding: 0.16rem 0.45rem;
		border-radius: var(--radius-xs);
		background: var(--color-etherium-bg);
		border: 1px solid var(--color-etherium-border);
		color: var(--color-etherium);
		font-family: var(--font-mono);
		font-weight: 600;
		font-size: 0.68rem;
		letter-spacing: 0.06em;
		white-space: nowrap;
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

	.demo-btn {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		height: 28px;
		padding: 0 0.62rem;
		border-radius: var(--radius-xs);
		font-size: 0.76rem;
		font-weight: 600;
		border: 1px solid var(--color-border);
		cursor: pointer;
		text-decoration: none;
		transition:
			background-color var(--transition-fast),
			border-color var(--transition-fast),
			color var(--transition-fast);
		background: var(--color-bg-elevated);
		color: var(--color-text-primary);
		white-space: nowrap;
	}

	.demo-btn-primary {
		background: var(--color-primary);
		border-color: var(--color-primary);
		color: var(--color-text-on-primary);
	}

	.demo-btn-primary:hover {
		background: var(--color-primary-dark);
		border-color: var(--color-primary-dark);
		text-decoration: none;
	}

	.demo-btn-exit {
		width: 28px;
		padding: 0;
		justify-content: center;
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
