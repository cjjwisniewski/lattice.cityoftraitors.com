<script lang="ts">
	import type { AdminOverviewResponse, FormatId } from '$lib/types/lattice';

	export let overview: AdminOverviewResponse | null;
	export let loading: boolean;
	export let syncing: boolean;
	export let formatUtc: (iso: string | null | undefined) => string;
	export let onSync: (formats: FormatId[]) => void | Promise<void>;
</script>

<div class="tab-panel">
	{#if overview}
		<div class="stats-grid">
			<div class="surface-card stat-card">
				<span class="stat-label">Registered Pilots</span>
				<span class="stat-value mono">{overview.stats.total_users}</span>
				<span class="stat-sub">Discord OAuth profiles</span>
			</div>
			<div class="surface-card stat-card">
				<span class="stat-label">Logged Matches</span>
				<span class="stat-value mono">{overview.stats.total_matches}</span>
				<span class="stat-sub">
					Premodern: {overview.stats.matches_by_format.premodern ?? 0} · Legacy: {overview.stats
						.matches_by_format.legacy ?? 0}
				</span>
			</div>
			<div class="surface-card stat-card">
				<span class="stat-label">Pilot Decklists</span>
				<span class="stat-value mono">{overview.stats.total_decklists}</span>
				<span class="stat-sub">Versioned 75-card builds</span>
			</div>
			<div class="surface-card stat-card">
				<span class="stat-label">Active MCP Tokens</span>
				<span class="stat-value mono">{overview.stats.active_tokens}</span>
				<span class="stat-sub">Non-revoked API credentials</span>
			</div>
			<div class="surface-card stat-card">
				<span class="stat-label">Scraped MTGTop8 Decks</span>
				<span class="stat-value mono">{overview.stats.scraped_decklists}</span>
				<span class="stat-sub">Inclusion rate training corpus</span>
			</div>
			<div class="surface-card stat-card">
				<span class="stat-label">Queue / Unmapped</span>
				<span class="stat-value mono">
					{overview.stats.queue_depth} / {overview.stats.unmapped_pending}
				</span>
				<span class="stat-sub">
					Poison queue: {overview.stats.poison_depth} · Last sync: {formatUtc(
						overview.stats.last_meta_sync_utc
					)}
				</span>
			</div>
		</div>
	{:else}
		<div class="surface-card panel-box">
			<p class="muted">{loading ? 'Loading system telemetry...' : 'No telemetry yet.'}</p>
		</div>
	{/if}

	<section class="surface-card panel-box">
		<div class="panel-header">
			<div>
				<h2>MTGTop8 Metagame Sync</h2>
				<p class="muted">
					Trigger an immediate scrape of MTGTop8 events and archetype field shares.
				</p>
			</div>
			<div class="sync-actions">
				<button
					type="button"
					class="btn-sec"
					disabled={syncing}
					on:click={() => onSync(['premodern'])}
				>
					<i class="fa-solid fa-rotate" aria-hidden="true"></i>
					Sync Premodern
				</button>
				<button
					type="button"
					class="btn-sec"
					disabled={syncing}
					on:click={() => onSync(['legacy'])}
				>
					<i class="fa-solid fa-rotate" aria-hidden="true"></i>
					Sync Legacy
				</button>
				<button
					type="button"
					class="btn-pri"
					disabled={syncing}
					on:click={() => onSync(['premodern', 'legacy'])}
				>
					<i class="fa-solid fa-arrows-rotate" aria-hidden="true"></i>
					Sync Both Formats
				</button>
			</div>
		</div>
	</section>
</div>

<style>
	.tab-panel {
		display: flex;
		flex-direction: column;
		gap: 1.1rem;
	}
	.stats-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
		gap: 0.85rem;
	}
	.stat-card {
		padding: 1rem 1.1rem;
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}
	.stat-label {
		font-size: 0.76rem;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		color: var(--color-text-muted);
	}
	.stat-value {
		font-size: 1.5rem;
		font-weight: 700;
		color: var(--color-text-primary);
	}
	.stat-sub {
		font-size: 0.76rem;
		color: var(--color-text-secondary);
	}
	.panel-box {
		padding: 1.15rem;
		display: flex;
		flex-direction: column;
		gap: 0.9rem;
	}
	.panel-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.9rem;
		flex-wrap: wrap;
	}
	.panel-box h2 {
		margin: 0;
		font-size: 1.05rem;
	}
	.muted {
		margin: 0.15rem 0 0;
		font-size: 0.84rem;
		color: var(--color-text-secondary);
	}
	.sync-actions {
		display: flex;
		gap: 0.5rem;
		flex-wrap: wrap;
	}
	.btn-pri,
	.btn-sec {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		height: 36px;
		padding: 0 0.9rem;
		border-radius: var(--radius-sm);
		font-size: 0.85rem;
		font-weight: 600;
		cursor: pointer;
	}
	.btn-pri {
		border: 1px solid var(--color-primary);
		background: var(--color-primary);
		color: var(--color-text-on-primary);
	}
	.btn-pri:hover:not(:disabled) {
		background: var(--color-primary-dark);
	}
	.btn-sec {
		border: 1px solid var(--color-border);
		background: var(--color-bg-secondary);
		color: var(--color-text-primary);
	}
	.btn-sec:hover:not(:disabled) {
		background: var(--color-bg-hover);
		border-color: var(--color-border-hover);
	}
	.btn-pri:disabled,
	.btn-sec:disabled {
		opacity: 0.6;
		cursor: not-allowed;
	}
</style>
