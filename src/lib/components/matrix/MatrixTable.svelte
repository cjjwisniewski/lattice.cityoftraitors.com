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
		sortMatrixColumnsByData,
		sortMatrixRowsByData
	} from '$lib/utils/metrics';

	export let matrix: MatrixResponse;
	export let viewMode: ViewMode = 'personal';
	export let focusPilotSlug: string | null = null;
	export let onFocusPilot: (slug: string | null) => void;
	export let onSelectCell: (pilotSlug: string, oppSlug: string, total: number) => void;

	let hideEmpty = false;

	$: maxShare = Math.max(1, ...matrix.columns.map((c) => c.meta_share_pct || 0));
	$: colResult = sortMatrixColumnsByData(matrix.columns, matrix.rows, viewMode, focusPilotSlug);
	$: visibleColumns = hideEmpty
		? colResult.sorted.slice(0, colResult.playedCount)
		: colResult.sorted;
	$: sortedRows = sortMatrixRowsByData(matrix.rows, matrix.columns, viewMode);
</script>

<div class="matrix-shell surface-card">
	{#if colResult.unplayedCount > 0}
		<div class="matrix-meta-bar">
			<span class="meta-summary mono">
				<strong>{colResult.playedCount}</strong>/{colResult.sorted.length} opponents with data
				{#if !hideEmpty && colResult.playedCount > 0}
					<span class="meta-hint">· recorded first</span>
				{/if}
			</span>
			<button
				type="button"
				class="meta-toggle"
				class:active={hideEmpty}
				aria-pressed={hideEmpty}
				on:click={() => (hideEmpty = !hideEmpty)}
			>
				{hideEmpty
					? `Show empty (${colResult.unplayedCount})`
					: `Hide empty (${colResult.unplayedCount})`}
			</button>
		</div>
	{/if}

	{#if hideEmpty && visibleColumns.length === 0}
		<div class="matrix-empty-filtered">
			<p>No opponents have recorded data in this view yet.</p>
			<button type="button" class="meta-toggle" on:click={() => (hideEmpty = false)}>
				Show all {colResult.sorted.length} opponents
			</button>
		</div>
	{:else}
		<div class="table-scroll">
			<table class="matrix-table" aria-label="Matchup performance lattice">
				<thead>
					<tr>
						<th class="col-pilot corner" scope="col">
							<span>Pilot Deck</span>
							<span class="corner-sub mono">P<sub>field</sub> · W-L · % meta</span>
						</th>
						{#each visibleColumns as col, i (col.archetype_slug)}
							<th
								class="col-opp"
								class:group-split={!hideEmpty &&
									colResult.playedCount > 0 &&
									colResult.unplayedCount > 0 &&
									i === colResult.playedCount}
								scope="col"
							>
								<div class="opp-name" title={col.canonical_name}>{col.canonical_name}</div>
								<div class="opp-meta mono" title="{col.meta_share_pct.toFixed(1)}% meta share">
									{col.meta_share_pct.toFixed(1)}%
								</div>
								<div class="opp-bar" aria-hidden="true">
									<div
										class="opp-bar-fill"
										style="width: {Math.round((col.meta_share_pct / maxShare) * 100)}%"
									></div>
								</div>
							</th>
						{/each}
					</tr>
				</thead>
				<tbody>
					{#each sortedRows as row (row.pilot_archetype_slug)}
						<tr class:focused={focusPilotSlug === row.pilot_archetype_slug}>
							<th class="col-pilot" scope="row">
								<button
									type="button"
									class="pilot-btn"
									on:click={() =>
										onFocusPilot(
											focusPilotSlug === row.pilot_archetype_slug ? null : row.pilot_archetype_slug
										)}
								>
									<div class="pilot-top">
										<span class="pilot-name">{row.canonical_name}</span>
										{#if row.active_version_label}
											<span class="badge badge-etherium">{row.active_version_label}</span>
										{/if}
									</div>
									<div class="pilot-stats mono">
										P<sub>field</sub>
										{formatPct(row.summary.p_field)} · {formatRecord(
											row.summary.record.wins,
											row.summary.record.losses
										)}
									</div>
								</button>
							</th>

							{#each visibleColumns as col, i (col.archetype_slug)}
								{@const cell = row.cells[col.archetype_slug]}
								{@const n = getMatrixCellCount(cell, viewMode)}
								<td
									class="cell-td"
									class:group-split={!hideEmpty &&
										colResult.playedCount > 0 &&
										colResult.unplayedCount > 0 &&
										i === colResult.playedCount}
								>
									<button
										type="button"
										class="heat-cell {getMatrixCellClass(cell, viewMode)}"
										class:low-sample={n > 0 && n < 5}
										class:high-sample={n >= 15}
										class:empty={n === 0}
										on:click={() => onSelectCell(row.pilot_archetype_slug, col.archetype_slug, n)}
										aria-label="{row.canonical_name} vs {col.canonical_name}: {formatMatrixCellValue(
											cell,
											viewMode
										)}"
									>
										<span class="cell-primary mono">{formatMatrixCellValue(cell, viewMode)}</span>
										{#if n > 0}
											<span class="cell-rec mono">{formatMatrixCellRecord(cell, viewMode)}</span>
										{:else}
											<span class="cell-add mono" aria-hidden="true">+</span>
										{/if}
									</button>
								</td>
							{/each}
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{/if}

	<MatrixLegend {viewMode} variant="strip" />
</div>

<style>
	.matrix-shell {
		overflow: hidden;
	}
	.matrix-meta-bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		padding: 0.42rem 0.75rem;
		background: var(--color-bg-secondary);
		border-bottom: 1px solid var(--color-border-light);
		font-size: 0.74rem;
	}
	.meta-summary {
		color: var(--color-text-secondary);
	}
	.meta-summary strong {
		color: var(--color-text-primary);
	}
	.meta-hint {
		color: var(--color-text-muted);
	}
	.meta-toggle {
		height: 26px;
		padding: 0 0.55rem;
		border-radius: var(--radius-xs);
		border: 1px solid var(--color-border);
		background: var(--color-bg-elevated);
		color: var(--color-text-secondary);
		font-size: 0.72rem;
		font-weight: 500;
		cursor: pointer;
	}
	.meta-toggle:hover {
		border-color: var(--color-border-hover);
		color: var(--color-text-primary);
	}
	.meta-toggle.active {
		background: var(--color-primary-alpha);
		border-color: var(--color-primary-border);
		color: var(--color-primary);
		font-weight: 600;
	}
	.matrix-empty-filtered {
		padding: 1.5rem 1rem;
		text-align: center;
		color: var(--color-text-muted);
		font-size: 0.85rem;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.6rem;
	}
	.matrix-empty-filtered p {
		margin: 0;
	}
	.table-scroll {
		overflow: auto;
		max-height: calc(100vh - 240px);
	}
	.matrix-table {
		width: 100%;
		border-collapse: separate;
		border-spacing: 0;
	}
	th,
	td {
		border-bottom: 1px solid var(--color-border-light);
		border-right: 1px solid var(--color-border-light);
		padding: 0;
		vertical-align: middle;
	}
	.group-split {
		border-left: 2px solid var(--color-border-hover);
	}
	thead th {
		position: sticky;
		top: 0;
		z-index: 40;
		background: var(--color-bg-secondary);
		border-bottom: 1px solid var(--color-border);
	}
	.col-pilot {
		position: sticky;
		left: 0;
		z-index: 5;
		min-width: 165px;
		max-width: 185px;
		background: var(--color-bg-elevated);
		border-right: 1px solid var(--color-border);
		text-align: left;
	}
	.col-pilot.corner {
		z-index: 50;
		background: var(--color-bg-secondary);
		padding: 0.5rem 0.65rem;
		font-size: 0.74rem;
		font-weight: 600;
		color: var(--color-text-secondary);
	}
	.corner-sub {
		display: block;
		font-size: 0.6875rem;
		color: var(--color-text-muted);
		font-weight: 400;
		margin-top: 0.1rem;
	}
	.col-opp {
		min-width: 68px;
		width: 74px;
		padding: 0.4rem 0.25rem 0;
		text-align: center;
		vertical-align: bottom;
	}
	.opp-name {
		font-size: 0.72rem;
		font-weight: 600;
		line-height: 1.15;
		color: var(--color-text-primary);
		display: -webkit-box;
		-webkit-line-clamp: 2;
		-webkit-box-orient: vertical;
		overflow: hidden;
		max-width: 72px;
		margin: 0 auto;
		word-break: break-word;
	}
	.opp-meta {
		font-size: 0.6875rem;
		color: var(--color-text-muted);
		margin: 0.12rem 0 0.25rem;
	}
	.opp-bar {
		height: 2px;
		background: transparent;
		margin: 0 -0.25rem;
	}
	.opp-bar-fill {
		height: 100%;
		background: var(--color-primary);
	}
	tr.focused .col-pilot {
		background:
			linear-gradient(0deg, var(--color-primary-alpha), var(--color-primary-alpha)),
			var(--color-bg-elevated);
	}
	.pilot-btn {
		width: 100%;
		background: transparent;
		border: none;
		padding: 0.45rem 0.65rem;
		text-align: left;
		cursor: pointer;
	}
	.pilot-top {
		display: flex;
		align-items: center;
		gap: 0.3rem;
		flex-wrap: wrap;
	}
	.pilot-name {
		font-size: 0.8rem;
		font-weight: 600;
		color: var(--color-text-primary);
		line-height: 1.2;
	}
	.pilot-stats {
		font-size: 0.6875rem;
		color: var(--color-text-muted);
		margin-top: 0.12rem;
	}
	.cell-td {
		min-width: 68px;
		width: 74px;
	}
	.heat-cell {
		width: 100%;
		min-height: 46px;
		padding: 0.2rem 0.15rem;
		border: none;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.08rem;
		cursor: pointer;
		position: relative;
		transition: outline-color var(--transition-fast);
	}
	.heat-cell:hover {
		outline: 2px solid var(--color-primary);
		outline-offset: -2px;
		z-index: 2;
	}
	.heat-cell.low-sample {
		outline: 1px dashed var(--color-border-hover);
		outline-offset: -3px;
	}
	.heat-cell.low-sample .cell-rec {
		opacity: 0.72;
	}
	.heat-cell:focus-visible {
		outline: 2px solid var(--color-primary);
		outline-offset: -2px;
		opacity: 1;
		z-index: 3;
	}
	.heat-cell.high-sample {
		box-shadow: inset 0 -2px 0 currentColor;
	}
	.cell-primary {
		font-size: 0.78rem;
		font-weight: 600;
		line-height: 1.15;
	}
	.cell-rec {
		font-size: 0.6875rem;
		opacity: 0.82;
		line-height: 1.1;
	}
	.cell-add {
		font-size: 0.72rem;
		opacity: 0;
		color: var(--color-primary);
		font-weight: 700;
	}
	.heat-cell.empty:hover .cell-add {
		opacity: 1;
	}
	@media (max-width: 1024px) {
		.col-pilot {
			min-width: 140px;
			max-width: 160px;
		}
		.col-opp,
		.cell-td {
			min-width: 60px;
			width: 64px;
		}
		.opp-name {
			font-size: 0.6875rem;
			max-width: 58px;
		}
		.cell-primary {
			font-size: 0.74rem;
		}
	}
</style>
