<script lang="ts">
	import { onMount } from 'svelte';
	import {
		ApiError,
		fetchDecklists,
		fetchMetagameWithFallback,
		fetchTournaments,
		logSingleMatch
	} from '$lib/api';
	import { DEMO_DECKLISTS, DEMO_TOURNAMENTS, getDemoMetagame } from '$lib/data/demoData';
	import Icon from '$lib/components/brand/Icon.svelte';
	import OfflineCardAutocomplete from '$lib/components/logging/OfflineCardAutocomplete.svelte';
	import { enqueueMatch } from '$lib/offline/outbox';
	import { formatStore, pushToast, refreshOutbox } from '$lib/stores/app';
	import type {
		FormatId,
		MetagameEntry,
		ObservedCardTag,
		PilotDecklist,
		QueuedMatch,
		TournamentRecord
	} from '$lib/types/lattice';
	import { EVENT_TYPE_OPTIONS, resolveDecklistForArchetype } from '$lib/utils/tournaments';

	export let initialPilotSlug = '';
	export let initialOppSlug = '';
	export let initialTournamentId: string | null = null;
	export let isDemo = false;
	export let onSaved:
		((match: QueuedMatch, savedOffline: boolean, keepOpen: boolean) => void) | null = null;

	const scorePresets = [
		{ label: '2-0', won: 2, lost: 0, draws: 0, tone: 'win' },
		{ label: '2-1', won: 2, lost: 1, draws: 0, tone: 'win' },
		{ label: '1-2', won: 1, lost: 2, draws: 0, tone: 'loss' },
		{ label: '0-2', won: 0, lost: 2, draws: 0, tone: 'loss' },
		{ label: '1-1-1', won: 1, lost: 1, draws: 1, tone: 'draw' }
	];

	let format: FormatId = $formatStore;
	let metaEntries: MetagameEntry[] = [];
	let decklists: PilotDecklist[] = [];
	let tournaments: TournamentRecord[] = [];
	let selectedTournamentId = initialTournamentId || '';
	let roundNumberInput = '';
	let pilotSlug = initialPilotSlug;
	let pilotDecklistId = '';
	let oppSearch = '';
	let oppSlug = initialOppSlug;
	let selectedScore = scorePresets[0];
	let onPlayG1: boolean | null = true;
	let wonG1: boolean | null = null;
	let showSbGuide = false;
	let observedCards: ObservedCardTag[] = [];
	let pilotNotableCards: ObservedCardTag[] = [];
	let showNotes = false;
	let eventType: QueuedMatch['event_type'] = 'testing';
	let eventName = '';
	let notes = '';
	let saving = false;

	let loadedFormat: FormatId | null = null;
	let contextSeq = 0;
	let mounted = false;

	$: format = $formatStore;
	$: if (mounted && format !== loadedFormat) {
		loadContext(format, loadedFormat !== null);
	}

	async function loadContext(fmt: FormatId, resetSelections = false) {
		const seq = ++contextSeq;
		loadedFormat = fmt;
		if (resetSelections) {
			pilotSlug = '';
			oppSlug = '';
			pilotDecklistId = '';
			selectedTournamentId = '';
		}
		let nextMeta: MetagameEntry[] = [];
		let nextDecklists: PilotDecklist[] = [];
		let nextTournaments: TournamentRecord[] = [];
		if (isDemo) {
			nextMeta = getDemoMetagame(fmt).entries;
			nextDecklists = DEMO_DECKLISTS.filter((d) => d.format_id === fmt);
			nextTournaments = DEMO_TOURNAMENTS.filter((t) => t.format_id === fmt);
		} else {
			try {
				const [metaResp, dlResp, trnResp] = await Promise.all([
					fetchMetagameWithFallback(fmt),
					fetchDecklists(fmt).catch(() => ({ decklists: [] })),
					fetchTournaments({ format: fmt }).catch(() => ({ tournaments: [] }))
				]);
				nextMeta = metaResp.entries;
				nextDecklists = dlResp.decklists || [];
				nextTournaments = trnResp.tournaments || [];
			} catch {
				nextMeta = getDemoMetagame(fmt).entries;
			}
		}
		if (seq !== contextSeq) return;

		metaEntries = nextMeta;
		decklists = nextDecklists;
		tournaments = nextTournaments;

		if (initialTournamentId && tournaments.some((t) => t.tournament_id === initialTournamentId)) {
			selectedTournamentId = initialTournamentId;
		} else if (!selectedTournamentId) {
			const activeTrn = tournaments.find((t) => t.status === 'active');
			if (activeTrn) {
				selectedTournamentId = activeTrn.tournament_id;
			}
		}

		if (!initialPilotSlug && selectedTournamentId) {
			applyTournamentDeck(selectedTournamentId);
		}

		if (!pilotSlug) {
			const active = decklists.find((d) => d.is_active) ?? decklists[0];
			if (active) {
				pilotSlug = active.archetype_slug;
				pilotDecklistId = active.decklist_id;
			} else if (metaEntries.length > 0) {
				pilotSlug = metaEntries[0].archetype_slug;
			}
		}
		if (!oppSlug && metaEntries.length > 0) {
			oppSlug = metaEntries[0].archetype_slug;
		}
	}

	function handlePilotChange() {
		pilotDecklistId = resolveDecklistForArchetype(pilotSlug, '', decklists);
	}

	function applyTournamentDeck(trnId: string) {
		const trn = tournaments.find((t) => t.tournament_id === trnId);
		if (!trn?.pilot_archetype_slug) return;
		pilotSlug = trn.pilot_archetype_slug;
		const matchingDl =
			(trn.pilot_decklist_id
				? decklists.find((d) => d.decklist_id === trn.pilot_decklist_id)
				: null) ??
			decklists.find((d) => d.archetype_slug === trn.pilot_archetype_slug && d.is_active) ??
			null;
		pilotDecklistId = trn.pilot_decklist_id || matchingDl?.decklist_id || '';
	}

	$: pilotOptions = (() => {
		const opts = metaEntries.map((e) => ({ slug: e.archetype_slug, label: e.canonical_name }));
		if (pilotSlug && !opts.some((o) => o.slug === pilotSlug)) {
			opts.unshift({ slug: pilotSlug, label: pilotSlug });
		}
		return opts;
	})();

	onMount(() => {
		mounted = true;
		loadContext(format, false);
	});

	$: filteredOpponents = oppSearch.trim()
		? metaEntries.filter(
				(e) =>
					e.canonical_name.toLowerCase().includes(oppSearch.toLowerCase()) ||
					e.archetype_slug.toLowerCase().includes(oppSearch.toLowerCase())
			)
		: metaEntries.slice(0, 8);

	$: selectedOppEntry = metaEntries.find((e) => e.archetype_slug === oppSlug);
	$: suggestedOppCards = (selectedOppEntry?.card_inclusions || []).slice(0, 6).map((c) => c.card);
	$: activePilotDecklist =
		decklists.find((d) => d.decklist_id === pilotDecklistId) ??
		decklists.find((d) => d.archetype_slug === pilotSlug && d.is_active) ??
		null;
	$: suggestedPilotCards = activePilotDecklist
		? Object.keys(activePilotDecklist.sideboard || {}).slice(0, 6)
		: [];
	$: activeSideboardGuide =
		activePilotDecklist && oppSlug
			? (activePilotDecklist.sideboard_plans?.[oppSlug] ?? null)
			: null;
	$: needsExplicitG1 = selectedScore.won > 0 && selectedScore.lost > 0;
	$: effectiveWonG1 =
		selectedScore.won > 0 && selectedScore.lost === 0
			? true
			: selectedScore.lost > 0 && selectedScore.won === 0
				? false
				: wonG1;

	function toggleObservedCard(cardName: string) {
		if (observedCards.some((c) => c.name === cardName)) {
			observedCards = observedCards.filter((c) => c.name !== cardName);
		} else {
			observedCards = [...observedCards, { name: cardName, game_seen: 'postboard' }];
		}
	}

	function addObservedCard(cardName: string) {
		if (!observedCards.some((c) => c.name === cardName)) {
			observedCards = [...observedCards, { name: cardName, game_seen: 'both' }];
		}
	}

	function togglePilotNotableCard(cardName: string) {
		if (pilotNotableCards.some((c) => c.name === cardName)) {
			pilotNotableCards = pilotNotableCards.filter((c) => c.name !== cardName);
		} else {
			pilotNotableCards = [...pilotNotableCards, { name: cardName, game_seen: 'postboard' }];
		}
	}

	function addPilotNotableCard(cardName: string) {
		if (!pilotNotableCards.some((c) => c.name === cardName)) {
			pilotNotableCards = [...pilotNotableCards, { name: cardName, game_seen: 'both' }];
		}
	}

	async function submitMatch(keepOpen: boolean) {
		if (!pilotSlug || !oppSlug || saving) return;
		saving = true;

		const clientId =
			typeof crypto !== 'undefined' && crypto.randomUUID
				? crypto.randomUUID()
				: `m-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

		const parsedRound = parseInt(String(roundNumberInput || '').trim(), 10);
		const validRound =
			!isNaN(parsedRound) && parsedRound >= 1 && parsedRound <= 20 ? parsedRound : null;
		const chosenTournament =
			tournaments.find((t) => t.tournament_id === selectedTournamentId) ?? null;

		const payload: QueuedMatch = {
			client_id: clientId,
			format_id: format,
			pilot_archetype_slug: pilotSlug,
			pilot_decklist_id: pilotDecklistId || null,
			opponent_archetype_slug: oppSlug,
			games_won: selectedScore.won,
			games_lost: selectedScore.lost,
			draws: selectedScore.draws,
			on_play_g1: onPlayG1,
			won_g1: effectiveWonG1,
			event_type: chosenTournament ? chosenTournament.event_type : eventType,
			event_name: chosenTournament ? chosenTournament.name : eventName.trim(),
			tournament_id: selectedTournamentId || null,
			round_number: validRound,
			observed_opponent_cards: observedCards,
			pilot_notable_cards: pilotNotableCards,
			notes: notes.trim(),
			played_utc: new Date().toISOString(),
			queued_at: new Date().toISOString()
		};

		let savedOffline = false;
		try {
			if (isDemo) {
				pushToast(
					`Logged ${selectedScore.label} vs ${selectedOppEntry?.canonical_name || oppSlug} (Demo)`,
					'success'
				);
			} else if (typeof navigator !== 'undefined' && navigator.onLine === false) {
				await enqueueMatch(payload);
				await refreshOutbox();
				savedOffline = true;
				pushToast(`Saved offline (${selectedScore.label} vs ${oppSlug})`, 'warning');
			} else {
				try {
					await logSingleMatch(payload);
					pushToast(
						`Logged ${selectedScore.label} vs ${selectedOppEntry?.canonical_name || oppSlug}`,
						'success'
					);
				} catch (err) {
					if (
						err instanceof ApiError &&
						err.status >= 400 &&
						err.status < 500 &&
						err.status !== 429
					) {
						pushToast(err.message, 'error');
						return;
					}
					await enqueueMatch(payload);
					await refreshOutbox();
					savedOffline = true;
					pushToast(`Queued offline (${selectedScore.label} vs ${oppSlug})`, 'warning');
				}
			}

			if (onSaved) onSaved(payload, savedOffline, keepOpen);
			if (keepOpen) {
				observedCards = [];
				pilotNotableCards = [];
				wonG1 = null;
				notes = '';
				if (validRound !== null && validRound < 20) {
					roundNumberInput = String(validRound + 1);
				}
			}
		} finally {
			saving = false;
		}
	}
</script>

<form class="quick-form" on:submit|preventDefault={() => submitMatch(false)}>
	<div class="row-split">
		<div class="field">
			<label class="field-label" for="pilot-deck-select">Pilot Deck</label>
			<select
				id="pilot-deck-select"
				class="select"
				bind:value={pilotSlug}
				on:change={handlePilotChange}
			>
				{#each pilotOptions as entry (entry.slug)}
					<option value={entry.slug}>{entry.label}</option>
				{/each}
			</select>
		</div>

		<div class="field">
			<label class="field-label" for="tournament-select">Event &amp; Round (optional)</label>
			<div class="event-round-row">
				<select
					id="tournament-select"
					class="select"
					bind:value={selectedTournamentId}
					on:change={() => applyTournamentDeck(selectedTournamentId)}
				>
					<option value="">Casual / No Event</option>
					{#each tournaments as trn (trn.tournament_id)}
						<option value={trn.tournament_id}>
							{trn.status === 'active' ? '[Live] ' : ''}{trn.name}
						</option>
					{/each}
				</select>
				<input
					type="number"
					min="1"
					max="20"
					class="input round-inp mono"
					bind:value={roundNumberInput}
					placeholder="Rd #"
					aria-label="Round number"
				/>
			</div>
		</div>
	</div>

	<div class="field">
		<label class="field-label" for="opp-search">Opponent Archetype</label>
		<input
			id="opp-search"
			type="text"
			class="input"
			bind:value={oppSearch}
			placeholder="Search opponent or alias…"
		/>
		<div class="opp-grid">
			{#each filteredOpponents as opp (opp.archetype_slug)}
				<button
					type="button"
					class="opp-btn"
					class:selected={oppSlug === opp.archetype_slug}
					on:click={() => (oppSlug = opp.archetype_slug)}
				>
					<span class="opp-btn-name">{opp.canonical_name}</span>
					<span class="mono opp-btn-pct">{opp.meta_share_pct.toFixed(0)}%</span>
				</button>
			{/each}
		</div>
		{#if activeSideboardGuide}
			<div class="sb-guide-wrap">
				<button
					type="button"
					class="sb-guide-toggle"
					aria-expanded={showSbGuide}
					on:click={() => (showSbGuide = !showSbGuide)}
				>
					<Icon name={showSbGuide ? 'chevron-down' : 'chevron-right'} />
					<span>
						Sideboard Plan vs {selectedOppEntry?.canonical_name || oppSlug}
						({activePilotDecklist?.version_label})
					</span>
				</button>
				{#if showSbGuide}
					<div class="sb-guide-body">
						<div class="sb-guide-cols">
							<div>
								<span class="sb-guide-hdr in mono">+ In</span>
								{#each Object.entries(activeSideboardGuide.in || {}) as [card, qty]}
									<div class="sb-guide-line mono">+{qty} {card}</div>
								{/each}
							</div>
							<div>
								<span class="sb-guide-hdr out mono">− Out</span>
								{#each Object.entries(activeSideboardGuide.out || {}) as [card, qty]}
									<div class="sb-guide-line mono">−{qty} {card}</div>
								{/each}
							</div>
						</div>
						{#if activeSideboardGuide.notes}
							<p class="sb-guide-notes">{activeSideboardGuide.notes}</p>
						{/if}
					</div>
				{/if}
			</div>
		{/if}
	</div>

	<div class="row-split">
		<div class="field">
			<span class="field-label">Result</span>
			<div class="score-bar" role="group" aria-label="Match score">
				{#each scorePresets as sc}
					<button
						type="button"
						class="score-btn mono {sc.tone}"
						class:active={selectedScore.label === sc.label}
						aria-pressed={selectedScore.label === sc.label}
						on:click={() => (selectedScore = sc)}
					>
						{sc.label}
					</button>
				{/each}
			</div>
		</div>

		<div class="field">
			<span class="field-label">Game 1 Seat</span>
			<div class="seat-bar" role="group" aria-label="Play or Draw">
				<button
					type="button"
					class="seat-btn"
					class:active={onPlayG1 === true}
					aria-pressed={onPlayG1 === true}
					on:click={() => (onPlayG1 = true)}
				>
					On Play
				</button>
				<button
					type="button"
					class="seat-btn"
					class:active={onPlayG1 === false}
					aria-pressed={onPlayG1 === false}
					on:click={() => (onPlayG1 = false)}
				>
					On Draw
				</button>
			</div>
		</div>
	</div>

	{#if needsExplicitG1}
		<div class="field">
			<span class="field-label">Game 1 Outcome (for G1 vs. Post-Board splits)</span>
			<div class="seat-bar" role="group" aria-label="Game 1 outcome">
				<button
					type="button"
					class="seat-btn"
					class:active={wonG1 === true}
					aria-pressed={wonG1 === true}
					on:click={() => (wonG1 = wonG1 === true ? null : true)}
				>
					Won G1
				</button>
				<button
					type="button"
					class="seat-btn"
					class:active={wonG1 === false}
					aria-pressed={wonG1 === false}
					on:click={() => (wonG1 = wonG1 === false ? null : false)}
				>
					Lost G1
				</button>
			</div>
		</div>
	{/if}

	<div class="field">
		<span class="field-label">Observed Opponent Tech (optional)</span>
		{#if suggestedOppCards.length > 0}
			<div class="chip-wrap">
				{#each suggestedOppCards as card}
					<button
						type="button"
						class="tech-chip"
						class:active={observedCards.some((c) => c.name === card)}
						on:click={() => toggleObservedCard(card)}
					>
						+ {card}
					</button>
				{/each}
			</div>
		{/if}
		<OfflineCardAutocomplete {format} onAddCard={addObservedCard} />
		{#if observedCards.length > 0}
			<div class="chip-wrap selected-tags">
				{#each observedCards as tag}
					<button
						type="button"
						class="tech-chip active"
						on:click={() => toggleObservedCard(tag.name)}
					>
						{tag.name} ×
					</button>
				{/each}
			</div>
		{/if}
	</div>

	<div class="notes-toggle-wrap">
		<button type="button" class="toggle-notes" on:click={() => (showNotes = !showNotes)}>
			<Icon name={showNotes ? 'chevron-down' : 'chevron-right'} />
			<span>Event & Sideboard Notes (optional)</span>
		</button>
	</div>

	{#if showNotes}
		<div class="notes-box">
			<div class="row-split">
				<select class="select" bind:value={eventType} aria-label="Event type">
					{#each EVENT_TYPE_OPTIONS as opt (opt.value)}
						<option value={opt.value}>{opt.label}</option>
					{/each}
				</select>
				<input
					type="text"
					class="input"
					bind:value={eventName}
					aria-label="Event name"
					placeholder="Event name (e.g. LobsterCon)"
				/>
			</div>
			<textarea
				class="textarea"
				rows="2"
				bind:value={notes}
				aria-label="Sideboard plan and gameplay notes"
				placeholder="Sideboard plan and gameplay notes…"
			></textarea>
			<div class="field">
				<span class="field-label">My Notable / MVP Cards (optional)</span>
				{#if suggestedPilotCards.length > 0}
					<div class="chip-wrap">
						{#each suggestedPilotCards as card}
							<button
								type="button"
								class="tech-chip"
								class:active={pilotNotableCards.some((c) => c.name === card)}
								on:click={() => togglePilotNotableCard(card)}
							>
								+ {card}
							</button>
						{/each}
					</div>
				{/if}
				<OfflineCardAutocomplete
					{format}
					placeholder="Tag your standout mainboard or sideboard cards…"
					onAddCard={addPilotNotableCard}
				/>
				{#if pilotNotableCards.length > 0}
					<div class="chip-wrap selected-tags">
						{#each pilotNotableCards as tag}
							<button
								type="button"
								class="tech-chip active"
								on:click={() => togglePilotNotableCard(tag.name)}
							>
								{tag.name} ×
							</button>
						{/each}
					</div>
				{/if}
			</div>
		</div>
	{/if}

	<div class="form-actions">
		<button type="button" class="btn-sec" disabled={saving} on:click={() => submitMatch(true)}>
			Save & Log Another
		</button>
		<button type="submit" class="btn-pri" disabled={saving}>
			{saving ? 'Saving…' : 'Save Match'}
		</button>
	</div>
</form>

<style>
	.quick-form {
		display: flex;
		flex-direction: column;
		gap: 0.9rem;
	}
	.event-round-row {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 74px;
		gap: 0.4rem;
	}
	.round-inp {
		text-align: center;
		padding: 0 0.4rem;
	}
	.opp-grid {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 0.4rem;
		margin-top: 0.2rem;
	}
	.opp-btn {
		min-height: 44px;
		padding: 0.35rem 0.5rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--color-border);
		background: var(--color-bg-secondary);
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.3rem;
		font-size: 0.78rem;
		cursor: pointer;
	}
	.opp-btn.selected {
		background: var(--color-primary-alpha);
		border-color: var(--color-primary);
		color: var(--color-primary);
		font-weight: 600;
	}
	.opp-btn-name {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.sb-guide-wrap {
		margin-top: 0.35rem;
		border: 1px solid var(--color-primary-border);
		background: var(--color-primary-alpha);
		border-radius: var(--radius-sm);
		padding: 0.45rem 0.65rem;
	}
	.sb-guide-toggle {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		border: none;
		background: transparent;
		color: var(--color-primary);
		font-size: 0.78rem;
		font-weight: 600;
		padding: 0;
		cursor: pointer;
	}
	.sb-guide-body {
		margin-top: 0.45rem;
		padding-top: 0.45rem;
		border-top: 1px solid var(--color-border-light);
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
	}
	.sb-guide-cols {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0.6rem;
	}
	.sb-guide-hdr {
		display: block;
		font-size: 0.6875rem;
		font-weight: 700;
		text-transform: uppercase;
		margin-bottom: 0.12rem;
	}
	.sb-guide-hdr.in {
		color: var(--color-success);
	}
	.sb-guide-hdr.out {
		color: var(--color-error);
	}
	.sb-guide-line {
		font-size: 0.74rem;
		color: var(--color-text-primary);
	}
	.sb-guide-notes {
		margin: 0;
		font-size: 0.76rem;
		color: var(--color-text-secondary);
	}
	.opp-btn-pct {
		font-size: 0.7rem;
		color: var(--color-text-muted);
	}
	.row-split {
		display: grid;
		grid-template-columns: 1.5fr 1fr;
		gap: 0.75rem;
	}
	.score-bar,
	.seat-bar {
		display: flex;
		gap: 0.35rem;
	}
	.score-btn,
	.seat-btn {
		flex: 1;
		min-height: 44px;
		padding: 0 0.25rem;
		white-space: nowrap;
		border-radius: var(--radius-sm);
		border: 1px solid var(--color-border);
		background: var(--color-bg-secondary);
		font-size: 0.85rem;
		font-weight: 600;
		cursor: pointer;
	}
	.score-btn.active.win {
		background: var(--color-success-bg);
		border-color: var(--color-success-border);
		color: var(--color-success);
	}
	.score-btn.active.loss {
		background: var(--color-error-bg);
		border-color: var(--color-error-border);
		color: var(--color-error);
	}
	.score-btn.active.draw {
		background: var(--heat-even-bg);
		border-color: var(--color-border-hover);
	}
	.seat-btn.active {
		background: var(--color-primary-alpha);
		border-color: var(--color-primary);
		color: var(--color-primary);
	}
	.chip-wrap {
		display: flex;
		flex-wrap: wrap;
		gap: 0.35rem;
	}
	.tech-chip {
		padding: 0.25rem 0.55rem;
		border-radius: var(--radius-xs);
		border: 1px solid var(--color-border);
		background: var(--color-bg-secondary);
		font-size: 0.76rem;
		cursor: pointer;
	}
	.tech-chip.active {
		background: var(--color-primary-alpha);
		border-color: var(--color-primary);
		color: var(--color-primary);
		font-weight: 600;
	}
	.toggle-notes {
		background: transparent;
		border: none;
		padding: 0;
		font-size: 0.8rem;
		font-weight: 600;
		color: var(--color-text-secondary);
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		cursor: pointer;
	}
	.notes-box {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}
	.form-actions {
		display: flex;
		justify-content: flex-end;
		gap: 0.6rem;
		padding-top: 0.3rem;
	}
	@media (max-width: 640px) {
		.opp-grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.row-split {
			grid-template-columns: 1fr;
		}
		.quick-form :global(.select),
		.quick-form :global(.input) {
			min-height: 40px;
		}
		.tech-chip,
		.toggle-notes {
			min-height: 36px;
		}
		.form-actions {
			flex-direction: column-reverse;
		}
		.form-actions :global(.btn-pri),
		.form-actions :global(.btn-sec) {
			width: 100%;
			height: 44px;
		}
	}
</style>
