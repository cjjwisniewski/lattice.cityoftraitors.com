<script lang="ts">
	import Icon from '$lib/components/brand/Icon.svelte';
	import type { PilotDecklist } from '$lib/types/lattice';

	export let decklists: PilotDecklist[] = [];
	export let selectedId: string | null = null;
	export let onSelect: (id: string) => void;
	export let onOpenImport: () => void;
	export let readOnly = false;

	$: grouped = decklists.reduce<Record<string, PilotDecklist[]>>((acc, dl) => {
		if (!acc[dl.archetype_slug]) acc[dl.archetype_slug] = [];
		acc[dl.archetype_slug].push(dl);
		return acc;
	}, {});
</script>

<aside class="rail surface-card" aria-label="Decklist versions">
	<div class="rail-head">
		<span class="rail-title">Pilot Decks</span>
		{#if !readOnly}
			<button type="button" class="import-btn" on:click={onOpenImport}>
				<Icon name="plus" />
				<span>Import 75</span>
			</button>
		{/if}
	</div>

	{#if decklists.length === 0}
		<p class="rail-empty">No decklists saved for this format yet.</p>
	{:else}
		<div class="group-list">
			{#each Object.entries(grouped) as [slug, items] (slug)}
				<div class="arch-group">
					<div class="group-hdr mono">{slug} ({items.length})</div>
					{#each items as dl (dl.decklist_id)}
						<button
							type="button"
							class="ver-row"
							class:selected={selectedId === dl.decklist_id}
							on:click={() => onSelect(dl.decklist_id)}
						>
							<span class="ver-label">{dl.version_label}</span>
							{#if dl.is_active}
								<span class="active-stamp mono">ACTIVE</span>
							{/if}
						</button>
					{/each}
				</div>
			{/each}
		</div>
	{/if}
</aside>

<style>
	.rail {
		padding: 0.75rem;
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}
	.rail-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		padding-bottom: 0.55rem;
		border-bottom: 1px solid var(--color-border-light);
	}
	.rail-title {
		font-size: 0.9rem;
		font-weight: 700;
	}
	.import-btn {
		height: 30px;
		padding: 0 0.65rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--color-primary);
		background: var(--color-primary);
		color: var(--color-text-on-primary);
		font-size: 0.78rem;
		font-weight: 600;
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		cursor: pointer;
	}
	.rail-empty {
		margin: 0;
		font-size: 0.82rem;
		color: var(--color-text-muted);
	}
	.group-list {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}
	.group-hdr {
		font-size: 0.72rem;
		text-transform: uppercase;
		color: var(--color-text-muted);
		margin-bottom: 0.3rem;
		letter-spacing: 0.04em;
	}
	.ver-row {
		width: 100%;
		padding: 0.45rem 0.55rem;
		border-radius: var(--radius-xs);
		border: 1px solid transparent;
		background: transparent;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.4rem;
		font-size: 0.83rem;
		text-align: left;
		cursor: pointer;
	}
	.ver-row:hover {
		background: var(--color-bg-hover);
	}
	.ver-row.selected {
		background: var(--color-primary-alpha);
		border-color: var(--color-primary);
		color: var(--color-primary);
		font-weight: 600;
	}
	.active-stamp {
		font-size: 0.64rem;
		padding: 0.08rem 0.35rem;
		border-radius: var(--radius-xs);
		background: var(--color-etherium-bg);
		border: 1px solid var(--color-etherium-border);
		color: var(--color-etherium);
	}
</style>
