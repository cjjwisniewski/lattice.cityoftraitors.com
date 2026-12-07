<script lang="ts">
	import type {
		FormatId,
		MajorEventRecord,
		MatchRecord,
		MetagameEntry,
		PilotDecklist,
		TournamentRecord
	} from '$lib/types/lattice';
	import { formatLabel } from '$lib/stores/app';
	import { formatPct } from '$lib/utils/metrics';
	import {
		eventTypeLabel,
		resolveMajorEventName,
		resolveTournamentDeckDisplay
	} from '$lib/utils/tournaments';

	export let tournament: TournamentRecord;
	export let assignedMatches: MatchRecord[];
	export let unassignedMatches: MatchRecord[];
	export let decklists: PilotDecklist[];
	export let metaEntries: MetagameEntry[];
	export let majorEvents: MajorEventRecord[];
	export let archetypeOptions: Array<{ slug: string; label: string }>;
	export let currentFormat: FormatId;
	export let inDemo: boolean;
	export let copied: boolean;
	export let savingDeck: boolean;
	export let editingDeck: boolean;
	export let expandedAssign: boolean;
	export let confirmingDelete: boolean;

	export let onCopyMarkdown: (trn: TournamentRecord) => void;
	export let onToggleDeckEditor: (trn: TournamentRecord) => void;
	export let onSaveDeck: (
		trn: TournamentRecord,
		payload: { archetypeSlug: string; decklistId: string; majorEventId: string }
	) => void | Promise<void>;
	export let onToggleAssign: (trnId: string) => void;
	export let onToggleStatus: (trn: TournamentRecord) => void;
	export let onRequestDelete: (trnId: string | null) => void;
	export let onConfirmDelete: (trn: TournamentRecord) => void;
	export let onAttachMatch: (trn: TournamentRecord, matchId: string) => void;
	export let onDetachMatch: (trn: TournamentRecord, matchId: string) => void;

	let editDeckArchetypeSlug = '';
	let editDecklistId = '';
	let editMajorEventId = '';
	let wasEditing = false;

	$: if (editingDeck && !wasEditing) {
		editDeckArchetypeSlug = tournament.pilot_archetype_slug || '';
		editDecklistId = tournament.pilot_decklist_id || '';
		editMajorEventId = tournament.major_event_id || '';
	}
	$: wasEditing = editingDeck;

	$: deckInfo = resolveTournamentDeckDisplay(tournament, assignedMatches, decklists, metaEntries);
	$: opponentNameMap = new Map(archetypeOptions.map((a) => [a.slug, a.label]));
	function opponentLabel(slug: string): string {
		return opponentNameMap.get(slug) ?? slug;
	}
	$: editDecklistOptions = editDeckArchetypeSlug
		? decklists.filter((d) => d.archetype_slug === editDeckArchetypeSlug)
		: decklists;

	function handleEditArchetypeChange() {
		if (!editDeckArchetypeSlug) {
			editDecklistId = '';
			return;
		}
		const stillValid = decklists.some(
			(d) => d.decklist_id === editDecklistId && d.archetype_slug === editDeckArchetypeSlug
		);
		if (!stillValid) {
			const matchDl =
				decklists.find((d) => d.archetype_slug === editDeckArchetypeSlug && d.is_active) ??
				decklists.find((d) => d.archetype_slug === editDeckArchetypeSlug) ??
				null;
			editDecklistId = matchDl?.decklist_id ?? '';
		}
	}

	function handleEditDecklistChange() {
		if (!editDecklistId) return;
		const dl = decklists.find((d) => d.decklist_id === editDecklistId);
		if (dl) {
			editDeckArchetypeSlug = dl.archetype_slug;
		}
	}
</script>

<article class="surface-card trn-card">
	<div class="trn-head">
		<div>
			<div class="trn-badges">
				<span class="status-pill mono" class:live={tournament.status === 'active'}>
					{tournament.status === 'active' ? 'LIVE' : 'COMPLETED'}
				</span>
				{#if deckInfo}
					<span class="deck-pill mono" class:versioned={deckInfo.isVersioned}>
						<i class="fa-solid fa-layer-group" aria-hidden="true"></i>
						{deckInfo.label}{deckInfo.inferred ? ' (from rounds)' : ''}
					</span>
				{/if}
				{#if tournament.major_event_id}
					<span class="crew-pill mono">
						<i class="fa-solid fa-users" aria-hidden="true"></i>
						Crew: {resolveMajorEventName(tournament.major_event_id, majorEvents)}
					</span>
				{/if}
				<span class="trn-inline-meta mono">
					{eventTypeLabel(tournament.event_type)}
					{#if tournament.event_date} · {tournament.event_date}{/if}
					{#if tournament.location} · {tournament.location}{/if}
				</span>
			</div>
			<h3>{tournament.name}</h3>
		</div>

		<div class="trn-record mono">
			<span class="rec-score">
				{tournament.stats.wins}-{tournament.stats.losses}{tournament.stats.draws
					? `-${tournament.stats.draws}`
					: ''}
			</span>
			<span class="rec-pct">{formatPct(tournament.stats.win_rate)}</span>
		</div>
	</div>

	{#if tournament.notes}
		<p class="trn-notes">{tournament.notes}</p>
	{/if}

	<div class="trn-actions">
		<a
			href="{inDemo ? '/demo' : '/'}?tournament={encodeURIComponent(tournament.tournament_id)}"
			class="btn-sm"
		>
			<i class="fa-solid fa-table-cells" aria-hidden="true"></i>
			<span>View Lattice</span>
		</a>
		{#if tournament.major_event_id}
			<a
				href="{inDemo ? '/demo' : '/'}?major_event={encodeURIComponent(
					tournament.major_event_id
				)}&scope=community"
				class="btn-sm"
			>
				<i class="fa-solid fa-users" aria-hidden="true"></i>
				<span>Crew Lattice</span>
			</a>
		{/if}
		<button type="button" class="btn-sm" on:click={() => onCopyMarkdown(tournament)}>
			<i class={copied ? 'fa-solid fa-check' : 'fa-solid fa-copy'} aria-hidden="true"></i>
			<span>{copied ? 'Copied' : 'Copy Markdown'}</span>
		</button>
		<button type="button" class="btn-sm" on:click={() => onToggleDeckEditor(tournament)}>
			<i class="fa-solid fa-layer-group" aria-hidden="true"></i>
			<span>{deckInfo ? 'Edit Deck' : 'Set Deck'}</span>
		</button>
		<button type="button" class="btn-sm" on:click={() => onToggleAssign(tournament.tournament_id)}>
			<i class="fa-solid fa-link" aria-hidden="true"></i>
			<span>Assign Matches ({assignedMatches.length})</span>
		</button>
		<button type="button" class="btn-sm" on:click={() => onToggleStatus(tournament)}>
			{tournament.status === 'active' ? 'Complete' : 'Reopen'}
		</button>
		{#if confirmingDelete}
			<button type="button" class="btn-sm danger" on:click={() => onConfirmDelete(tournament)}>
				Confirm Delete
			</button>
			<button type="button" class="btn-sm" on:click={() => onRequestDelete(null)}> Cancel </button>
		{:else}
			<button
				type="button"
				class="btn-sm danger"
				on:click={() => onRequestDelete(tournament.tournament_id)}
				title="Delete event (logged matches are preserved)"
				aria-label="Delete event"
			>
				<i class="fa-solid fa-trash" aria-hidden="true"></i>
			</button>
		{/if}
	</div>

	{#if editingDeck}
		<div class="deck-edit-panel">
			<div class="row-2">
				<label class="field">
					<span class="lbl">Deck / Archetype</span>
					<select
						class="inp"
						bind:value={editDeckArchetypeSlug}
						on:change={handleEditArchetypeChange}
					>
						<option value="">Unspecified</option>
						{#each archetypeOptions as arch (arch.slug)}
							<option value={arch.slug}>{arch.label}</option>
						{/each}
					</select>
				</label>
				<label class="field">
					<span class="lbl">75-Card Build</span>
					<select class="inp" bind:value={editDecklistId} on:change={handleEditDecklistChange}>
						<option value="">Any / Archetype Only</option>
						{#each editDecklistOptions as dl (dl.decklist_id)}
							<option value={dl.decklist_id}>
								{dl.version_label}{dl.is_active ? ' (Active)' : ''}
							</option>
						{/each}
					</select>
				</label>
			</div>
			{#if majorEvents.length > 0}
				<label class="field">
					<span class="lbl">Major Event (Crew Tag)</span>
					<select class="inp" bind:value={editMajorEventId}>
						<option value="">Personal event only</option>
						{#each majorEvents as me (me.major_event_id)}
							<option value={me.major_event_id}>
								{me.name}{me.event_date ? ` (${me.event_date})` : ''}
							</option>
						{/each}
					</select>
				</label>
			{/if}
			<div class="deck-edit-actions">
				<button type="button" class="btn-sm" on:click={() => onToggleDeckEditor(tournament)}>
					Cancel
				</button>
				<button
					type="button"
					class="btn-sm primary"
					disabled={savingDeck}
					on:click={() =>
						onSaveDeck(tournament, {
							archetypeSlug: editDeckArchetypeSlug,
							decklistId: editDecklistId,
							majorEventId: editMajorEventId
						})}
				>
					{savingDeck ? 'Saving…' : 'Save Changes'}
				</button>
			</div>
		</div>
	{/if}

	{#if expandedAssign}
		<div class="assign-panel">
			<div class="assign-col">
				<h4>Attached Rounds ({assignedMatches.length})</h4>
				{#if assignedMatches.length === 0}
					<p class="muted-sm">No rounds attached yet.</p>
				{:else}
					<ul class="match-mini-list">
						{#each assignedMatches as m (m.match_id)}
							<li>
								<span class="mono">
									{m.round_number ? `Rd ${m.round_number} · ` : ''}
									{m.games_won}-{m.games_lost}{m.draws ? `-${m.draws}` : ''} vs {opponentLabel(m.opponent_archetype_slug)}
								</span>
								<button
									type="button"
									class="mini-btn"
									on:click={() => onDetachMatch(tournament, m.match_id)}
								>
									Detach
								</button>
							</li>
						{/each}
					</ul>
				{/if}
			</div>

			<div class="assign-col">
				<h4>Unassigned Matches ({unassignedMatches.length})</h4>
				{#if unassignedMatches.length === 0}
					<p class="muted-sm">
						All logged {formatLabel(currentFormat)} matches are already assigned.
					</p>
				{:else}
					<ul class="match-mini-list">
						{#each unassignedMatches.slice(0, 12) as m (m.match_id)}
							<li>
								<span class="mono">
									{m.played_utc.slice(0, 10)} · {m.games_won}-{m.games_lost} vs {opponentLabel(m.opponent_archetype_slug)}
								</span>
								<button
									type="button"
									class="mini-btn add"
									on:click={() => onAttachMatch(tournament, m.match_id)}
								>
									+ Attach
								</button>
							</li>
						{/each}
					</ul>
				{/if}
			</div>
		</div>
	{/if}
</article>

<style>
	.trn-card {
		padding: 0.95rem 1.05rem;
		display: flex;
		flex-direction: column;
		gap: 0.65rem;
	}
	.trn-head {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 0.75rem;
	}
	.trn-badges {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		flex-wrap: wrap;
		margin-bottom: 0.35rem;
	}
	.status-pill {
		font-size: 0.68rem;
		font-weight: 700;
		padding: 0.12rem 0.45rem;
		border-radius: var(--radius-xs);
		background: var(--color-bg-secondary);
		border: 1px solid var(--color-border);
		color: var(--color-text-secondary);
	}
	.status-pill.live {
		background: var(--color-success-bg);
		border-color: var(--color-success-border);
		color: var(--color-success);
	}
	.deck-pill {
		display: inline-flex;
		align-items: center;
		gap: 0.3rem;
		font-size: 0.68rem;
		padding: 0.12rem 0.42rem;
		border-radius: var(--radius-xs);
		background: var(--color-bg-secondary);
		border: 1px solid var(--color-border);
		color: var(--color-text-primary);
		font-weight: 600;
	}
	.trn-inline-meta {
		font-size: 0.72rem;
		color: var(--color-text-muted);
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
		border: 1px solid var(--color-primary);
		color: var(--color-primary);
	}
	.trn-head h3 {
		margin: 0;
		font-size: 1.08rem;
	}
	.trn-record {
		display: flex;
		flex-direction: column;
		align-items: flex-end;
	}
	.rec-score {
		font-size: 1.05rem;
		font-weight: 700;
		color: var(--color-text-primary);
	}
	.rec-pct {
		font-size: 0.76rem;
		color: var(--color-text-muted);
	}
	.trn-notes {
		margin: 0;
		font-size: 0.83rem;
		color: var(--color-text-secondary);
	}
	.trn-actions {
		display: flex;
		align-items: center;
		gap: 0.45rem;
		flex-wrap: wrap;
	}
	.deck-edit-panel {
		margin-top: 0.25rem;
		padding-top: 0.75rem;
		border-top: 1px solid var(--color-border);
		display: flex;
		flex-direction: column;
		gap: 0.6rem;
	}
	.row-2 {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		align-items: end;
		gap: 0.6rem;
	}
	.field {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		min-width: 0;
	}
	.lbl {
		font-size: 0.74rem;
		font-weight: 600;
		color: var(--color-text-secondary);
		text-transform: uppercase;
		letter-spacing: 0.04em;
	}
	.inp {
		width: 100%;
		min-width: 0;
		height: 36px;
		box-sizing: border-box;
		padding: 0.45rem 0.65rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--color-border);
		background: var(--color-bg-secondary);
		color: var(--color-text-primary);
		font-size: 0.85rem;
	}
	.deck-edit-actions {
		display: flex;
		justify-content: flex-end;
		gap: 0.45rem;
	}
	.assign-panel {
		margin-top: 0.35rem;
		padding-top: 0.75rem;
		border-top: 1px solid var(--color-border);
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 0.85rem;
	}
	.assign-col h4 {
		margin: 0 0 0.45rem;
		font-size: 0.78rem;
		text-transform: uppercase;
		color: var(--color-text-secondary);
		letter-spacing: 0.04em;
	}
	.match-mini-list {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
		font-size: 0.78rem;
	}
	.match-mini-list li {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		padding: 0.32rem 0.5rem;
		border-radius: var(--radius-xs);
		background: var(--color-bg-secondary);
		border: 1px solid var(--color-border-light);
	}
	.mini-btn {
		border: 1px solid var(--color-border);
		background: var(--color-bg-elevated);
		color: var(--color-text-secondary);
		font-size: 0.72rem;
		font-weight: 600;
		padding: 0.18rem 0.48rem;
		border-radius: var(--radius-xs);
		cursor: pointer;
	}
	.mini-btn.add {
		border-color: var(--color-primary);
		color: var(--color-primary);
	}
	.muted-sm {
		margin: 0;
		font-size: 0.78rem;
		color: var(--color-text-muted);
	}
	.btn-sm {
		border-radius: var(--radius-sm);
		font-weight: 600;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.4rem;
		cursor: pointer;
		text-decoration: none;
		height: 30px;
		padding: 0 0.6rem;
		font-size: 0.76rem;
		border: 1px solid var(--color-border);
		background: var(--color-bg-secondary);
		color: var(--color-text-primary);
	}
	.btn-sm.primary {
		border-color: var(--color-primary);
		background: var(--color-primary);
		color: var(--color-text-on-primary);
	}
	.btn-sm.danger {
		border-color: var(--color-error-border);
		background: var(--color-error-bg);
		color: var(--color-error);
	}
	@media (max-width: 960px) {
		.assign-panel,
		.row-2 {
			grid-template-columns: 1fr;
		}
	}
	@media (max-width: 640px) {
		.trn-head {
			flex-direction: column;
			gap: 0.45rem;
		}
		.trn-record {
			flex-direction: row;
			align-items: baseline;
			gap: 0.5rem;
		}
		.btn-sm {
			min-height: 34px;
		}
		.inp {
			font-size: 16px;
		}
	}
</style>
