<script lang="ts">
	import { formatLabel } from '$lib/stores/app';
	import type { CanonicalArchetype, FormatId, UnmappedArchetype } from '$lib/types/lattice';

	export let currentFormat: FormatId;
	export let unmapped: UnmappedArchetype[];
	export let canonical: CanonicalArchetype[];
	export let targetSelection: Record<string, string>;
	export let onRefresh: () => void | Promise<void>;
	export let onMap: (u: UnmappedArchetype) => void | Promise<void>;
</script>

<div class="tab-panel">
	<section class="surface-card panel-card">
		<div class="panel-header">
			<div>
				<h2>Unmapped MTGTop8 Archetypes ({formatLabel(currentFormat)})</h2>
				<p class="muted">
					Map newly seen MTGTop8 archetype labels to existing canonical Lattice slugs.
				</p>
			</div>
			<button type="button" class="btn-sec" on:click={onRefresh}>
				Refresh {formatLabel(currentFormat)}
			</button>
		</div>

		{#if unmapped.length === 0}
			<p class="muted">
				No unmapped archetypes awaiting review for {formatLabel(currentFormat)}.
			</p>
		{:else}
			<div class="table-wrap">
				<table class="data-table">
					<thead>
						<tr>
							<th>Raw MTGTop8 Name</th>
							<th>Meta Share</th>
							<th>Macro</th>
							<th>Map to Canonical</th>
							<th></th>
						</tr>
					</thead>
					<tbody>
						{#each unmapped as u (u.row_key)}
							<tr>
								<td><strong>{u.raw_name}</strong></td>
								<td class="mono">{u.meta_share_pct}%</td>
								<td>{u.macro_archetype}</td>
								<td>
									<select
										class="select map-select"
										bind:value={targetSelection[u.row_key]}
										aria-label={`Canonical archetype for ${u.raw_name}`}
									>
										{#each canonical as a (a.slug)}
											<option value={a.slug}>{a.canonical_name}</option>
										{/each}
									</select>
								</td>
								<td>
									<button type="button" class="btn-pri sm" on:click={() => onMap(u)}>
										Map →
									</button>
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		{/if}
	</section>

	<section class="surface-card panel-card">
		<h2>Canonical Archetypes ({canonical.length})</h2>
		<div class="canon-grid">
			{#each canonical as c (c.slug)}
				<div class="canon-pill">
					<span class="c-name">{c.canonical_name}</span>
					<span class="c-meta mono">{c.macro_archetype} · {c.aliases.length} aliases</span>
				</div>
			{/each}
		</div>
	</section>
</div>

<style>
	.muted {
		margin: 0.15rem 0 0;
		font-size: 0.84rem;
		color: var(--color-text-secondary);
	}
	.map-select {
		width: auto;
	}
	.canon-grid {
		display: flex;
		flex-wrap: wrap;
		gap: 0.45rem;
	}
	.canon-pill {
		padding: 0.35rem 0.65rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--color-border);
		background: var(--color-bg-secondary);
		display: flex;
		align-items: center;
		gap: 0.5rem;
		font-size: 0.8rem;
	}
	.c-name {
		font-weight: 600;
	}
	.c-meta {
		font-size: 0.72rem;
		color: var(--color-text-muted);
	}
</style>
