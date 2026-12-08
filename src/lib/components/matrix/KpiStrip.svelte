<script lang="ts">
	import { formatLabel } from '$lib/stores/app';
	import type { FieldPerformanceSummary, FormatId } from '$lib/types/lattice';
	import { formatPct } from '$lib/utils/metrics';

	export let summary: FieldPerformanceSummary;
	export let format: FormatId;
	export let smoothed = false;
	export let focusLabel = 'All Pilot Decks';
</script>

<section class="kpi-strip" aria-label="Performance key metrics">
	<article class="kpi-card surface-card">
		<div class="kpi-head">
			<span class="kpi-label"
				>Field-Weighted (<span class="kpi-sym mono">P<sub>field</sub></span>)</span
			>
			{#if smoothed}
				<span class="k-tag mono">k=4</span>
			{/if}
		</div>
		<div class="kpi-value mono">{formatPct(summary.p_field)}</div>
		<div class="kpi-sub">{focusLabel}</div>
	</article>

	<article class="kpi-card surface-card">
		<div class="kpi-head">
			<span class="kpi-label">Raw Win Rate</span>
			<span class="mono kpi-rec">
				{summary.record.wins}-{summary.record.losses}{summary.record.draws
					? `-${summary.record.draws}`
					: ''}
			</span>
		</div>
		<div class="kpi-value mono">{formatPct(summary.raw_win_rate)}</div>
		<div class="kpi-sub mono">{summary.total_matches} matches logged</div>
	</article>

	<article class="kpi-card surface-card">
		<div class="kpi-head">
			<span class="kpi-label">Field Coverage</span>
		</div>
		<div class="kpi-value mono">{summary.field_coverage_pct.toFixed(1)}%</div>
		<div class="cov-track" aria-hidden="true">
			<div
				class="cov-fill"
				style="width: {Math.min(100, Math.max(0, summary.field_coverage_pct))}%"
			></div>
		</div>
		<div class="kpi-sub">of {formatLabel(format)} MTGTop8 meta</div>
	</article>

	<article class="kpi-card surface-card">
		<div class="kpi-head">
			<span class="kpi-label">Execution Spread</span>
		</div>
		<div
			class="kpi-value mono"
			class:pos={(summary.execution_spread ?? 0) > 0}
			class:neg={(summary.execution_spread ?? 0) < 0}
		>
			{formatPct(summary.execution_spread, true)}
		</div>
		<div class="kpi-sub">
			{#if summary.execution_spread === null}
				Log matches vs meta pillars
			{:else if summary.execution_spread >= 0}
				Strong vs top-tier field
			{:else}
				Trailing vs top meta share
			{/if}
		</div>
	</article>
</section>

<style>
	.kpi-strip {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 0.75rem;
		margin-bottom: 0.85rem;
	}
	.kpi-card {
		padding: 0.75rem 1rem;
	}
	.kpi-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.4rem;
		margin-bottom: 0.25rem;
	}
	.kpi-label {
		font-size: 0.76rem;
		font-weight: 600;
		color: var(--color-text-secondary);
		text-transform: uppercase;
		letter-spacing: 0.04em;
	}
	.kpi-sym {
		text-transform: none;
		letter-spacing: 0;
	}
	.k-tag {
		font-size: 0.68rem;
		padding: 0.08rem 0.35rem;
		border-radius: var(--radius-xs);
		border: 1px solid var(--color-primary-border);
		background: var(--color-primary-alpha);
		color: var(--color-primary);
	}
	.kpi-rec {
		font-size: 0.74rem;
		color: var(--color-text-muted);
	}
	.kpi-value {
		font-size: 1.5rem;
		font-weight: 600;
		line-height: 1.2;
		color: var(--color-text-primary);
	}
	.kpi-value.pos {
		color: var(--color-success);
	}
	.kpi-value.neg {
		color: var(--color-error);
	}
	.cov-track {
		height: 3px;
		background: var(--color-bg-secondary);
		border-radius: var(--radius-xs);
		margin: 0.35rem 0 0.25rem;
		overflow: hidden;
	}
	.cov-fill {
		height: 100%;
		background: var(--color-primary);
	}
	.kpi-sub {
		font-size: 0.76rem;
		color: var(--color-text-muted);
		margin-top: 0.15rem;
	}

	@media (max-width: 768px) {
		.kpi-strip {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: 0.55rem;
		}
		.kpi-card {
			padding: 0.65rem 0.75rem;
		}
		.kpi-head {
			flex-wrap: wrap;
		}
		.kpi-label {
			font-size: 0.7rem;
		}
		.kpi-value {
			font-size: 1.2rem;
		}
	}
</style>
