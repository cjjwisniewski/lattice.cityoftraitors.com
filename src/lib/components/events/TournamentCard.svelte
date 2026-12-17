<script lang="ts">
	import Icon from '$lib/components/brand/Icon.svelte';
	import ConfirmActionButton from '$lib/components/ui/ConfirmActionButton.svelte';
	import type {
		FormatId,
		MajorEventRecord,
		MatchRecord,
		MetagameEntry,
		PilotDecklist,
		TournamentRecord
	} from '$lib/types/lattice';
	import { formatLabel } from '$lib/stores/app';
	import { formatPct, formatRecord } from '$lib/utils/metrics';
	import {
		EVENT_TYPE_OPTIONS,
		eventTypeLabel,
		resolveDecklistForArchetype,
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

	export let onCopyMarkdown: (trn: TournamentRecord) => void;
	export let onToggleDeckEditor: (trn: TournamentRecord) => void;
	export let onSaveDeck: (
		trn: TournamentRecord,
		payload: {
			name: string;
			eventType: MatchRecord['event_type'];
			eventDate: string;
			location: string;
			notes: string;
			archetypeSlug: string;
			decklistId: string;
			majorEventId: string;
		}
	) => void | Promise<void>;
	export let onToggleAssign: (trnId: string) => void;
	export let onToggleStatus: (trn: TournamentRecord) => void;
	export let onConfirmDelete: (trn: TournamentRecord) => void;
	export let onAttachMatch: (trn: TournamentRecord, matchId: string) => void;
	export let onDetachMatch: (trn: TournamentRecord, matchId: string) => void;
	export let onUpdateRound:
		| ((
				matchId: string,
				patch: {
					games_won: number;
					games_lost: number;
					draws: number;
					on_play_g1: boolean | null;
					won_g1: boolean | null;
					round_number: number | null;
					notes: string;
				}
		  ) => Promise<void>)
		| null = null;

	const scorePresets = [
		{ label: '2-0', won: 2, lost: 0, draws: 0 },
		{ label: '2-1', won: 2, lost: 1, draws: 0 },
		{ label: '1-2', won: 1, lost: 2, draws: 0 },
		{ label: '0-2', won: 0, lost: 2, draws: 0 },
		{ label: '1-1-1', won: 1, lost: 1, draws: 1 }
	];

	let editName = '';
	let editEventType: MatchRecord['event_type'] = 'paper_local';
	let editEventDate = '';
	let editLocation = '';
	let editNotes = '';
	let editDeckArchetypeSlug = '';
	let editDecklistId = '';
	let editMajorEventId = '';
	let wasEditing = false;

	let editingRoundId: string | null = null;
	let savingRound = false;
	let rWon = 2;
	let rLost = 0;
	let rDraws = 0;
	let rPlay: boolean | null = null;
	let rWonG1: boolean | null = null;
	let rRound = '';
	let rNotes = '';

	$: if (editingDeck && !wasEditing) {
		editName = tournament.name || '';
		editEventType = tournament.event_type || 'paper_local';
		editEventDate = tournament.event_date || '';
		editLocation = tournament.location || '';
		editNotes = tournament.notes || '';
		editDeckArchetypeSlug = tournament.pilot_archetype_slug || '';
		editDecklistId = tournament.pilot_decklist_id || '';
		editMajorEventId = tournament.major_event_id || '';
	}
	$: wasEditing = editingDeck;

	function startRoundEdit(m: MatchRecord) {
		editingRoundId = m.match_id;
		rWon = m.games_won;
		rLost = m.games_lost;
		rDraws = m.draws;
		rPlay = m.on_play_g1;
		rWonG1 = m.won_g1 ?? null;
		rRound = m.round_number ? String(m.round_number) : '';
		rNotes = m.notes || '';
	}

	async function saveRoundEdit() {
		if (!editingRoundId || !onUpdateRound || savingRound) return;
		savingRound = true;
		try {
			const parsed = parseInt(String(rRound || '').trim(), 10);
			const roundNumber = !isNaN(parsed) && parsed >= 1 && parsed <= 20 ? parsed : null;
			await onUpdateRound(editingRoundId, {
				games_won: rWon,
				games_lost: rLost,
				draws: rDraws,
				on_play_g1: rPlay,
				won_g1: rWon > 0 && rLost === 0 ? true : rLost > 0 && rWon === 0 ? false : rWonG1,
				round_number: roundNumber,
				notes: rNotes.trim()
			});
			editingRoundId = null;
		} finally {
			savingRound = false;
		}
	}

	$: deckInfo = resolveTournamentDeckDisplay(tournament, assignedMatches, decklists, metaEntries);
	$: opponentNameMap = new Map(archetypeOptions.map((a) => [a.slug, a.label]));
	function opponentLabel(slug: string): string {
		return opponentNameMap.get(slug) ?? slug;
	}
	$: editDecklistOptions = editDeckArchetypeSlug
		? decklists.filter((d) => d.archetype_slug === editDeckArchetypeSlug)
		: decklists;

	function handleEditArchetypeChange() {
		editDecklistId = resolveDecklistForArchetype(editDeckArchetypeSlug, editDecklistId, decklists);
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
				<span class="badge {tournament.status === 'active' ? 'badge-success' : 'badge-neutral'}">
					{tournament.status === 'active' ? 'LIVE' : 'COMPLETED'}
				</span>
				{#if deckInfo}
					<span class="badge {deckInfo.isVersioned ? 'badge-etherium' : 'badge-neutral'}">
						<Icon name="layer-group" />
						{deckInfo.label}{deckInfo.inferred ? ' (from rounds)' : ''}
					</span>
				{/if}
				{#if tournament.major_event_id}
					<span class="badge badge-primary">
						<Icon name="users" />
						Crew: {resolveMajorEventName(tournament.major_event_id, majorEvents)}
					</span>
				{/if}
				<span class="trn-inline-meta mono">
					{eventTypeLabel(tournament.event_type)}
					{#if tournament.event_date}
						· {tournament.event_date}{/if}
					{#if tournament.location}
						· {tournament.location}{/if}
				</span>
			</div>
			<h3>{tournament.name}</h3>
		</div>

		<div class="trn-record mono">
			<span class="rec-score">
				{formatRecord(tournament.stats.wins, tournament.stats.losses, tournament.stats.draws)}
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
			class="btn-sec sm"
		>
			<Icon name="table-cells" />
			<span>View Lattice</span>
		</a>
		{#if tournament.major_event_id}
			<a
				href="{inDemo ? '/demo' : '/'}?major_event={encodeURIComponent(
					tournament.major_event_id
				)}&scope=community"
				class="btn-sec sm"
			>
				<Icon name="users" />
				<span>Crew Lattice</span>
			</a>
		{/if}
		<button type="button" class="btn-sec sm" on:click={() => onCopyMarkdown(tournament)}>
			<Icon name={copied ? 'check' : 'copy'} />
			<span>{copied ? 'Copied' : 'Copy Markdown'}</span>
		</button>
		<button type="button" class="btn-sec sm" on:click={() => onToggleDeckEditor(tournament)}>
			<Icon name="pen" />
			<span>Edit Event</span>
		</button>
		<button
			type="button"
			class="btn-sec sm"
			on:click={() => onToggleAssign(tournament.tournament_id)}
		>
			<Icon name="link" />
			<span>Assign Matches ({assignedMatches.length})</span>
		</button>
		<button type="button" class="btn-sec sm" on:click={() => onToggleStatus(tournament)}>
			{tournament.status === 'active' ? 'Complete' : 'Reopen'}
		</button>
		<ConfirmActionButton
			size="sm"
			title="Delete event (logged matches are preserved)"
			ariaLabel="Delete event"
			resetKey={tournament.tournament_id}
			onConfirm={() => onConfirmDelete(tournament)}
		/>
	</div>

	{#if editingDeck}
		<div class="deck-edit-panel">
			<div class="row-2">
				<label class="field">
					<span class="field-label">Event Name</span>
					<input type="text" class="input" bind:value={editName} maxlength="120" />
				</label>
				<label class="field">
					<span class="field-label">Event Type</span>
					<select class="select" bind:value={editEventType}>
						{#each EVENT_TYPE_OPTIONS as opt (opt.value)}
							<option value={opt.value}>{opt.label}</option>
						{/each}
					</select>
				</label>
			</div>
			<div class="row-2">
				<label class="field">
					<span class="field-label">Date</span>
					<input type="date" class="input mono" bind:value={editEventDate} />
				</label>
				<label class="field">
					<span class="field-label">Location</span>
					<input type="text" class="input" bind:value={editLocation} maxlength="120" />
				</label>
			</div>
			<div class="row-2">
				<label class="field">
					<span class="field-label">Deck / Archetype</span>
					<select
						class="select"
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
					<span class="field-label">75-Card Build</span>
					<select class="select" bind:value={editDecklistId} on:change={handleEditDecklistChange}>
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
					<span class="field-label">Major Event (Crew Tag)</span>
					<select class="select" bind:value={editMajorEventId}>
						<option value="">Personal event only</option>
						{#each majorEvents as me (me.major_event_id)}
							<option value={me.major_event_id}>
								{me.name}{me.event_date ? ` (${me.event_date})` : ''}
							</option>
						{/each}
					</select>
				</label>
			{/if}
			<label class="field">
				<span class="field-label">Event Notes</span>
				<textarea class="textarea" rows="2" bind:value={editNotes} maxlength="2000"></textarea>
			</label>
			<div class="deck-edit-actions">
				<button type="button" class="btn-sec sm" on:click={() => onToggleDeckEditor(tournament)}>
					Cancel
				</button>
				<button
					type="button"
					class="btn-pri sm"
					disabled={savingDeck || !editName.trim()}
					on:click={() =>
						onSaveDeck(tournament, {
							name: editName.trim(),
							eventType: editEventType,
							eventDate: editEventDate,
							location: editLocation.trim(),
							notes: editNotes.trim(),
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
							<li class:editing-round={editingRoundId === m.match_id}>
								{#if editingRoundId === m.match_id}
									<div class="round-edit-box">
										<div class="round-edit-top">
											<span class="mono">vs {opponentLabel(m.opponent_archetype_slug)}</span>
											<input
												type="number"
												min="1"
												max="20"
												class="input mono round-num-inp"
												bind:value={rRound}
												placeholder="Rd #"
												aria-label="Round number"
											/>
										</div>
										<div class="round-pills">
											{#each scorePresets as sc}
												<button
													type="button"
													class="mini-btn mono"
													class:add={rWon === sc.won && rLost === sc.lost && rDraws === sc.draws}
													on:click={() => {
														rWon = sc.won;
														rLost = sc.lost;
														rDraws = sc.draws;
													}}
												>
													{sc.label}
												</button>
											{/each}
											<button
												type="button"
												class="mini-btn"
												class:add={rPlay === true}
												on:click={() => (rPlay = rPlay === true ? null : true)}
											>
												Play
											</button>
											<button
												type="button"
												class="mini-btn"
												class:add={rPlay === false}
												on:click={() => (rPlay = rPlay === false ? null : false)}
											>
												Draw
											</button>
											{#if rWon > 0 && rLost > 0}
												<button
													type="button"
													class="mini-btn"
													class:add={rWonG1 === true}
													on:click={() => (rWonG1 = rWonG1 === true ? null : true)}
												>
													G1 W
												</button>
												<button
													type="button"
													class="mini-btn"
													class:add={rWonG1 === false}
													on:click={() => (rWonG1 = rWonG1 === false ? null : false)}
												>
													G1 L
												</button>
											{/if}
										</div>
										<input
											type="text"
											class="input"
											bind:value={rNotes}
											placeholder="Round notes…"
											aria-label="Round notes"
										/>
										<div class="round-edit-actions">
											<button
												type="button"
												class="mini-btn"
												disabled={savingRound}
												on:click={() => (editingRoundId = null)}
											>
												Cancel
											</button>
											<button
												type="button"
												class="mini-btn add"
												disabled={savingRound}
												on:click={saveRoundEdit}
											>
												{savingRound ? 'Saving…' : 'Save'}
											</button>
										</div>
									</div>
								{:else}
									<span class="mono">
										{m.round_number ? `Rd ${m.round_number} · ` : ''}
										{formatRecord(m.games_won, m.games_lost, m.draws)} vs {opponentLabel(
											m.opponent_archetype_slug
										)}
									</span>
									<div class="round-btns">
										{#if onUpdateRound}
											<button type="button" class="mini-btn" on:click={() => startRoundEdit(m)}>
												Edit
											</button>
										{/if}
										<button
											type="button"
											class="mini-btn"
											on:click={() => onDetachMatch(tournament, m.match_id)}
										>
											Detach
										</button>
									</div>
								{/if}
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
									{m.played_utc.slice(0, 10)} · {m.games_won}-{m.games_lost} vs {opponentLabel(
										m.opponent_archetype_slug
									)}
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
	.round-btns {
		display: inline-flex;
		align-items: center;
		gap: 0.3rem;
		flex-shrink: 0;
	}
	.editing-round {
		display: block !important;
	}
	.round-edit-box {
		display: flex;
		flex-direction: column;
		gap: 0.45rem;
		width: 100%;
	}
	.round-edit-top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
	}
	.round-num-inp {
		width: 72px;
		text-align: center;
	}
	.round-pills {
		display: flex;
		flex-wrap: wrap;
		gap: 0.3rem;
	}
	.round-edit-actions {
		display: flex;
		justify-content: flex-end;
		gap: 0.35rem;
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
	.trn-inline-meta {
		font-size: 0.72rem;
		color: var(--color-text-muted);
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
		.trn-actions a,
		.trn-actions :global(button) {
			min-height: 34px;
		}
	}
</style>
