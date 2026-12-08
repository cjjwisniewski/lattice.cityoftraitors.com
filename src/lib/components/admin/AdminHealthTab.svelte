<script lang="ts">
	import Icon from '$lib/components/brand/Icon.svelte';
	import type { AdminOverviewResponse, FormatId } from '$lib/types/lattice';

	export let overview: AdminOverviewResponse | null;
	export let loading: boolean;
	export let syncing: boolean;
	export let lastCheckedUtc: string | null = null;
	export let formatUtc: (iso: string | null | undefined) => string;
	export let onRefresh: () => void | Promise<void>;
	export let onSync: (formats: FormatId[]) => void | Promise<void>;
	export let onOpenArchetypes: () => void;

	const STALE_SYNC_MS = 7 * 24 * 60 * 60 * 1000;

	$: poisonDepth = overview?.stats.poison_depth ?? 0;
	$: queueDepth = overview?.stats.queue_depth ?? 0;
	$: unmappedPending = overview?.stats.unmapped_pending ?? 0;
	$: scrapedDecklists = overview?.stats.scraped_decklists ?? 0;
	$: lastMetaSync = overview?.stats.last_meta_sync_utc ?? null;

	$: isMetaSyncStale = (() => {
		if (!lastMetaSync) return true;
		const ts = Date.parse(lastMetaSync);
		if (Number.isNaN(ts)) return false;
		return Date.now() - ts > STALE_SYNC_MS;
	})();

	$: healthState = (() => {
		if (!overview) return 'unknown' as const;
		if (poisonDepth > 0) return 'degraded' as const;
		if (unmappedPending > 0 || isMetaSyncStale) return 'attention' as const;
		return 'healthy' as const;
	})();

	$: healthLabel =
		healthState === 'degraded'
			? 'Degraded'
			: healthState === 'attention'
				? 'Needs Attention'
				: healthState === 'healthy'
					? 'Healthy'
					: 'Checking';

	$: healthSummary =
		healthState === 'degraded'
			? `${poisonDepth} message${poisonDepth === 1 ? '' : 's'} in mtgtop8deckparse-poison queue.`
			: healthState === 'attention'
				? [
						unmappedPending > 0
							? `${unmappedPending} unmapped archetype${unmappedPending === 1 ? '' : 's'} pending review`
							: null,
						isMetaSyncStale ? 'MTGTop8 metagame snapshot is older than 7 days' : null
					]
						.filter(Boolean)
						.join(' · ')
				: healthState === 'healthy'
					? 'All ingestion queues clear and metagame snapshots current.'
					: 'Waiting for system telemetry…';
</script>

<div class="tab-panel">
	<section class="surface-card health-section">
		<div class="section-title-row">
			<span class="section-title-icon">
				<Icon name="activity" />
			</span>
			<h2>System Health</h2>
			<button
				type="button"
				class="btn-sec refresh-btn"
				disabled={loading}
				on:click={onRefresh}
				title="Refresh system health"
			>
				<Icon name="rotate" spin={loading} />
				<span>{loading ? 'Refreshing…' : 'Refresh'}</span>
			</button>
		</div>

		{#if overview}
			<div
				class="status-banner"
				class:degraded={healthState === 'degraded'}
				class:attention={healthState === 'attention'}
			>
				<div class="status-banner-main">
					<span
						class="status-dot"
						class:degraded={healthState === 'degraded'}
						class:attention={healthState === 'attention'}
					></span>
					<div>
						<div class="status-title">System {healthLabel}</div>
						<p class="status-desc">{healthSummary}</p>
					</div>
				</div>
				{#if lastCheckedUtc}
					<span class="checked-at mono">Checked {formatUtc(lastCheckedUtc)}</span>
				{/if}
			</div>

			<div class="subsection">
				<h3 class="subsection-title">Background Queues &amp; Ingestion</h3>
				<div class="queue-grid">
					<div class="queue-card">
						<div class="queue-head">
							<span class="queue-name mono">mtgtop8deckparse</span>
							<span class="state-tag" class:warn={queueDepth > 25}>
								{queueDepth > 0 ? 'Processing' : 'Idle'}
							</span>
						</div>
						<div class="queue-metric mono">{queueDepth}</div>
						<p class="queue-sub">Active decklist parse jobs queued</p>
					</div>

					<div class="queue-card" class:alert-card={poisonDepth > 0}>
						<div class="queue-head">
							<span class="queue-name mono">mtgtop8deckparse-poison</span>
							<span class="state-tag" class:alert={poisonDepth > 0}>
								{poisonDepth > 0 ? 'Errors' : 'Clear'}
							</span>
						</div>
						<div class="queue-metric mono">{poisonDepth}</div>
						<p class="queue-sub">Dead-letter parse failures requiring inspection</p>
					</div>

					<div class="queue-card" class:warn-card={unmappedPending > 0}>
						<div class="queue-head">
							<span class="queue-name">Unmapped Archetypes</span>
							<span class="state-tag" class:warn={unmappedPending > 0}>
								{unmappedPending > 0 ? 'Review' : 'Clean'}
							</span>
						</div>
						<div class="queue-metric mono">{unmappedPending}</div>
						<div class="queue-sub-row">
							<span class="queue-sub">Pending MTGTop8 aliases</span>
							{#if unmappedPending > 0}
								<button type="button" class="inline-link" on:click={onOpenArchetypes}>
									Review queue
								</button>
							{/if}
						</div>
					</div>

					<div class="queue-card">
						<div class="queue-head">
							<span class="queue-name">Scraped Decklists</span>
							<span class="state-tag">Corpus</span>
						</div>
						<div class="queue-metric mono">{scrapedDecklists}</div>
						<p class="queue-sub">Indexed MTGTop8 lists for inclusion rates</p>
					</div>
				</div>
			</div>
		{:else}
			<p class="muted">
				{loading ? 'Loading system health telemetry…' : 'No telemetry loaded yet.'}
			</p>
		{/if}
	</section>

	<section class="surface-card health-section">
		<div class="panel-header">
			<div>
				<h2 class="sync-heading">MTGTop8 Metagame Sync</h2>
				<p class="muted">
					Last snapshot: <strong class="mono">{formatUtc(lastMetaSync)}</strong>
					{#if isMetaSyncStale && overview}
						<span class="stale-tag">Stale (&gt;7d)</span>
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
				<button
					type="button"
					class="btn-sec"
					disabled={syncing}
					on:click={() => onSync(['legacy'])}
				>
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
</div>

<style>
	.tab-panel {
		display: flex;
		flex-direction: column;
		gap: 1.1rem;
	}

	.health-section {
		padding: 1.25rem;
		display: flex;
		flex-direction: column;
		gap: 1.15rem;
	}

	.section-title-row {
		display: flex;
		align-items: center;
		gap: 0.65rem;
		padding-bottom: 0.85rem;
		border-bottom: 1px solid var(--color-border);
	}

	.section-title-icon {
		color: var(--color-primary);
		display: inline-flex;
		align-items: center;
		justify-content: center;
		font-size: 1rem;
		flex-shrink: 0;
	}

	.section-title-row h2 {
		margin: 0;
		font-size: 1.1rem;
		font-weight: 700;
		letter-spacing: -0.01em;
		color: var(--color-text-primary);
		flex-grow: 1;
	}

	.refresh-btn {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
	}

	.status-banner {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		flex-wrap: wrap;
		padding: 0.9rem 1.05rem;
		border-radius: var(--radius-sm);
		background: var(--color-success-bg);
		border: 1px solid var(--color-success-border);
	}

	.status-banner.attention {
		background: var(--color-warning-bg);
		border-color: var(--color-warning-border);
	}

	.status-banner.degraded {
		background: var(--color-error-bg);
		border-color: var(--color-error-border);
	}

	.status-banner-main {
		display: flex;
		align-items: center;
		gap: 0.75rem;
	}

	.status-dot {
		width: 10px;
		height: 10px;
		border-radius: 50%;
		background: var(--color-success);
		flex-shrink: 0;
	}

	.status-dot.attention {
		background: var(--color-warning);
	}

	.status-dot.degraded {
		background: var(--color-error);
	}

	.status-title {
		font-size: 0.92rem;
		font-weight: 700;
		color: var(--color-text-primary);
	}

	.status-desc {
		margin: 0.12rem 0 0;
		font-size: 0.82rem;
		color: var(--color-text-secondary);
	}

	.checked-at {
		font-size: 0.76rem;
		color: var(--color-text-secondary);
		font-variant-numeric: tabular-nums;
	}

	.subsection {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}

	.subsection-title {
		margin: 0;
		font-size: 0.8rem;
		color: var(--color-text-secondary);
		text-transform: uppercase;
		letter-spacing: 0.05em;
		font-weight: 700;
	}

	.queue-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
		gap: 0.25rem 1.25rem;
		border-top: 1px solid var(--color-border-light);
	}

	.queue-card {
		background: transparent;
		border: none;
		border-bottom: 1px solid var(--color-border-light);
		padding: 0.85rem 0;
		display: flex;
		flex-direction: column;
		gap: 0.3rem;
	}

	.queue-card.warn-card {
		border-bottom-color: var(--color-warning-border);
	}

	.queue-card.alert-card {
		border-bottom-color: var(--color-error-border);
	}

	.queue-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
	}

	.queue-name {
		font-size: 0.78rem;
		font-weight: 600;
		color: var(--color-text-secondary);
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.state-tag {
		display: inline-flex;
		align-items: center;
		padding: 0.12rem 0.45rem;
		border-radius: var(--radius-xs);
		font-size: 0.7rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		background: var(--color-success-bg);
		border: 1px solid var(--color-success-border);
		color: var(--color-success);
		flex-shrink: 0;
	}

	.state-tag.warn {
		background: var(--color-warning-bg);
		border-color: var(--color-warning-border);
		color: var(--color-warning);
	}

	.state-tag.alert {
		background: var(--color-error-bg);
		border-color: var(--color-error-border);
		color: var(--color-error);
	}

	.queue-metric {
		font-size: 1.5rem;
		font-weight: 700;
		color: var(--color-text-primary);
		font-variant-numeric: tabular-nums;
	}

	.queue-sub {
		margin: 0;
		font-size: 0.76rem;
		color: var(--color-text-secondary);
	}

	.queue-sub-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		flex-wrap: wrap;
	}

	.inline-link {
		background: none;
		border: none;
		padding: 0;
		color: var(--color-primary);
		font-size: 0.76rem;
		font-weight: 600;
		cursor: pointer;
		text-decoration: underline;
	}

	.inline-link:hover {
		color: var(--color-primary-dark);
	}

	.panel-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.9rem;
		flex-wrap: wrap;
	}

	.sync-heading {
		margin: 0;
		font-size: 1.05rem;
	}

	.muted {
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
