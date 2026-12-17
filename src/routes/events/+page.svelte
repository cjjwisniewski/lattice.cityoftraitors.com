<script lang="ts">
	import { onMount } from 'svelte';
	import {
		createTournament,
		deleteTournament,
		fetchDecklists,
		fetchMatches,
		fetchMatrix,
		fetchMetagameWithFallback,
		fetchTournaments,
		updateMatch,
		updateTournament
	} from '$lib/api';
	import Icon from '$lib/components/brand/Icon.svelte';
	import ActiveTournamentCard from '$lib/components/events/ActiveTournamentCard.svelte';
	import CreateTournamentForm from '$lib/components/events/CreateTournamentForm.svelte';
	import TournamentCard from '$lib/components/events/TournamentCard.svelte';
	import AuthGateCard from '$lib/components/ui/AuthGateCard.svelte';
	import {
		DEMO_DECKLISTS,
		DEMO_MAJOR_EVENTS,
		DEMO_MATCHES,
		DEMO_TOURNAMENTS,
		buildDemoMatrixForTournament,
		getDemoMetagame
	} from '$lib/data/demoData';
	import { formatLabel, formatStore, pushToast } from '$lib/stores/app';
	import { authCheckedStore, isAuthenticatedStore, isDemoSessionStore } from '$lib/stores/auth';
	import type {
		MajorEventRecord,
		MatchRecord,
		MetagameEntry,
		PilotDecklist,
		TournamentRecord
	} from '$lib/types/lattice';
	import { copyTextWithToast } from '$lib/utils/clipboard';
	import { generateTournamentMarkdownReport } from '$lib/utils/markdownReport';
	import { recomputeDemoStats, type CreateTournamentPayload } from '$lib/utils/tournaments';

	let tournaments: TournamentRecord[] = [];
	let majorEvents: MajorEventRecord[] = [];
	let matches: MatchRecord[] = [];
	let decklists: PilotDecklist[] = [];
	let metaEntries: MetagameEntry[] = [];
	let loading = false;

	let pilotArchetypeSlug = '';
	let pilotDecklistId = '';
	let majorEventId = '';
	let deckTouched = false;
	let creating = false;
	let createFormRef: CreateTournamentForm | null = null;

	let expandedAssignId: string | null = null;
	let editingDeckId: string | null = null;
	let savingDeck = false;
	let copiedId: string | null = null;
	let loadSeq = 0;
	let mobileCreateOpen = false;

	$: inDemo = $isDemoSessionStore;
	$: activeTournament = tournaments.find((t) => t.status === 'active') ?? null;
	$: unassignedMatches = matches.filter((m) => !m.tournament_id);

	$: archetypeOptions = (() => {
		const map = new Map<string, string>();
		for (const e of metaEntries) map.set(e.archetype_slug, e.canonical_name);
		for (const dl of decklists) {
			if (dl.archetype_slug && !map.has(dl.archetype_slug)) {
				map.set(dl.archetype_slug, dl.archetype_slug);
			}
		}
		for (const t of tournaments) {
			if (t.pilot_archetype_slug && !map.has(t.pilot_archetype_slug)) {
				map.set(t.pilot_archetype_slug, t.pilot_archetype_slug);
			}
		}
		return Array.from(map.entries()).map(([slug, label]) => ({ slug, label }));
	})();

	function applyDefaultDeckSelection() {
		if (deckTouched) return;
		const activeDl = decklists.find((d) => d.is_active) ?? decklists[0] ?? null;
		if (activeDl) {
			pilotArchetypeSlug = activeDl.archetype_slug;
			pilotDecklistId = activeDl.decklist_id;
		} else if (!pilotArchetypeSlug && metaEntries.length > 0) {
			pilotArchetypeSlug = metaEntries[0].archetype_slug;
			pilotDecklistId = '';
		}
	}

	async function loadAll() {
		const seq = ++loadSeq;
		if (inDemo) {
			matches = DEMO_MATCHES.filter((m) => m.format_id === $formatStore);
			majorEvents = DEMO_MAJOR_EVENTS.filter((me) => me.format_id === $formatStore);
			tournaments = recomputeDemoStats(
				DEMO_TOURNAMENTS.filter((t) => t.format_id === $formatStore),
				matches
			);
			decklists = DEMO_DECKLISTS.filter((d) => d.format_id === $formatStore);
			metaEntries = getDemoMetagame($formatStore).entries;
			applyDefaultDeckSelection();
			return;
		}
		if (!$isAuthenticatedStore) return;
		loading = true;
		try {
			const [trnRes, mRes, dlRes, metaRes] = await Promise.all([
				fetchTournaments({ format: $formatStore }),
				fetchMatches({ format: $formatStore, limit: 250 }),
				fetchDecklists($formatStore).catch(() => ({ decklists: [] })),
				fetchMetagameWithFallback($formatStore)
			]);
			if (seq !== loadSeq) return;
			tournaments = trnRes.tournaments || [];
			majorEvents = trnRes.major_events || [];
			matches = mRes.matches || [];
			decklists = dlRes.decklists || [];
			metaEntries = metaRes.entries;
			applyDefaultDeckSelection();
		} catch (err) {
			if (seq !== loadSeq) return;
			pushToast(err instanceof Error ? err.message : 'Failed to load events', 'error');
		} finally {
			if (seq === loadSeq) loading = false;
		}
	}

	onMount(() => {
		const onSaved = () => loadAll();
		window.addEventListener('lattice:match-saved', onSaved);
		return () => window.removeEventListener('lattice:match-saved', onSaved);
	});

	$: if (($isAuthenticatedStore || inDemo) && $formatStore) {
		deckTouched = false;
		pilotArchetypeSlug = '';
		pilotDecklistId = '';
		majorEventId = '';
		editingDeckId = null;
		loadAll();
	}

	async function handleSaveDeck(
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
	) {
		savingDeck = true;
		try {
			const nextArch = payload.archetypeSlug || null;
			const nextDlId = payload.decklistId || null;
			const nextMeId = payload.majorEventId || null;
			if (inDemo) {
				tournaments = tournaments.map((t) =>
					t.tournament_id === trn.tournament_id
						? {
								...t,
								name: payload.name,
								event_type: payload.eventType,
								event_date: payload.eventDate,
								location: payload.location,
								notes: payload.notes,
								pilot_archetype_slug: nextArch,
								pilot_decklist_id: nextDlId,
								major_event_id: nextMeId
							}
						: t
				);
				pushToast(`Updated event details for ${payload.name} (Demo)`, 'success');
				editingDeckId = null;
				return;
			}
			await updateTournament({
				tournament_id: trn.tournament_id,
				name: payload.name,
				event_type: payload.eventType,
				event_date: payload.eventDate,
				location: payload.location,
				notes: payload.notes,
				pilot_archetype_slug: nextArch,
				pilot_decklist_id: nextDlId,
				major_event_id: payload.majorEventId || ''
			});
			pushToast(`Updated event details for ${payload.name}`, 'success');
			editingDeckId = null;
			await loadAll();
		} catch (err) {
			pushToast(err instanceof Error ? err.message : 'Failed to update event details', 'error');
		} finally {
			savingDeck = false;
		}
	}

	async function handleUpdateRound(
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
	) {
		if (inDemo) {
			matches = matches.map((m) => (m.match_id === matchId ? { ...m, ...patch } : m));
			tournaments = recomputeDemoStats(tournaments, matches);
			pushToast('Round updated (Demo)', 'success');
			return;
		}
		try {
			await updateMatch(matchId, patch);
			pushToast('Round updated', 'success');
			await loadAll();
		} catch (err) {
			pushToast(err instanceof Error ? err.message : 'Failed to update round', 'error');
		}
	}

	async function handleCreate(payload: CreateTournamentPayload) {
		if (!payload.name || creating) return;
		creating = true;
		try {
			if (inDemo) {
				const newId = `demo-trn-${Date.now()}`;
				const nextList =
					payload.formMode === 'active'
						? tournaments.map((t) =>
								t.status === 'active'
									? { ...t, status: 'completed' as const, ended_utc: new Date().toISOString() }
									: t
							)
						: tournaments;
				const created: TournamentRecord = {
					tournament_id: newId,
					user_id: 'demo_user',
					format_id: $formatStore,
					name: payload.name,
					event_type: payload.eventType,
					status: payload.formMode,
					pilot_archetype_slug: payload.pilotArchetypeSlug || null,
					pilot_decklist_id: payload.pilotDecklistId || null,
					major_event_id: payload.majorEventId || null,
					event_date: payload.eventDate,
					location: payload.location,
					notes: payload.notes,
					started_utc: new Date(`${payload.eventDate}T12:00:00Z`).toISOString(),
					ended_utc: payload.formMode === 'completed' ? new Date().toISOString() : null,
					stats: { wins: 0, losses: 0, draws: 0, total_matches: 0, win_rate: null }
				};
				tournaments = [created, ...nextList];
				pushToast(
					`${payload.formMode === 'active' ? 'Started' : 'Recorded'} ${created.name} (Demo)`,
					'success'
				);
			} else {
				const res = await createTournament({
					format_id: $formatStore,
					name: payload.name,
					event_type: payload.eventType,
					status: payload.formMode,
					pilot_archetype_slug: payload.pilotArchetypeSlug || null,
					pilot_decklist_id: payload.pilotDecklistId || null,
					major_event_id: payload.majorEventId || null,
					event_date: payload.eventDate,
					location: payload.location,
					notes: payload.notes,
					started_utc: new Date(`${payload.eventDate}T12:00:00Z`).toISOString()
				});
				pushToast(
					`${payload.formMode === 'active' ? 'Started' : 'Recorded'} ${res.tournament.name}`,
					'success'
				);
				await loadAll();
			}
			createFormRef?.resetFields();
		} catch (err) {
			pushToast(err instanceof Error ? err.message : 'Failed to create event', 'error');
		} finally {
			creating = false;
		}
	}

	async function handleToggleStatus(trn: TournamentRecord) {
		const nextStatus = trn.status === 'active' ? 'completed' : 'active';
		if (inDemo) {
			tournaments = tournaments.map((t) => {
				if (t.tournament_id === trn.tournament_id) {
					return {
						...t,
						status: nextStatus,
						ended_utc: nextStatus === 'completed' ? new Date().toISOString() : null
					};
				}
				if (nextStatus === 'active' && t.status === 'active') {
					return { ...t, status: 'completed', ended_utc: new Date().toISOString() };
				}
				return t;
			});
			pushToast(
				nextStatus === 'completed' ? `Ended ${trn.name} (Demo)` : `Reopened ${trn.name} (Demo)`,
				'success'
			);
			return;
		}
		try {
			await updateTournament({ tournament_id: trn.tournament_id, status: nextStatus });
			pushToast(
				nextStatus === 'completed' ? `Ended ${trn.name}` : `Reopened ${trn.name}`,
				'success'
			);
			await loadAll();
		} catch (err) {
			pushToast(err instanceof Error ? err.message : 'Status update failed', 'error');
		}
	}

	async function handleAttachMatch(trn: TournamentRecord, matchId: string) {
		if (inDemo) {
			matches = matches.map((m) =>
				m.match_id === matchId
					? {
							...m,
							tournament_id: trn.tournament_id,
							event_name: trn.name,
							event_type: trn.event_type
						}
					: m
			);
			tournaments = recomputeDemoStats(tournaments, matches);
			pushToast(`Attached match to ${trn.name} (Demo)`, 'success');
			return;
		}
		try {
			await updateTournament({ tournament_id: trn.tournament_id, attach_match_ids: [matchId] });
			pushToast(`Attached match to ${trn.name}`, 'success');
			await loadAll();
		} catch (err) {
			pushToast(err instanceof Error ? err.message : 'Failed to attach match', 'error');
		}
	}

	async function handleDetachMatch(trn: TournamentRecord, matchId: string) {
		if (inDemo) {
			matches = matches.map((m) => (m.match_id === matchId ? { ...m, tournament_id: null } : m));
			tournaments = recomputeDemoStats(tournaments, matches);
			pushToast(`Detached match from ${trn.name} (Demo)`, 'info');
			return;
		}
		try {
			await updateTournament({ tournament_id: trn.tournament_id, detach_match_ids: [matchId] });
			pushToast(`Detached match from ${trn.name}`, 'info');
			await loadAll();
		} catch (err) {
			pushToast(err instanceof Error ? err.message : 'Failed to detach match', 'error');
		}
	}

	async function handleDelete(trn: TournamentRecord) {
		if (inDemo) {
			matches = matches.map((m) =>
				m.tournament_id === trn.tournament_id ? { ...m, tournament_id: null } : m
			);
			tournaments = tournaments.filter((t) => t.tournament_id !== trn.tournament_id);
			pushToast(`Deleted ${trn.name} (matches preserved)`, 'info');
			return;
		}
		try {
			await deleteTournament(trn.tournament_id);
			pushToast(`Deleted ${trn.name} (matches preserved)`, 'info');
			await loadAll();
		} catch (err) {
			pushToast(err instanceof Error ? err.message : 'Failed to delete event', 'error');
		}
	}

	async function handleCopyMarkdown(trn: TournamentRecord) {
		try {
			const mat = inDemo
				? buildDemoMatrixForTournament(trn.tournament_id, matches)
				: await fetchMatrix({
						format: $formatStore,
						scope: 'personal',
						smoothed: false,
						tournament_id: trn.tournament_id
					});
			const focus = trn.pilot_archetype_slug || mat.rows[0]?.pilot_archetype_slug || null;
			const activeDl =
				decklists.find((d) => d.decklist_id === trn.pilot_decklist_id) ??
				decklists.find((d) => d.archetype_slug === focus && d.is_active) ??
				null;
			const label = `${trn.name}${trn.event_date ? ` (${trn.event_date})` : ''}`;
			const md = generateTournamentMarkdownReport(mat, focus, activeDl, label);
			if (await copyTextWithToast(md, `Copied Markdown report for ${trn.name}`)) {
				copiedId = trn.tournament_id;
				window.setTimeout(() => {
					if (copiedId === trn.tournament_id) copiedId = null;
				}, 2200);
			}
		} catch (err) {
			pushToast(err instanceof Error ? err.message : 'Could not copy report', 'error');
		}
	}
</script>

<svelte:head>
	<title>Events | Lattice</title>
</svelte:head>

<div class="page-wide">
	<header class="page-header">
		<div>
			<h1>Events &amp; Tournaments ({formatLabel($formatStore)})</h1>
			<p class="page-sub">
				Run live events with automatic round attachment, track the deck you played, or slice your
				Lattice by event.
			</p>
		</div>
	</header>

	{#if !$authCheckedStore}
		<AuthGateCard loading={true} loadingText="Loading events…" />
	{:else if !$isAuthenticatedStore && !inDemo}
		<AuthGateCard
			message="Sign in with Discord to create and track tournament sessions."
			loginRedirect="/events"
		/>
	{:else}
		{#if activeTournament}
			<ActiveTournamentCard
				tournament={activeTournament}
				{matches}
				{decklists}
				{metaEntries}
				{majorEvents}
				{inDemo}
				onToggleStatus={handleToggleStatus}
			/>
		{/if}

		{#if tournaments.length > 0}
			<div class="mobile-create-bar">
				<button
					type="button"
					class="btn-pri full"
					aria-expanded={mobileCreateOpen}
					on:click={() => (mobileCreateOpen = !mobileCreateOpen)}
				>
					<Icon name={mobileCreateOpen ? 'chevron-up' : 'plus'} />
					<span>{mobileCreateOpen ? 'Hide Event Form' : 'New Live / Past Event'}</span>
				</button>
			</div>
		{/if}

		<div class="events-grid">
			<CreateTournamentForm
				bind:this={createFormRef}
				{majorEvents}
				{decklists}
				{archetypeOptions}
				bind:pilotArchetypeSlug
				bind:pilotDecklistId
				bind:majorEventId
				bind:deckTouched
				{creating}
				mobileVisible={mobileCreateOpen || tournaments.length === 0}
				onSubmit={handleCreate}
			/>

			<section class="history-col">
				{#if loading && tournaments.length === 0}
					<div class="surface-card empty-card">Loading events…</div>
				{:else if tournaments.length === 0}
					<div class="surface-card empty-card">
						No {formatLabel($formatStore)} tournaments tracked yet. Start a live event or record a past
						tournament on the left.
					</div>
				{:else}
					{#each tournaments as trn (trn.tournament_id)}
						<TournamentCard
							tournament={trn}
							assignedMatches={matches.filter((m) => m.tournament_id === trn.tournament_id)}
							{unassignedMatches}
							{decklists}
							{metaEntries}
							{majorEvents}
							{archetypeOptions}
							currentFormat={$formatStore}
							{inDemo}
							copied={copiedId === trn.tournament_id}
							{savingDeck}
							editingDeck={editingDeckId === trn.tournament_id}
							expandedAssign={expandedAssignId === trn.tournament_id}
							onCopyMarkdown={handleCopyMarkdown}
							onToggleDeckEditor={(t) =>
								(editingDeckId = editingDeckId === t.tournament_id ? null : t.tournament_id)}
							onSaveDeck={handleSaveDeck}
							onToggleAssign={(id) => (expandedAssignId = expandedAssignId === id ? null : id)}
							onToggleStatus={handleToggleStatus}
							onConfirmDelete={handleDelete}
							onAttachMatch={handleAttachMatch}
							onDetachMatch={handleDetachMatch}
							onUpdateRound={handleUpdateRound}
						/>
					{/each}
				{/if}
			</section>
		</div>
	{/if}
</div>

<style>
	.mobile-create-bar {
		display: none;
		margin-bottom: 0.75rem;
	}
	.events-grid {
		display: grid;
		grid-template-columns: 380px minmax(0, 1fr);
		gap: 1rem;
		align-items: start;
	}
	.history-col {
		display: flex;
		flex-direction: column;
		gap: 0.8rem;
	}
	@media (max-width: 960px) {
		.mobile-create-bar {
			display: block;
		}
		.events-grid {
			grid-template-columns: 1fr;
		}
	}
</style>
