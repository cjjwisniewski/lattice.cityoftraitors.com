<script lang="ts">
	import type { ViewMode } from '$lib/types/lattice';

	export let viewMode: ViewMode = 'personal';
	export let variant: 'strip' | 'card' = 'strip';
</script>

<div
	class="matrix-legend"
	class:strip={variant === 'strip'}
	class:surface-card={variant === 'card'}
>
	{#if viewMode === 'delta'}
		<div class="legend-items">
			{#if variant === 'strip'}
				<span class="lg-label">Delta Δ Scale:</span>
			{/if}
			<span class="lg-chip delta-pos mono">+5%+ Edge</span>
			<span class="lg-chip heat-even mono">±4.9% Even</span>
			<span class="lg-chip delta-neg mono">-5% Trail</span>
			<span class="lg-chip delta-leak mono">-10%+ Leak</span>
		</div>
	{:else}
		<div class="legend-items">
			{#if variant === 'strip'}
				<span class="lg-label">Win Rate:</span>
			{/if}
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

<style>
	.matrix-legend {
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
		padding: 0.6rem 0.75rem;
		font-size: 0.7rem;
	}
	.matrix-legend.strip {
		flex-direction: row;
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
</style>
