<script lang="ts">
	import { getLoginUrl } from '$lib/api';

	export let loading = false;
	export let loadingText = 'Loading…';
	export let message = '';
	export let loginRedirect = '/';
	export let ctaLabel = 'Continue with Discord';
	export let align: 'center' | 'left' = 'center';
</script>

<div class="surface-card empty-card" class:gate-left={align === 'left'}>
	{#if loading}
		<p class="gate-muted">{loadingText}</p>
	{:else}
		{#if message}
			<p>{message}</p>
		{/if}
		<slot>
			<div class="auth-actions" class:actions-left={align === 'left'}>
				<a href={getLoginUrl(loginRedirect)} class="btn-pri">{ctaLabel}</a>
			</div>
		</slot>
	{/if}
</div>

<style>
	.gate-left {
		text-align: left;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.85rem;
	}
	.actions-left {
		justify-content: flex-start;
		margin-top: 0;
	}
	.gate-muted {
		color: var(--color-text-muted);
		font-size: 0.85rem;
	}
</style>
