<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import { getLoginUrl } from '$lib/api';
	import { exitDemoMode } from '$lib/stores/app';

	function handleExitDemo(): void {
		exitDemoMode();
		if ($page.url.pathname.startsWith('/demo')) {
			goto('/');
		}
	}
</script>

<div class="demo-banner" role="region" aria-label="Interactive demo notice">
	<div class="demo-inner">
		<div class="demo-copy">
			<span class="demo-pill">DEMO</span>
			<span>Interactive Demo Mode — Exploring sample Premodern &amp; Legacy telemetry.</span>
		</div>
		<div class="demo-actions">
			<a href={getLoginUrl($page.url.pathname)} class="demo-signin">
				<i class="fa-brands fa-discord" aria-hidden="true"></i>
				<span>Sign in</span>
			</a>
			<button type="button" class="demo-exit" on:click={handleExitDemo}> Exit Demo </button>
		</div>
	</div>
</div>

<style>
	.demo-banner {
		background: var(--color-etherium-bg);
		border-bottom: 1px solid var(--color-etherium-border);
		padding: 0.55rem 1rem;
		font-size: 0.84rem;
	}

	.demo-inner {
		max-width: 1540px;
		margin: 0 auto;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		flex-wrap: wrap;
	}

	.demo-copy {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		color: var(--color-text-primary);
		font-weight: 500;
	}

	.demo-pill {
		font-family: var(--font-mono);
		font-size: 0.68rem;
		font-weight: 700;
		letter-spacing: 0.06em;
		padding: 0.14rem 0.45rem;
		border-radius: var(--radius-xs);
		background: var(--color-etherium);
		color: var(--color-text-on-primary);
	}

	.demo-actions {
		display: flex;
		align-items: center;
		gap: 0.55rem;
	}

	.demo-signin {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		padding: 0.3rem 0.7rem;
		border-radius: var(--radius-sm);
		background: var(--color-primary);
		color: var(--color-text-on-primary);
		font-size: 0.78rem;
		font-weight: 600;
		text-decoration: none;
	}

	.demo-signin:hover {
		background: var(--color-primary-dark);
		text-decoration: none;
	}

	.demo-exit {
		padding: 0.3rem 0.65rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--color-border);
		background: var(--color-bg-elevated);
		color: var(--color-text-secondary);
		font-size: 0.78rem;
		font-weight: 500;
		cursor: pointer;
	}

	.demo-exit:hover {
		background: var(--color-bg-hover);
		color: var(--color-text-primary);
		border-color: var(--color-border-hover);
	}
</style>
