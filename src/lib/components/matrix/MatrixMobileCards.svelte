<script lang="ts">
	import MatrixLegend from '$lib/components/matrix/MatrixLegend.svelte';
	import type { MatrixResponse, ViewMode } from '$lib/types/lattice';
	import {
		formatMatrixCellRecord,
		formatMatrixCellValue,
		formatPct,
		formatRecord,
		getMatrixCellClass,
		getMatrixCellCount,
		partitionRowMatchups,
		sortMatrixRowsByData
	} from '$lib/utils/metrics';

	export let matrix: MatrixResponse;
	export let viewMode: ViewMode = 'personal';
	export let onSelectCell: (pilotSlug: string, oppSlug: string, total: number) => void;

	let expandedUnplayed: Record<string, boolean> = {};

	$: sortedRows = sortMatrixRowsByData(matrix.rows, matrix.columns, viewMode);

	function toggleUnplayed(slug: string) {
		expandedUnplayed = { ...expandedUnplayed, [slug]: !expandedUnplayed[slug] };
	}
</script>

<div class="mobile-cards">
	{#each sortedRows as row (row.pilot_archetype_slug)}
		{@const { played, unplayed } = partitionRowMatchups(row, matrix.columns, viewMode)}
		{@const showUnplayed = Boolean(expandedUnplayed[row.pilot_archetype_slug])}
		<article class="arch-card surface-card">
			<header class="card-head">
				<div class="card-head-main">
					<div class="arch-title-row">
						<h3 class="arch-title">{row.canonical_name}</h3>
						{#if row.active_version_label}
							<span class="badge badge-etherium">{row.active_version_label}</span>
						{/if}
					</div>
					<div class="arch-meta mono">
						P<sub>field</sub>
						{formatPct(row.summary.p_field)} · {formatRecord(
							row.summary.record.wins,
							row.summary.record.losses
						)} ·
						{row.summary.field_coverage_pct.toFixed(0)}% cov
					</div>
				</div>
				<span class="played-pill mono">
					{played.length}/{matrix.columns.length}
				</span>
			</header>

			{#if played.length > 0}
				<div class="matchup-list" role="list" aria-label="{row.canonical_name} recorded matchups">
					{#each played as col (col.archetype_slug)}
						{@const cell = row.cells[col.archetype_slug]}
						{@const n = getMatrixCellCount(cell, viewMode)}
						<button
							type="button"
							class="matchup-row"
							on:click={() => onSelectCell(row.pilot_archetype_slug, col.archetype_slug, n)}
						>
							<span class="mr-opp">
								<span class="mr-name">{col.canonical_name}</span>
								<span class="mr-meta mono">{col.meta_share_pct.toFixed(1)}%</span>
							</span>
							<span class="mr-stats">
								<span class="mr-rec mono">{formatMatrixCellRecord(cell, viewMode)}</span>
								<span
									class="mr-badge mono {getMatrixCellClass(cell, viewMode)}"
									class:low-sample={n > 0 && n < 5}
									class:high-sample={n >= 15}
								>
									{formatMatrixCellValue(cell, viewMode)}
								</span>
							</span>
						</button>
					{/each}
				</div>
			{:else}
				<div class="empty-played">No matchups recorded in this view yet.</div>
			{/if}

			{#if unplayed.length > 0}
				<button
					type="button"
					class="unplayed-toggle mono"
					aria-expanded={showUnplayed}
					on:click={() => toggleUnplayed(row.pilot_archetype_slug)}
				>
					<span>
						{showUnplayed ? 'Hide' : 'Show'}
						{unplayed.length} unplayed
					</span>
					<span aria-hidden="true">{showUnplayed ? '▲' : '▼'}</span>
				</button>

				{#if showUnplayed}
					<div class="matchup-list unplayed-list" role="list">
						{#each unplayed as col (col.archetype_slug)}
							{@const cell = row.cells[col.archetype_slug]}
							{@const n = getMatrixCellCount(cell, viewMode)}
							<button
								type="button"
								class="matchup-row is-unplayed"
								on:click={() => onSelectCell(row.pilot_archetype_slug, col.archetype_slug, n)}
							>
								<span class="mr-opp">
									<span class="mr-name">{col.canonical_name}</span>
									<span class="mr-meta mono">{col.meta_share_pct.toFixed(1)}% meta</span>
								</span>
								<span class="mr-stats">
									<span class="mr-log mono">+ Log</span>
								</span>
							</button>
						{/each}
					</div>
				{/if}
			{/if}
		</article>
	{/each}

	<MatrixLegend {viewMode} variant="card" />
</div>

<style>
	.mobile-cards {
		display: flex;
		flex-direction: column;
		gap: 0.65rem;
		width: 100%;
		min-width: 0;
	}
	.arch-card {
		padding: 0.65rem;
		min-width: 0;
		overflow: hidden;
	}
	.card-head {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 0.5rem;
		margin-bottom: 0.5rem;
	}
	.card-head-main {
		min-width: 0;
		flex: 1;
	}
	.arch-title-row {
		display: flex;
		align-items: center;
		gap: 0.35rem;
		flex-wrap: wrap;
	}
	.arch-title {
		margin: 0;
		font-size: 0.94rem;
		font-weight: 700;
		line-height: 1.2;
	}
	.arch-meta {
		font-size: 0.72rem;
		color: var(--color-text-muted);
		margin-top: 0.15rem;
	}
	.played-pill {
		flex-shrink: 0;
		font-size: 0.6875rem;
		font-weight: 600;
		color: var(--color-text-secondary);
		background: var(--color-bg-secondary);
		border: 1px solid var(--color-border-light);
		border-radius: var(--radius-xs);
		padding: 0.12rem 0.4rem;
	}
	.matchup-list {
		display: flex;
		flex-direction: column;
		border: 1px solid var(--color-border-light);
		border-radius: var(--radius-sm);
		overflow: hidden;
	}
	.unplayed-list {
		margin-top: 0.4rem;
	}
	.matchup-row {
		width: 100%;
		min-width: 0;
		border: none;
		border-bottom: 1px solid var(--color-border-light);
		background: var(--color-bg-elevated);
		padding: 0.48rem 0.55rem;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		text-align: left;
		cursor: pointer;
	}
	.matchup-row:last-child {
		border-bottom: none;
	}
	.matchup-row:active {
		background: var(--color-bg-hover);
	}
	.matchup-row.is-unplayed {
		background: var(--color-bg-secondary);
		opacity: 0.85;
	}
	.mr-opp {
		display: flex;
		align-items: baseline;
		gap: 0.35rem;
		min-width: 0;
		flex: 1;
	}
	.mr-name {
		font-size: 0.82rem;
		font-weight: 600;
		color: var(--color-text-primary);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.mr-meta {
		font-size: 0.6875rem;
		color: var(--color-text-muted);
		flex-shrink: 0;
	}
	.mr-stats {
		display: flex;
		align-items: center;
		gap: 0.45rem;
		flex-shrink: 0;
	}
	.mr-rec {
		font-size: 0.72rem;
		color: var(--color-text-secondary);
	}
	.mr-badge {
		min-width: 58px;
		text-align: center;
		font-size: 0.76rem;
		font-weight: 700;
		padding: 0.2rem 0.4rem;
		border-radius: var(--radius-xs);
		border: 1px solid transparent;
	}
	.mr-badge.low-sample {
		border-style: dashed;
		border-color: var(--color-border-hover);
	}
	.mr-badge.high-sample {
		box-shadow: inset 0 -2px 0 currentColor;
	}
	.mr-log {
		font-size: 0.7rem;
		font-weight: 600;
		color: var(--color-primary);
	}
	.empty-played {
		font-size: 0.76rem;
		color: var(--color-text-muted);
		padding: 0.35rem 0;
	}
	.unplayed-toggle {
		width: 100%;
		margin-top: 0.45rem;
		padding: 0.36rem 0.55rem;
		border-radius: var(--radius-sm);
		border: 1px dashed var(--color-border);
		background: transparent;
		color: var(--color-text-secondary);
		font-size: 0.72rem;
		font-weight: 600;
		display: flex;
		align-items: center;
		justify-content: space-between;
		cursor: pointer;
	}
	.unplayed-toggle:active {
		background: var(--color-bg-hover);
	}
</style>
