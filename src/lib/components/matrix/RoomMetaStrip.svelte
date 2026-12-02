<script lang="ts">
	import type { RoomMetaSummary } from '$lib/types/lattice';

	export let roomMeta: RoomMetaSummary;
</script>

<section class="room-meta-strip surface-card" aria-label="Observed room metagame">
	<div class="rm-head">
		<div class="rm-title-wrap">
			<span class="rm-kicker mono">CREW ROOM</span>
			<strong class="rm-title">{roomMeta.name}</strong>
			{#if roomMeta.event_date || roomMeta.location}
				<span class="rm-sub mono">
					{[roomMeta.event_date, roomMeta.location].filter(Boolean).join(' · ')}
				</span>
			{/if}
		</div>
		<div class="rm-counts mono">
			<span><strong>{roomMeta.total_matches}</strong> crew rounds</span>
			<span aria-hidden="true">·</span>
			<span><strong>{roomMeta.unique_pilots}</strong> pilots</span>
		</div>
	</div>

	{#if roomMeta.opponent_breakdown.length > 0}
		<div class="rm-grid">
			{#each roomMeta.opponent_breakdown as entry (entry.archetype_slug)}
				<div class="rm-chip">
					<span class="rm-deck">{entry.canonical_name}</span>
					<span class="rm-pct mono">{entry.share_pct.toFixed(1)}% ({entry.count})</span>
				</div>
			{/each}
		</div>
	{:else}
		<p class="rm-empty">No crew rounds tagged to this Major Event yet.</p>
	{/if}
</section>

<style>
	.room-meta-strip {
		padding: 0.75rem 0.95rem;
		margin-bottom: 0.85rem;
		border-left: 3px solid var(--color-etherium);
		display: flex;
		flex-direction: column;
		gap: 0.55rem;
	}
	.rm-head {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 0.75rem;
		flex-wrap: wrap;
	}
	.rm-title-wrap {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		flex-wrap: wrap;
	}
	.rm-kicker {
		font-size: 0.68rem;
		font-weight: 700;
		padding: 0.1rem 0.4rem;
		border-radius: var(--radius-xs);
		background: var(--color-etherium-bg);
		border: 1px solid var(--color-etherium-border);
		color: var(--color-etherium);
		letter-spacing: 0.04em;
	}
	.rm-title {
		font-size: 0.92rem;
		color: var(--color-text-primary);
	}
	.rm-sub {
		font-size: 0.76rem;
		color: var(--color-text-muted);
	}
	.rm-counts {
		display: flex;
		align-items: center;
		gap: 0.45rem;
		font-size: 0.78rem;
		color: var(--color-text-secondary);
	}
	.rm-counts strong {
		color: var(--color-text-primary);
	}
	.rm-grid {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
	}
	.rm-chip {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		padding: 0.2rem 0.52rem;
		border-radius: var(--radius-xs);
		border: 1px solid var(--color-border);
		background: var(--color-bg-secondary);
		font-size: 0.76rem;
	}
	.rm-deck {
		font-weight: 600;
		color: var(--color-text-primary);
	}
	.rm-pct {
		color: var(--color-text-secondary);
	}
	.rm-empty {
		margin: 0;
		font-size: 0.8rem;
		color: var(--color-text-muted);
	}
</style>
