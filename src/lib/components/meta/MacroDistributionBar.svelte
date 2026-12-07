<script lang="ts">
	import type { MacroArchetype } from '$lib/types/lattice';

	export let breakdown: Record<MacroArchetype, number> = { aggro: 0, control: 0, combo: 0 };

	$: total = Math.max(
		1,
		(breakdown.aggro || 0) + (breakdown.control || 0) + (breakdown.combo || 0)
	);
	$: aggroW = ((breakdown.aggro || 0) / total) * 100;
	$: controlW = ((breakdown.control || 0) / total) * 100;
	$: comboW = ((breakdown.combo || 0) / total) * 100;
</script>

<div class="macro-bar-card surface-card">
	<div class="bar-track" aria-label="Macro archetype distribution">
		<div class="seg aggro" style="width: {aggroW.toFixed(1)}%"></div>
		<div class="seg control" style="width: {controlW.toFixed(1)}%"></div>
		<div class="seg combo" style="width: {comboW.toFixed(1)}%"></div>
	</div>
	<div class="bar-labels mono">
		<span class="lbl"
			><span class="dot aggro"></span> AGGRO {(breakdown.aggro || 0).toFixed(1)}%</span
		>
		<span class="lbl"
			><span class="dot control"></span> CONTROL {(breakdown.control || 0).toFixed(1)}%</span
		>
		<span class="lbl"
			><span class="dot combo"></span> COMBO {(breakdown.combo || 0).toFixed(1)}%</span
		>
	</div>
</div>

<style>
	.macro-bar-card {
		padding: 0.75rem 0.95rem;
		margin-bottom: 0.85rem;
	}
	.bar-track {
		height: 10px;
		border-radius: var(--radius-xs);
		overflow: hidden;
		display: flex;
		background: var(--color-bg-secondary);
	}
	.seg.aggro,
	.dot.aggro {
		background: var(--color-error);
	}
	.seg.control,
	.dot.control {
		background: var(--color-control);
	}
	.seg.combo,
	.dot.combo {
		background: var(--color-etherium);
	}
	.bar-labels {
		display: flex;
		gap: 1rem;
		flex-wrap: wrap;
		margin-top: 0.45rem;
		font-size: 0.74rem;
		color: var(--color-text-secondary);
	}
	.lbl {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
	}
	.dot {
		width: 8px;
		height: 8px;
		border-radius: var(--radius-xs);
	}
</style>
