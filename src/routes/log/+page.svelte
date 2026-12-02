<script lang="ts">
	import QuickLogForm from '$lib/components/logging/QuickLogForm.svelte';
	import { getLoginUrl } from '$lib/api';
	import { demoModeStore, formatLabel, formatStore } from '$lib/stores/app';
	import { authCheckedStore, isAuthenticatedStore } from '$lib/stores/auth';
</script>

<svelte:head>
	<title>Log Match | Lattice</title>
</svelte:head>

<div class="page-focused">
	<header class="page-header">
		<h1>Log Match</h1>
		<p class="page-sub">
			{formatLabel($formatStore)} tournament-floor logger · Offline-capable with automatic sync
		</p>
	</header>

	{#if !$authCheckedStore}
		<div class="surface-card auth-box">
			<p class="muted">Loading session…</p>
		</div>
	{:else if !$isAuthenticatedStore && !$demoModeStore}
		<div class="surface-card auth-box">
			<p>Sign in with Discord to save matches to your telemetry ledger.</p>
			<div class="auth-actions">
				<a href={getLoginUrl('/log')} class="btn-primary">Continue with Discord</a>
			</div>
		</div>
	{:else if $demoModeStore && !$isAuthenticatedStore}
		<div class="surface-card form-card">
			<QuickLogForm isDemo={true} />
		</div>
	{:else}
		<div class="surface-card form-card">
			<QuickLogForm />
		</div>
	{/if}
</div>

<style>
	.page-focused {
		max-width: 920px;
		margin: 0 auto;
		padding: 1.25rem 1rem 2rem;
	}
	.page-header {
		margin-bottom: 0.85rem;
	}
	h1 {
		margin: 0;
		font-size: 1.35rem;
		font-weight: 700;
		letter-spacing: -0.02em;
	}
	.page-sub {
		margin: 0.2rem 0 0;
		font-size: 0.84rem;
		color: var(--color-text-secondary);
	}
	.form-card,
	.auth-box {
		padding: 1.15rem;
	}
	.auth-box {
		text-align: center;
	}
	.muted {
		margin: 0;
		color: var(--color-text-muted);
		font-size: 0.85rem;
	}
	.auth-actions {
		display: flex;
		justify-content: center;
		gap: 0.6rem;
		margin-top: 0.85rem;
	}
	.btn-primary {
		height: 36px;
		padding: 0 0.9rem;
		border-radius: var(--radius-sm);
		font-size: 0.85rem;
		font-weight: 600;
		display: inline-flex;
		align-items: center;
		text-decoration: none;
		background: var(--color-primary);
		color: var(--color-text-on-primary);
		border: 1px solid var(--color-primary);
	}
</style>
