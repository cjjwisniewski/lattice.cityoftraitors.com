<script lang="ts">
	import AdminMetaSyncCard from '$lib/components/admin/AdminMetaSyncCard.svelte';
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
		<div class="surface-card panel-card">
			<p class="muted">{loading ? 'Loading system stats…' : 'No stats yet.'}</p>
		</div>
	{/if}

	<AdminMetaSyncCard {syncing} {onSync} />
</div>

<style>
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
	.muted {
		margin: 0.15rem 0 0;
		font-size: 0.84rem;
		color: var(--color-text-secondary);
	}
</style>
