<script lang="ts">
	import QuickLogForm from '$lib/components/logging/QuickLogForm.svelte';
	import AuthGateCard from '$lib/components/ui/AuthGateCard.svelte';
	import { formatLabel, formatStore } from '$lib/stores/app';
	import { authCheckedStore, isAuthenticatedStore, isDemoSessionStore } from '$lib/stores/auth';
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
		<AuthGateCard loading={true} loadingText="Loading session…" />
	{:else if !$isAuthenticatedStore && !$isDemoSessionStore}
		<AuthGateCard
			message="Sign in with Discord to save matches to your log."
			loginRedirect="/log"
		/>
	{:else}
		<div class="surface-card form-card">
			<QuickLogForm isDemo={$isDemoSessionStore} />
		</div>
	{/if}
</div>

<style>
	.form-card {
		padding: 1.15rem;
	}
</style>
