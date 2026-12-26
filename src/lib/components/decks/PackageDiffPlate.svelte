<script lang="ts">
	import type { PackageDiff } from '$lib/types/lattice';

	export let diff: PackageDiff;
	export let title = 'Package Diff vs Parent';
</script>

<div class="diff-plate" class:package={diff.is_package}>
	<div class="diff-head">
		<div class="diff-left">
			{#if diff.is_package}
				<span class="pkg-tag mono">PACKAGE</span>
			{/if}
			<span class="diff-title">{title}</span>
		</div>
		<span class="pkg-id mono">{diff.package_id}</span>
	</div>

	{#if diff.changed_cards.length === 0}
		<p class="no-diff">No card changes from parent version.</p>
	{:else}
		<div class="diff-chips mono">
			{#each Object.entries(diff.added.main) as [card, qty]}
				<span class="chip add">+{qty} {card}</span>
			{/each}
			{#each Object.entries(diff.removed.main) as [card, qty]}
				<span class="chip rem">-{qty} {card}</span>
			{/each}
			{#each Object.entries(diff.added.side) as [card, qty]}
				<span class="chip add">+{qty} {card} (SB)</span>
			{/each}
			{#each Object.entries(diff.removed.side) as [card, qty]}
				<span class="chip rem">-{qty} {card} (SB)</span>
			{/each}
		</div>
	{/if}
</div>

<style>
	.diff-plate {
		padding: 0.7rem 0.85rem;
		border-radius: var(--radius-sm);
		background: var(--color-bg-secondary);
		border: 1px solid var(--color-border);
	}
	.diff-plate.package {
		background: var(--color-etherium-bg);
		border-color: var(--color-etherium-border);
	}
	.diff-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		flex-wrap: wrap;
		margin-bottom: 0.45rem;
	}
	.diff-left {
		display: flex;
		align-items: center;
		gap: 0.45rem;
	}
	.pkg-tag {
		font-size: 0.6875rem;
		font-weight: 700;
		padding: 0.08rem 0.35rem;
		border-radius: var(--radius-xs);
		border: 1px solid var(--color-etherium-border);
		color: var(--color-etherium);
	}
	.diff-title {
		font-size: 0.84rem;
		font-weight: 600;
	}
	.pkg-id {
		font-size: 0.72rem;
		color: var(--color-text-muted);
	}
	.no-diff {
		margin: 0;
		font-size: 0.8rem;
		color: var(--color-text-muted);
	}
	.diff-chips {
		display: flex;
		flex-wrap: wrap;
		gap: 0.35rem;
		font-size: 0.76rem;
	}
	.chip {
		padding: 0.15rem 0.45rem;
		border-radius: var(--radius-xs);
		font-weight: 600;
	}
	.chip.add {
		background: var(--color-success-bg);
		color: var(--color-success);
	}
	.chip.rem {
		background: var(--color-error-bg);
		color: var(--color-error);
	}
</style>
