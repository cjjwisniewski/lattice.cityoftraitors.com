<script lang="ts">
	import Icon from '$lib/components/brand/Icon.svelte';
	import type { MetagameEntry } from '$lib/types/lattice';

	export let entries: MetagameEntry[] = [];
	export let trendBySlug: Record<string, number> = {};
	let expandedSlug: string | null = null;

	$: hasTrend = Object.keys(trendBySlug).length > 0;

	$: maxShare = Math.max(1, ...entries.map((e) => e.meta_share_pct || 0));

	function toggle(slug: string) {
		expandedSlug = expandedSlug === slug ? null : slug;
	}

	function handleRowKeydown(e: KeyboardEvent, slug: string) {
		if (e.key === 'Enter' || e.key === ' ') {
			e.preventDefault();
			toggle(slug);
		}
	}
</script>

<div class="meta-shell surface-card">
	<table class="meta-table">
		<thead>
			<tr>
				<th>#</th>
				<th>Archetype</th>
				<th>Macro</th>
				<th>Meta Share</th>
				{#if hasTrend}
					<th title="2-week share minus 2-month share">2w Trend</th>
				{/if}
				<th>Decks</th>
				<th>Staples</th>
			</tr>
		</thead>
		<tbody>
			{#each entries as entry, idx (entry.archetype_slug)}
				<tr
					class="main-row"
					tabindex="0"
					aria-expanded={expandedSlug === entry.archetype_slug}
					on:click={() => toggle(entry.archetype_slug)}
					on:keydown={(e) => handleRowKeydown(e, entry.archetype_slug)}
				>
					<td class="mono rank">{idx + 1}</td>
					<td class="name">
						<span class="name-row">
							<Icon
								name={expandedSlug === entry.archetype_slug ? 'chevron-down' : 'chevron-right'}
								className="chev"
							/>
							<span>{entry.canonical_name}</span>
						</span>
					</td>
					<td>
						<span class="macro-badge macro-{entry.macro_archetype}">
							{entry.macro_archetype}
						</span>
					</td>
					<td class="share-col">
						<div class="share-wrap">
							<span class="mono">{entry.meta_share_pct.toFixed(1)}%</span>
							<div class="share-bar">
								<div
									class="share-fill"
									style="width: {Math.round((entry.meta_share_pct / maxShare) * 100)}%"
								></div>
							</div>
						</div>
					</td>
					{#if hasTrend}
						{@const delta = trendBySlug[entry.archetype_slug] ?? 0}
						<td class="mono trend-cell">
							{#if delta >= 0.3}
								<span class="trend-up">▲ +{delta.toFixed(1)}%</span>
							{:else if delta <= -0.3}
								<span class="trend-down">▼ {delta.toFixed(1)}%</span>
							{:else}
								<span class="trend-flat">0.0%</span>
							{/if}
						</td>
					{/if}
					<td class="mono">{entry.deck_count}</td>
					<td class="mono">{entry.card_inclusions.length}</td>
				</tr>

				{#if expandedSlug === entry.archetype_slug}
					<tr class="expand-row">
						<td colspan={hasTrend ? 7 : 6}>
							<div class="staples-plate">
								{#if entry.card_inclusions.length === 0}
									<p class="muted">No parsed tournament lists for this archetype yet.</p>
								{:else}
									<div class="staples-grid">
										{#each entry.card_inclusions as inc}
											<div class="staple-item">
												<span class="st-name">{inc.card}</span>
												<span class="mono st-val">
													{inc.inclusion_pct.toFixed(0)}% · {inc.avg_copies.toFixed(1)}x
												</span>
											</div>
										{/each}
									</div>
								{/if}
							</div>
						</td>
					</tr>
				{/if}
			{/each}
		</tbody>
	</table>
</div>

<style>
	.meta-shell {
		overflow-x: auto;
	}
	.meta-table {
		width: 100%;
		border-collapse: collapse;
	}
	th {
		text-align: left;
		padding: 0.6rem 0.85rem;
		font-size: 0.74rem;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		color: var(--color-text-secondary);
		background: var(--color-bg-secondary);
		border-bottom: 1px solid var(--color-border);
	}
	td {
		padding: 0.6rem 0.85rem;
		border-bottom: 1px solid var(--color-border-light);
		font-size: 0.86rem;
	}
	.main-row {
		cursor: pointer;
	}
	.main-row:hover {
		background: var(--color-bg-hover);
	}
	.rank {
		color: var(--color-text-muted);
		width: 2.2rem;
	}
	.name {
		font-weight: 600;
	}
	.name-row {
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
	}
	.name-row :global(.chev) {
		font-size: 0.78rem;
		color: var(--color-text-muted);
	}
	.share-wrap {
		display: flex;
		align-items: center;
		gap: 0.55rem;
	}
	.share-bar {
		flex: 1;
		max-width: 140px;
		height: 6px;
		background: var(--color-bg-secondary);
		border-radius: var(--radius-xs);
		overflow: hidden;
	}
	.share-fill {
		height: 100%;
		background: var(--color-primary);
	}
	.trend-cell {
		font-size: 0.78rem;
		white-space: nowrap;
	}
	.trend-up {
		color: var(--color-success);
		font-weight: 600;
	}
	.trend-down {
		color: var(--color-error);
		font-weight: 600;
	}
	.trend-flat {
		color: var(--color-text-muted);
	}
	.expand-row td {
		background: var(--color-bg-secondary);
	}
	.staples-plate {
		padding: 0.15rem 0;
	}
	.staples-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
		gap: 0.45rem;
	}
	.staple-item {
		display: flex;
		justify-content: space-between;
		gap: 0.5rem;
		font-size: 0.8rem;
		padding: 0.3rem 0.5rem;
		background: var(--color-bg-elevated);
		border-radius: var(--radius-xs);
		border: 1px solid var(--color-border-light);
	}
	.st-val {
		color: var(--color-primary);
		font-size: 0.76rem;
	}
	.muted {
		margin: 0;
		font-size: 0.8rem;
		color: var(--color-text-muted);
	}
	@media (max-width: 640px) {
		th,
		td {
			padding: 0.5rem;
			font-size: 0.8rem;
		}
		th:nth-child(5),
		td:nth-child(5),
		th:nth-child(6),
		td:nth-child(6) {
			display: none;
		}
	}
	@media (max-width: 460px) {
		.share-bar {
			display: none;
		}
	}
</style>
