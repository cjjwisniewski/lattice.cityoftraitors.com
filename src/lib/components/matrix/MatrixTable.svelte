<script lang="ts">
	import MatrixLegend from '$lib/components/matrix/MatrixLegend.svelte';
	import type { MatrixResponse, ViewMode } from '$lib/types/lattice';
	import {
		formatMatrixCellRecord,
		formatMatrixCellValue,
		formatPct,
		formatRecord,
		getMatrixCellClass,
		getMatrixCellCount
	} from '$lib/utils/metrics';

	export let matrix: MatrixResponse;
	export let viewMode: ViewMode = 'personal';
	export let focusPilotSlug: string | null = null;
	export let onFocusPilot: (slug: string | null) => void;
	export let onSelectCell: (pilotSlug: string, oppSlug: string, total: number) => void;

	$: maxShare = Math.max(1, ...matrix.columns.map((c) => c.meta_share_pct || 0));
</script>

<div class="matrix-shell surface-card">
	<div class="table-scroll">
		<table class="matrix-table" aria-label="Matchup performance lattice">
			<thead>
				<tr>
					<th class="col-pilot corner" scope="col">
						<span>Pilot Archetype</span>
						<span class="corner-sub mono">P<sub>field</sub> · W-L</span>
					</th>
					{#each matrix.columns as col (col.archetype_slug)}
						<th class="col-opp" scope="col">
							<div class="opp-name" title={col.canonical_name}>{col.canonical_name}</div>
							<div class="opp-meta mono">{col.meta_share_pct.toFixed(1)}% meta</div>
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
				{#each matrix.rows as row (row.pilot_archetype_slug)}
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

						{#each matrix.columns as col (col.archetype_slug)}
							{@const cell = row.cells[col.archetype_slug]}
							{@const n = getMatrixCellCount(cell, viewMode)}
							<td class="cell-td">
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

	<MatrixLegend {viewMode} variant="strip" />
</div>

<style>
	.matrix-shell {
		overflow: hidden;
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
		min-width: 225px;
		max-width: 240px;
		background: var(--color-bg-elevated);
		border-right: 1px solid var(--color-border);
		text-align: left;
	}
	.col-pilot.corner {
		z-index: 50;
		background: var(--color-bg-secondary);
		padding: 0.65rem 0.85rem;
		font-size: 0.78rem;
		font-weight: 600;
		color: var(--color-text-secondary);
	}
	.corner-sub {
		display: block;
		font-size: 0.68rem;
		color: var(--color-text-muted);
		font-weight: 400;
		margin-top: 0.1rem;
	}
	.col-opp {
		min-width: 96px;
		padding: 0.55rem 0.5rem 0;
		text-align: center;
	}
	.opp-name {
		font-size: 0.78rem;
		font-weight: 600;
		color: var(--color-text-primary);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		max-width: 118px;
		margin: 0 auto;
	}
	.opp-meta {
		font-size: 0.68rem;
		color: var(--color-text-muted);
		margin: 0.15rem 0 0.35rem;
	}
	.opp-bar {
		height: 2px;
		background: transparent;
		margin: 0 -0.5rem;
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
		padding: 0.6rem 0.85rem;
		text-align: left;
		cursor: pointer;
	}
	.pilot-top {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		flex-wrap: wrap;
	}
	.pilot-name {
		font-size: 0.85rem;
		font-weight: 600;
		color: var(--color-text-primary);
	}
	.pilot-stats {
		font-size: 0.72rem;
		color: var(--color-text-muted);
		margin-top: 0.15rem;
	}
	.cell-td {
		min-width: 96px;
	}
	.heat-cell {
		width: 100%;
		min-height: 58px;
		border: none;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.12rem;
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
		font-size: 0.86rem;
		font-weight: 600;
	}
	.cell-rec {
		font-size: 0.71rem;
		opacity: 0.82;
	}
	.cell-add {
		font-size: 0.75rem;
		opacity: 0;
		color: var(--color-primary);
		font-weight: 700;
	}
	.heat-cell.empty:hover .cell-add {
		opacity: 1;
	}
	@media (max-width: 1024px) {
		.col-pilot {
			min-width: 190px;
			max-width: 205px;
		}
		.col-opp,
		.cell-td {
			min-width: 86px;
		}
	}
</style>
