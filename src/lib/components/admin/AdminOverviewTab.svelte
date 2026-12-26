<script lang="ts">
	import AdminMetaSyncCard from '$lib/components/admin/AdminMetaSyncCard.svelte';
	import Icon from '$lib/components/brand/Icon.svelte';
	import type { AdminOverviewResponse, FormatId } from '$lib/types/lattice';

	export let overview: AdminOverviewResponse | null;
	export let loading: boolean;
	export let syncing: boolean;
	export let formatUtc: (iso: string | null | undefined) => string;
	export let onSync: (formats: FormatId[]) => void | Promise<void>;
	export let onNavigateTab: (tab: 'health' | 'users' | 'archetypes') => void = () => {};

	const STALE_SYNC_MS = 7 * 24 * 60 * 60 * 1000;

	function formatAgeCompact(isoStr: string | null | undefined): string {
		if (!isoStr) return 'never';
		const t = Date.parse(isoStr);
		if (Number.isNaN(t)) return 'unknown';
		const mins = Math.max(0, Math.round((Date.now() - t) / 60000));
		if (mins < 60) return `${mins}m ago`;
		const hrs = mins / 60;
		if (hrs < 48) return `${hrs.toFixed(1)}h ago`;
		return `${(hrs / 24).toFixed(1)}d ago`;
	}

	$: users = overview?.users ?? [];
	$: totalUsers = overview?.stats.total_users ?? 0;
	$: totalMatches = overview?.stats.total_matches ?? 0;
	$: poisonDepth = overview?.stats.poison_depth ?? 0;
	$: queueDepth = overview?.stats.queue_depth ?? 0;
	$: unmappedPending = overview?.stats.unmapped_pending ?? 0;
	$: lastMetaSync = overview?.stats.last_meta_sync_utc ?? null;

	$: active7d = users.filter((u) => {
		const ts = u.last_login_utc || u.created_utc;
		if (!ts) return false;
		const t = Date.parse(ts);
		return !Number.isNaN(t) && Date.now() - t <= 7 * 86400000;
	}).length;

	$: active30d = users.filter((u) => {
		const ts = u.last_login_utc || u.created_utc;
		if (!ts) return false;
		const t = Date.parse(ts);
		return !Number.isNaN(t) && Date.now() - t <= 30 * 86400000;
	}).length;

	$: avgMatchesPerPilot = totalUsers > 0 ? (totalMatches / totalUsers).toFixed(1) : '0';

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

	$: needsAttention =
		Boolean(overview) && (poisonDepth > 0 || unmappedPending > 0 || isMetaSyncStale);

	$: formatRows = overview
		? [
				{
					id: 'premodern',
					label: 'Premodern',
					count: overview.stats.matches_by_format.premodern ?? 0
				},
				{ id: 'legacy', label: 'Legacy', count: overview.stats.matches_by_format.legacy ?? 0 }
			].sort((a, b) => b.count - a.count)
		: [];
	$: maxFormatMatches = Math.max(1, ...formatRows.map((r) => r.count));
</script>

<div class="tab-panel">
	{#if overview}
		{#if needsAttention}
			<div class="attention-strip" class:degraded={poisonDepth > 0} role="status">
				<div class="attention-copy">
					<Icon name="triangle-exclamation" />
					<span>
						{#if poisonDepth > 0}
							{poisonDepth} poison queue message{poisonDepth === 1 ? '' : 's'} need inspection
						{:else if unmappedPending > 0}
							{unmappedPending} unmapped archetype{unmappedPending === 1 ? '' : 's'} pending review
						{:else if isMetaSyncStale}
							MTGTop8 metagame snapshot is older than 7 days
						{/if}
					</span>
				</div>
				<button
					type="button"
					class="jump-btn"
					on:click={() => onNavigateTab(poisonDepth > 0 ? 'health' : 'archetypes')}
				>
					<span>{poisonDepth > 0 ? 'Open System Health' : 'Review Archetypes'}</span>
					<Icon name="chevron-right" />
				</button>
			</div>
		{/if}

		<!-- Executive KPI Strip -->
		<div class="stats-grid">
			<button
				type="button"
				class="surface-card stat-card interactive"
				on:click={() => onNavigateTab('users')}
			>
				<span class="stat-label">Registered Pilots</span>
				<span class="stat-value mono">{totalUsers}</span>
				<span class="stat-sub">{active7d} active 7d · {active30d} active 30d</span>
			</button>

			<div class="surface-card stat-card">
				<span class="stat-label">Logged Matches</span>
				<span class="stat-value mono">{totalMatches.toLocaleString()}</span>
				<span class="stat-sub">Avg {avgMatchesPerPilot} matches per pilot</span>
			</div>

			<div class="surface-card stat-card" class:warn-card={isMetaSyncStale}>
				<span class="stat-label">Metagame Corpus</span>
				<span class="stat-value mono">{overview.stats.scraped_decklists.toLocaleString()}</span>
				<span class="stat-sub">
					Synced {formatAgeCompact(lastMetaSync)} · {unmappedPending} unmapped
				</span>
			</div>

			<button
				type="button"
				class="surface-card stat-card interactive"
				class:alert-card={healthState === 'degraded'}
				class:warn-card={healthState === 'attention'}
				on:click={() => onNavigateTab('health')}
			>
				<span class="stat-label">Platform Health</span>
				<span class="stat-value state-text">
					{healthState === 'degraded'
						? 'Degraded'
						: healthState === 'attention'
							? 'Attention'
							: 'Healthy'}
				</span>
				<span class="stat-sub">
					{queueDepth} queued · {poisonDepth} poison · {overview.stats.active_tokens} tokens
				</span>
			</button>
		</div>

		<!-- Format Match Load & Content Summary -->
		<section class="surface-card panel-card">
			<div class="panel-head-row">
				<h3>Format Load &amp; Platform Assets</h3>
				<span class="muted small-note">
					{overview.stats.total_decklists} pilot decklists · {overview.stats.active_tokens} active MCP
					tokens
				</span>
			</div>
			<div class="table-wrap">
				<table class="data-table">
					<thead>
						<tr>
							<th>Format</th>
							<th class="num">Matches</th>
							<th class="bar-col">Share</th>
						</tr>
					</thead>
					<tbody>
						{#each formatRows as row (row.id)}
							<tr>
								<td class="strong">{row.label}</td>
								<td class="num mono">{row.count.toLocaleString()}</td>
								<td class="bar-col">
									<div class="load-track" aria-hidden="true">
										<div
											class="load-fill"
											style="width: {Math.max(
												row.count > 0 ? 4 : 0,
												Math.round((row.count / maxFormatMatches) * 100)
											)}%"
										></div>
									</div>
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		</section>
	{:else}
		<div class="surface-card panel-card">
			<p class="muted">{loading ? 'Loading system stats…' : 'No stats yet.'}</p>
		</div>
	{/if}

	<AdminMetaSyncCard
		{syncing}
		lastSyncLabel={formatUtc(lastMetaSync)}
		isStale={Boolean(isMetaSyncStale && overview)}
		{onSync}
	/>
</div>

<style>
	.attention-strip {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		flex-wrap: wrap;
		padding: 0.75rem 1rem;
		border-radius: var(--radius-sm);
		background: var(--color-warning-bg);
		border: 1px solid var(--color-warning-border);
		font-size: 0.86rem;
		font-weight: 600;
	}
	.attention-strip.degraded {
		background: var(--color-error-bg);
		border-color: var(--color-error-border);
	}
	.attention-copy {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		color: var(--color-warning);
	}
	.attention-strip.degraded .attention-copy {
		color: var(--color-error);
	}
	.jump-btn {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		padding: 0.32rem 0.7rem;
		border-radius: var(--radius-sm);
		background: var(--color-bg-elevated);
		border: 1px solid var(--color-border);
		color: var(--color-text-primary);
		font-size: 0.78rem;
		font-weight: 600;
		cursor: pointer;
	}
	.jump-btn:hover {
		border-color: var(--color-primary);
		color: var(--color-primary);
	}
	.stats-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(215px, 1fr));
		gap: 0.85rem;
	}
	.stat-card {
		padding: 1rem 1.1rem;
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		text-align: left;
	}
	.stat-card.interactive {
		cursor: pointer;
		transition: border-color var(--transition-fast);
	}
	.stat-card.interactive:hover {
		border-color: var(--color-primary);
	}
	.stat-card.warn-card {
		border-color: var(--color-warning-border);
		background: var(--color-warning-bg);
	}
	.stat-card.alert-card {
		border-color: var(--color-error-border);
		background: var(--color-error-bg);
	}
	.stat-label {
		font-size: 0.72rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		color: var(--color-text-muted);
	}
	.stat-value {
		font-size: 1.55rem;
		font-weight: 700;
		color: var(--color-text-primary);
	}
	.stat-value.state-text {
		font-size: 1.3rem;
	}
	.stat-sub {
		font-size: 0.75rem;
		color: var(--color-text-secondary);
	}
	.panel-head-row {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 0.75rem;
		flex-wrap: wrap;
	}
	.panel-head-row h3 {
		margin: 0;
		font-size: 0.92rem;
		font-weight: 700;
		color: var(--color-text-primary);
	}
	.small-note {
		font-size: 0.78rem;
	}
	.num {
		text-align: right;
	}
	.strong {
		font-weight: 600;
		color: var(--color-text-primary);
	}
	.bar-col {
		width: 180px;
	}
	.load-track {
		height: 6px;
		border-radius: var(--radius-xs);
		background: var(--color-bg-secondary);
		overflow: hidden;
	}
	.load-fill {
		height: 100%;
		border-radius: var(--radius-xs);
		background: var(--color-primary);
	}
	.muted {
		margin: 0.15rem 0 0;
		font-size: 0.84rem;
		color: var(--color-text-secondary);
	}
</style>
