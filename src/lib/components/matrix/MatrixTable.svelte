<script lang="ts">
	import type { MatrixCell, MatrixResponse, ViewMode } from '$lib/types/lattice';
	import { formatPct, getDeltaClass, getWinRateHeatClass } from '$lib/utils/metrics';

	export let matrix: MatrixResponse;
	export let viewMode: ViewMode = 'personal';
	export let focusPilotSlug: string | null = null;
	export let onFocusPilot: (slug: string | null) => void;
	export let onSelectCell: (pilotSlug: string, oppSlug: string, total: number) => void;

	$: maxShare = Math.max(1, ...matrix.columns.map((c) => c.meta_share_pct || 0));

	function cellValue(cell: MatrixCell | undefined): string {
		if (!cell) return '—';
		if (viewMode === 'community') {
			return cell.community_total > 0 ? formatPct(cell.community_wr) : '—';
		}
		if (viewMode === 'delta') {
			if (cell.delta_pilot === null) return '—';
			const arrow = cell.delta_pilot > 0 ? '▲' : cell.delta_pilot < 0 ? '▼' : '';
			return `${formatPct(cell.delta_pilot, true)}${arrow ? ` ${arrow}` : ''}`;
		}
		return cell.total > 0 ? formatPct(cell.display_wr) : '—';
	}

	function cellRecord(cell: MatrixCell | undefined): string {
		if (!cell) return '';
		if (viewMode === 'community') {
			return cell.community_total > 0 ? `${cell.community_wins}-${cell.community_losses}` : '';
		}
		if (cell.total <= 0) return '';
		return `${cell.wins}-${cell.losses}${cell.draws ? `-${cell.draws}` : ''}`;
	}

	function cellCount(cell: MatrixCell | undefined): number {
		if (!cell) return 0;
		return viewMode === 'community' ? cell.community_total : cell.total;
	}

	function cellClass(cell: MatrixCell | undefined): string {
		const n = cellCount(cell);
		if (!cell || n === 0) return 'heat-unplayed';
		if (viewMode === 'delta') return getDeltaClass(cell.delta_pilot);
		const wr = viewMode === 'community' ? cell.community_wr : cell.display_wr;
		return getWinRateHeatClass(wr);
	}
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
										<span class="version-stamp mono">{row.active_version_label}</span>
									{/if}
								</div>
								<div class="pilot-stats mono">
									P<sub>field</sub>
									{formatPct(row.summary.p_field)} · {row.summary.record.wins}-{row.summary.record
										.losses}
								</div>
							</button>
						</th>

						{#each matrix.columns as col (col.archetype_slug)}
							{@const cell = row.cells[col.archetype_slug]}
							{@const n = cellCount(cell)}
							<td class="cell-td">
								<button
									type="button"
									class="heat-cell {cellClass(cell)}"
									class:low-sample={n > 0 && n < 5}
									class:high-sample={n >= 15}
									class:empty={n === 0}
									on:click={() => onSelectCell(row.pilot_archetype_slug, col.archetype_slug, n)}
									aria-label="{row.canonical_name} vs {col.canonical_name}: {cellValue(cell)}"
								>
									<span class="cell-primary mono">{cellValue(cell)}</span>
									{#if n > 0}
										<span class="cell-rec mono">{cellRecord(cell)}</span>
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

	<div class="legend-strip">
		{#if viewMode === 'delta'}
			<div class="legend-items">
				<span class="lg-label">Delta Δ Scale:</span>
				<span class="lg-chip delta-pos mono">+5%+ Edge</span>
				<span class="lg-chip heat-even mono">±4.9% Even</span>
				<span class="lg-chip delta-neg mono">-5% Trail</span>
				<span class="lg-chip delta-leak mono">-10%+ Leak</span>
			</div>
		{:else}
			<div class="legend-items">
				<span class="lg-label">Win Rate:</span>
				<span class="lg-chip heat-neg-strong mono">&lt;40%</span>
				<span class="lg-chip heat-neg-mild mono">40–45%</span>
				<span class="lg-chip heat-even mono">45–55%</span>
				<span class="lg-chip heat-pos-mild mono">55–60%</span>
				<span class="lg-chip heat-pos-strong mono">≥60%</span>
			</div>
		{/if}
		<div class="legend-samples mono">
			<span>Dashed: n &lt; 5</span>
			<span>·</span>
			<span>Solid: 5–14</span>
			<span>·</span>
			<span>Bottom Bar: n ≥ 15</span>
		</div>
	</div>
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
	.version-stamp {
		font-size: 0.66rem;
		padding: 0.08rem 0.35rem;
		border-radius: var(--radius-xs);
		background: var(--color-etherium-bg);
		border: 1px solid var(--color-etherium-border);
		color: var(--color-etherium);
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
	.legend-strip {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		flex-wrap: wrap;
		padding: 0.55rem 0.85rem;
		background: var(--color-bg-secondary);
		border-top: 1px solid var(--color-border);
		font-size: 0.72rem;
	}
	.legend-items,
	.legend-samples {
		display: flex;
		align-items: center;
		gap: 0.35rem;
		flex-wrap: wrap;
		color: var(--color-text-muted);
	}
	.lg-label {
		color: var(--color-text-secondary);
		font-weight: 600;
		margin-right: 0.2rem;
	}
	.lg-chip {
		padding: 0.1rem 0.4rem;
		border-radius: var(--radius-xs);
		font-weight: 600;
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
