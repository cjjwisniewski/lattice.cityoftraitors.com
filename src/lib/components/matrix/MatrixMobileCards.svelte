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
	export let onSelectCell: (pilotSlug: string, oppSlug: string, total: number) => void;
</script>

<div class="mobile-cards">
	{#each matrix.rows as row (row.pilot_archetype_slug)}
		<article class="arch-card surface-card">
			<header class="card-head">
				<div>
					<h3 class="arch-title">{row.canonical_name}</h3>
					<div class="arch-meta mono">
						P<sub>field</sub>
						{formatPct(row.summary.p_field)} · {formatRecord(
							row.summary.record.wins,
							row.summary.record.losses
						)} ·
						{row.summary.field_coverage_pct.toFixed(0)}% cov
					</div>
				</div>
				{#if row.active_version_label}
					<span class="badge badge-etherium">{row.active_version_label}</span>
				{/if}
			</header>

			<div class="tile-grid">
				{#each matrix.columns as col (col.archetype_slug)}
					{@const cell = row.cells[col.archetype_slug]}
					{@const n = getMatrixCellCount(cell, viewMode)}
					<button
						type="button"
						class="heat-tile {getMatrixCellClass(cell, viewMode)}"
						class:low-sample={n > 0 && n < 5}
						class:high-sample={n >= 15}
						on:click={() => onSelectCell(row.pilot_archetype_slug, col.archetype_slug, n)}
					>
						<span class="tile-opp">{col.canonical_name}</span>
						<span class="tile-val mono">{formatMatrixCellValue(cell, viewMode)}</span>
						<span class="tile-sub mono">
							{#if n > 0 && cell}
								{formatMatrixCellRecord(cell, viewMode)}
							{:else}
								{col.meta_share_pct.toFixed(0)}% meta
							{/if}
						</span>
					</button>
				{/each}
			</div>
		</article>
	{/each}

	<MatrixLegend {viewMode} variant="card" />
</div>

<style>
	.mobile-cards {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}
	.arch-card {
		padding: 0.75rem;
	}
	.card-head {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 0.5rem;
		margin-bottom: 0.65rem;
	}
	.arch-title {
		margin: 0;
		font-size: 0.96rem;
		font-weight: 700;
	}
	.arch-meta {
		font-size: 0.74rem;
		color: var(--color-text-muted);
		margin-top: 0.15rem;
	}
	.tile-grid {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 0.45rem;
	}
	.heat-tile {
		border: 1px solid var(--color-border-light);
		border-radius: var(--radius-sm);
		padding: 0.45rem 0.4rem;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.12rem;
		cursor: pointer;
		text-align: left;
	}
	.heat-tile.low-sample {
		border-style: dashed;
	}
	.heat-tile.low-sample .tile-sub {
		opacity: 0.72;
	}
	.heat-tile.high-sample {
		box-shadow: inset 0 -2px 0 currentColor;
	}
	.tile-opp {
		font-size: 0.72rem;
		font-weight: 600;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		max-width: 100%;
	}
	.tile-val {
		font-size: 0.9rem;
		font-weight: 700;
	}
	.tile-sub {
		font-size: 0.68rem;
		opacity: 0.8;
	}
	@media (max-width: 420px) {
		.tile-grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
</style>
