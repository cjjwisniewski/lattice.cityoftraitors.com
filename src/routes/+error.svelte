<script lang="ts">
	import { page } from '$app/stores';
</script>

<svelte:head>
	<title>{$page.status} - Lattice</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<section class="error-shell" aria-labelledby="error-heading">
	<div class="surface-card error-card">
		<span class="badge badge-etherium status-code">{$page.status}</span>
		<h1 id="error-heading">
			{$page.status === 404 ? 'Uncharted Matchup' : 'Matrix Interrupted'}
		</h1>
		<p class="flavor">
			{$page.status === 404
				? "This route isn't in the tournament bracket."
				: 'An unexpected error occurred while loading this view.'}
		</p>
		{#if $page.error?.message && $page.status !== 404}
			<p class="detail">{$page.error.message}</p>
		{/if}
		<div class="actions">
			<a href="/" class="btn-pri">Return to Matrix</a>
		</div>
	</div>
</section>

<style>
	.error-shell {
		max-width: 640px;
		margin: 3.5rem auto;
		padding: 0 1.25rem;
	}

	.error-card {
		padding: 2.75rem 2rem;
		text-align: center;
	}

	.status-code {
		font-size: 0.85rem;
		letter-spacing: 0.06em;
		padding: 0.2rem 0.6rem;
		margin-bottom: 1rem;
	}

	h1 {
		margin: 0 0 0.65rem;
		font-size: 1.75rem;
		color: var(--color-text-primary);
	}

	.flavor {
		margin: 0 auto 1.5rem;
		max-width: 42ch;
		color: var(--color-text-secondary);
		font-size: 0.96rem;
		line-height: 1.55;
	}

	.detail {
		margin: -0.75rem auto 1.5rem;
		font-family: var(--font-mono);
		font-size: 0.8rem;
		color: var(--color-text-muted);
	}

	.actions {
		display: flex;
		justify-content: center;
		flex-wrap: wrap;
		gap: 0.75rem;
	}
</style>
