<script lang="ts">
	import Icon from '$lib/components/brand/Icon.svelte';
	import type { FormatId } from '$lib/types/lattice';

	export let syncing = false;
	export let description =
		'Trigger an immediate scrape of MTGTop8 events and archetype field shares.';
	export let lastSyncLabel: string | null = null;
	export let isStale = false;
	export let onSync: (formats: FormatId[]) => void | Promise<void>;
</script>

<section class="surface-card panel-card">
	<div class="panel-header">
		<div>
			<h2>MTGTop8 Metagame Sync</h2>
			<p class="sync-sub">
				{#if lastSyncLabel !== null}
					Last snapshot: <strong class="mono">{lastSyncLabel}</strong>
					{#if isStale}
						<span class="stale-tag">Stale (&gt;7d)</span>
					{/if}
				{:else}
					{description}
				{/if}
			</p>
		</div>
		<div class="sync-actions">
			<button
				type="button"
				class="btn-sec"
				disabled={syncing}
				on:click={() => onSync(['premodern'])}
			>
				<Icon name="rotate" spin={syncing} />
				Sync Premodern
			</button>
			<button type="button" class="btn-sec" disabled={syncing} on:click={() => onSync(['legacy'])}>
				<Icon name="rotate" spin={syncing} />
				Sync Legacy
			</button>
			<button
				type="button"
				class="btn-pri"
				disabled={syncing}
				on:click={() => onSync(['premodern', 'legacy'])}
			>
				<Icon name="arrows-rotate" spin={syncing} />
				Sync Both Formats
			</button>
		</div>
	</div>
</section>

<style>
	.sync-sub {
		margin: 0.2rem 0 0;
		font-size: 0.84rem;
		color: var(--color-text-secondary);
	}
	.stale-tag {
		display: inline-flex;
		align-items: center;
		margin-left: 0.45rem;
		padding: 0.08rem 0.42rem;
		border-radius: var(--radius-xs);
		font-size: 0.72rem;
		font-weight: 700;
		background: var(--color-warning-bg);
		border: 1px solid var(--color-warning-border);
		color: var(--color-warning);
	}
	.sync-actions {
		display: flex;
		gap: 0.5rem;
		flex-wrap: wrap;
	}
</style>
