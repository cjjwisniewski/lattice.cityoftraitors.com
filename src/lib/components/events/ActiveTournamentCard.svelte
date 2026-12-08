<script lang="ts">
	import Icon from '$lib/components/brand/Icon.svelte';
	import { openQuickLogModal } from '$lib/stores/app';
	import type {
		MajorEventRecord,
		MatchRecord,
		MetagameEntry,
		PilotDecklist,
		TournamentRecord
	} from '$lib/types/lattice';
	import { formatPct } from '$lib/utils/metrics';
	import {
		eventTypeLabel,
		resolveMajorEventName,
		resolveTournamentDeckDisplay
	} from '$lib/utils/tournaments';

	export let tournament: TournamentRecord;
	export let matches: MatchRecord[];
	export let decklists: PilotDecklist[];
	export let metaEntries: MetagameEntry[];
	export let majorEvents: MajorEventRecord[];
	export let inDemo: boolean;
	export let onToggleStatus: (trn: TournamentRecord) => void | Promise<void>;

	$: attached = matches.filter((m) => m.tournament_id === tournament.tournament_id);
	$: deckInfo = resolveTournamentDeckDisplay(tournament, attached, decklists, metaEntries);
</script>

<section class="surface-card active-banner">
	<div class="active-info">
		<div class="active-badges">
			<span class="live-pill mono">LIVE EVENT</span>
			<span class="type-pill mono">{eventTypeLabel(tournament.event_type)}</span>
			{#if tournament.major_event_id}
				<span class="crew-pill mono">
					<Icon name="users" />
					Crew: {resolveMajorEventName(tournament.major_event_id, majorEvents)}
				</span>
			{/if}
			{#if deckInfo}
				<span class="deck-pill mono" class:versioned={deckInfo.isVersioned}>
					<Icon name="layer-group" />
					{deckInfo.label}{deckInfo.inferred ? ' (from rounds)' : ''}
				</span>
			{/if}
			{#if tournament.location}
				<span class="loc-pill">{tournament.location}</span>
			{/if}
		</div>
		<h2>{tournament.name}</h2>
		<div class="active-stats mono">
			<span>
				Record: <strong
					>{tournament.stats.wins}-{tournament.stats.losses}{tournament.stats.draws
						? `-${tournament.stats.draws}`
						: ''}</strong
				>
			</span>
			<span>·</span>
			<span>Win %: <strong>{formatPct(tournament.stats.win_rate)}</strong></span>
			<span>·</span>
			<span>{tournament.stats.total_matches} rounds logged</span>
		</div>
	</div>

	<div class="active-actions">
		<button
			type="button"
			class="btn-pri"
			on:click={() =>
				openQuickLogModal({
					pilotSlug: tournament.pilot_archetype_slug || undefined,
					tournamentId: tournament.tournament_id,
					isDemo: inDemo
				})}
		>
			<Icon name="plus" />
			<span>Log Round</span>
		</button>
		<a
			href="{inDemo ? '/demo' : '/'}?tournament={encodeURIComponent(tournament.tournament_id)}"
			class="btn-sec"
		>
			<Icon name="table-cells" />
			<span>View Lattice</span>
		</a>
		{#if tournament.major_event_id}
			<a
				href="{inDemo ? '/demo' : '/'}?major_event={encodeURIComponent(
					tournament.major_event_id
				)}&scope=community"
				class="btn-sec"
			>
				<Icon name="users" />
				<span>Crew Lattice</span>
			</a>
		{/if}
		<button type="button" class="btn-sec" on:click={() => onToggleStatus(tournament)}>
			End Tournament
		</button>
	</div>
</section>

<style>
	.active-banner {
		padding: 1rem 1.15rem;
		margin-bottom: 1rem;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		flex-wrap: wrap;
	}
	.active-badges {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		flex-wrap: wrap;
		margin-bottom: 0.35rem;
	}
	.live-pill {
		font-size: 0.68rem;
		font-weight: 700;
		padding: 0.12rem 0.45rem;
		border-radius: var(--radius-xs);
		background: var(--color-success-bg);
		border: 1px solid var(--color-success-border);
		color: var(--color-success);
	}
	.type-pill,
	.deck-pill {
		display: inline-flex;
		align-items: center;
		gap: 0.3rem;
		font-size: 0.68rem;
		padding: 0.12rem 0.42rem;
		border-radius: var(--radius-xs);
		background: var(--color-bg-secondary);
		border: 1px solid var(--color-border);
		color: var(--color-text-muted);
	}
	.deck-pill {
		color: var(--color-text-primary);
		font-weight: 600;
	}
	.deck-pill.versioned {
		background: var(--color-etherium-bg);
		border-color: var(--color-etherium-border);
		color: var(--color-etherium);
	}
	.crew-pill {
		display: inline-flex;
		align-items: center;
		gap: 0.3rem;
		font-size: 0.68rem;
		font-weight: 600;
		padding: 0.12rem 0.42rem;
		border-radius: var(--radius-xs);
		background: var(--color-primary-alpha);
		border: 1px solid var(--color-primary-border);
		color: var(--color-primary);
	}
	.loc-pill {
		font-size: 0.74rem;
		color: var(--color-text-secondary);
	}
	.active-info h2 {
		margin: 0;
		font-size: 1.08rem;
	}
	.active-stats {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin-top: 0.3rem;
		font-size: 0.82rem;
		color: var(--color-text-secondary);
	}
	.active-actions {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		flex-wrap: wrap;
	}
	@media (max-width: 640px) {
		.active-banner {
			padding: 0.9rem;
			flex-direction: column;
			align-items: stretch;
			gap: 0.75rem;
		}
		.active-stats {
			flex-wrap: wrap;
			gap: 0.3rem 0.5rem;
		}
		.active-actions {
			width: 100%;
		}
		.active-actions :global(.btn-pri),
		.active-actions :global(.btn-sec) {
			flex: 1 1 130px;
			height: 40px;
		}
	}
</style>
