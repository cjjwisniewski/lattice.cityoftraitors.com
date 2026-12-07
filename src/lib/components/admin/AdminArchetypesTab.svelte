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
	<section class="surface-card panel-box">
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
				<table>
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

	<section class="surface-card panel-box">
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
	.tab-panel {
		display: flex;
		flex-direction: column;
		gap: 1.1rem;
	}
	.panel-box {
		padding: 1.15rem;
		display: flex;
		flex-direction: column;
		gap: 0.9rem;
	}
	.panel-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.9rem;
		flex-wrap: wrap;
	}
	.panel-box h2 {
		margin: 0;
		font-size: 1.05rem;
	}
	.muted {
		margin: 0.15rem 0 0;
		font-size: 0.84rem;
		color: var(--color-text-secondary);
	}
	.table-wrap {
		overflow-x: auto;
	}
	table {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.85rem;
	}
	th {
		text-align: left;
		padding: 0.55rem 0.6rem;
		color: var(--color-text-muted);
		font-size: 0.74rem;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		border-bottom: 1px solid var(--color-border);
	}
	td {
		padding: 0.6rem;
		border-bottom: 1px solid var(--color-border-light);
		vertical-align: middle;
	}
	td select {
		height: 36px;
		padding: 0 0.6rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--color-border);
		background: var(--color-bg-secondary);
		color: var(--color-text-primary);
		font-size: 0.84rem;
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
	.btn-pri,
	.btn-sec {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		height: 36px;
		padding: 0 0.9rem;
		border-radius: var(--radius-sm);
		font-size: 0.85rem;
		font-weight: 600;
		cursor: pointer;
	}
	.btn-pri.sm {
		height: 30px;
		padding: 0 0.65rem;
		font-size: 0.78rem;
	}
	.btn-pri {
		border: 1px solid var(--color-primary);
		background: var(--color-primary);
		color: var(--color-text-on-primary);
	}
	.btn-pri:hover {
		background: var(--color-primary-dark);
	}
	.btn-sec {
		border: 1px solid var(--color-border);
		background: var(--color-bg-secondary);
		color: var(--color-text-primary);
	}
	.btn-sec:hover {
		background: var(--color-bg-hover);
		border-color: var(--color-border-hover);
	}
	@media (max-width: 640px) {
		td select {
			font-size: 16px;
		}
	}
</style>
