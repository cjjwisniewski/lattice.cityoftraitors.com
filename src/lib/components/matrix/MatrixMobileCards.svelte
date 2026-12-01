<script lang="ts">
	import type { MatrixCell, MatrixResponse, ViewMode } from '$lib/types/lattice';
	import { formatPct, getDeltaClass, getWinRateHeatClass } from '$lib/utils/metrics';

	export let matrix: MatrixResponse;
	export let viewMode: ViewMode = 'personal';
	export let onSelectCell: (pilotSlug: string, oppSlug: string, total: number) => void;

	function tileValue(cell: MatrixCell | undefined): string {
		if (!cell) return '—';
		if (viewMode === 'community') {
			return cell.community_total > 0 ? formatPct(cell.community_wr) : '—';
		}
		if (viewMode === 'delta') {
			return cell.delta_pilot !== null ? formatPct(cell.delta_pilot, true) : '—';
		}
		return cell.total > 0 ? formatPct(cell.display_wr) : '—';
	}

	function tileCount(cell: MatrixCell | undefined): number {
		if (!cell) return 0;
		return viewMode === 'community' ? cell.community_total : cell.total;
	}

	function tileClass(cell: MatrixCell | undefined): string {
		const n = tileCount(cell);
		if (!cell || n === 0) return 'heat-unplayed';
		if (viewMode === 'delta') return getDeltaClass(cell.delta_pilot);
		const wr = viewMode === 'community' ? cell.community_wr : cell.display_wr;
		return getWinRateHeatClass(wr);
	}
</script>

<div class="mobile-cards">
	{#each matrix.rows as row (row.pilot_archetype_slug)}
		<article class="arch-card surface-card">
			<header class="card-head">
				<div>
					<h3 class="arch-title">{row.canonical_name}</h3>
					<div class="arch-meta mono">
						P_field {formatPct(row.summary.p_field)} · {row.summary.record.wins}-{row.summary.record.losses} · {row.summary.field_coverage_pct.toFixed(0)}% cov
					</div>
				</div>
				{#if row.active_version_label}
					<span class="ver-badge mono">{row.active_version_label}</span>
				{/if}
			</header>

			<div class="tile-grid">
				{#each matrix.columns as col (col.archetype_slug)}
					{@const cell = row.cells[col.archetype_slug]}
					{@const n = tileCount(cell)}
					<button
						type="button"
						class="heat-tile {tileClass(cell)}"
						class:low-sample={n > 0 && n < 5}
						on:click={() => onSelectCell(row.pilot_archetype_slug, col.archetype_slug, n)}
					>
						<span class="tile-opp">{col.canonical_name}</span>
						<span class="tile-val mono">{tileValue(cell)}</span>
						<span class="tile-sub mono">
							{#if n > 0 && cell}
								{viewMode === 'community'
									? `${cell.community_wins}-${cell.community_losses}`
									: `${cell.wins}-${cell.losses}`}
							{:else}
								{col.meta_share_pct.toFixed(0)}% meta
							{/if}
						</span>
					</button>
				{/each}
			</div>
		</article>
	{/each}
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
	.ver-badge {
		font-size: 0.68rem;
		padding: 0.1rem 0.4rem;
		border-radius: var(--radius-xs);
		background: var(--color-etherium-bg);
		border: 1px solid var(--color-etherium-border);
		color: var(--color-etherium);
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
		opacity: 0.8;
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
