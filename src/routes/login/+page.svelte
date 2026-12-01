<script lang="ts">
	import { page } from '$app/stores';
	import { getLoginUrl } from '$lib/api';
	import Logo from '$lib/components/brand/Logo.svelte';

	$: errorCode = $page.url.searchParams.get('error');
</script>

<div class="login-wrap">
	<section class="surface-card login-card">
		<div class="logo-box">
			<Logo size="56px" />
		</div>
		<h1>Lattice</h1>
		<p class="sub">Competitive matchup telemetry for Premodern and Legacy</p>

		{#if errorCode}
			<div class="err-box mono">Sign-in error: {errorCode}</div>
		{/if}

		<a href={getLoginUrl('/')} class="discord-btn">
			<i class="fa-brands fa-discord" aria-hidden="true"></i>
			<span>Continue with Discord</span>
		</a>

		<a href="/demo" class="demo-link">Explore Interactive Demo</a>
	</section>
</div>

<style>
	.login-wrap {
		padding: 3rem 1rem;
		display: flex;
		justify-content: center;
	}
	.login-card {
		width: 100%;
		max-width: 420px;
		padding: 2rem 1.5rem;
		text-align: center;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.75rem;
	}
	.logo-box {
		color: var(--color-primary);
	}
	h1 {
		margin: 0;
		font-size: 1.45rem;
		font-weight: 700;
		letter-spacing: -0.02em;
	}
	.sub {
		margin: 0;
		font-size: 0.88rem;
		color: var(--color-text-secondary);
	}
	.err-box {
		width: 100%;
		padding: 0.5rem;
		border-radius: var(--radius-xs);
		background: var(--color-error-bg);
		border: 1px solid var(--color-error-border);
		color: var(--color-error);
		font-size: 0.78rem;
	}
	.discord-btn {
		width: 100%;
		height: 40px;
		margin-top: 0.4rem;
		border-radius: var(--radius-sm);
		background: var(--color-primary);
		color: var(--color-text-on-primary);
		font-size: 0.9rem;
		font-weight: 600;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
		text-decoration: none;
	}
	.discord-btn:hover {
		background: var(--color-primary-dark);
		text-decoration: none;
	}
	.demo-link {
		font-size: 0.84rem;
		color: var(--color-text-secondary);
		margin-top: 0.2rem;
	}
</style>
