<script lang="ts">
	import { onMount } from 'svelte';
	import {
		createTournament,
		deleteTournament,
		fetchDecklists,
		fetchMatches,
		fetchMatrix,
		fetchMetagame,
		fetchTournaments,
		getLoginUrl,
		updateTournament
	} from '$lib/api';
	import {
		DEMO_DECKLISTS,
		DEMO_MAJOR_EVENTS,
		DEMO_MATCHES,
		DEMO_METAGAME,
		DEMO_TOURNAMENTS,
		buildDemoMatrixForTournament
	} from '$lib/data/demoData';
	import {
		demoModeStore,
		formatLabel,
		formatStore,
		openQuickLogModal,
		pushToast
	} from '$lib/stores/app';
	import { authCheckedStore, isAuthenticatedStore } from '$lib/stores/auth';
	import type {
		MajorEventRecord,
		MatchRecord,
		MetagameEntry,
		PilotDecklist,
		TournamentRecord
	} from '$lib/types/lattice';
	import { generateTournamentMarkdownReport } from '$lib/utils/markdownReport';
	import { formatPct, matchOutcome } from '$lib/utils/metrics';

	let tournaments: TournamentRecord[] = [];
	let majorEvents: MajorEventRecord[] = [];
	let matches: MatchRecord[] = [];
	let decklists: PilotDecklist[] = [];
	let metaEntries: MetagameEntry[] = [];
	let loading = false;

	// Create form state
	let formMode: 'active' | 'completed' = 'active';
	let name = '';
	let eventType: MatchRecord['event_type'] = 'paper_local';
	let majorEventId = '';
	let pilotArchetypeSlug = '';
	let pilotDecklistId = '';
	let deckTouched = false;
	let location = '';
	let eventDate = new Date().toISOString().slice(0, 10);
	let notes = '';
	let creating = false;

	// Assign matches & event/deck editor state
	let expandedAssignId: string | null = null;
	let editingDeckId: string | null = null;
	let editDeckArchetypeSlug = '';
	let editDecklistId = '';
	let editMajorEventId = '';
	let savingDeck = false;
	let copiedId: string | null = null;
	let loadSeq = 0;
	let confirmDeleteId: string | null = null;
	let mobileCreateOpen = false;

	$: inDemo = $demoModeStore && !$isAuthenticatedStore;
	$: activeTournament = tournaments.find((t) => t.status === 'active') ?? null;
	$: unassignedMatches = matches.filter((m) => !m.tournament_id);

	$: archetypeOptions = (() => {
		const map = new Map<string, string>();
		for (const e of metaEntries) {
			map.set(e.archetype_slug, e.canonical_name);
		}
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

	$: createDecklistOptions = pilotArchetypeSlug
		? decklists.filter((d) => d.archetype_slug === pilotArchetypeSlug)
		: decklists;

	$: editDecklistOptions = editDeckArchetypeSlug
		? decklists.filter((d) => d.archetype_slug === editDeckArchetypeSlug)
		: decklists;

	function recomputeDemoStats(
		list: TournamentRecord[],
		allMatches: MatchRecord[]
	): TournamentRecord[] {
		return list.map((trn) => {
			const attached = allMatches.filter((m) => m.tournament_id === trn.tournament_id);
			let wins = 0;
			let losses = 0;
			let draws = 0;
			for (const m of attached) {
				const out = matchOutcome(m.games_won, m.games_lost, m.draws);
				if (out === 'win') wins += 1;
				else if (out === 'loss') losses += 1;
				else draws += 1;
			}
			const total = wins + losses + draws;
			return {
				...trn,
				stats: {
					wins,
					losses,
					draws,
					total_matches: total,
					win_rate: total > 0 ? Number((wins / total).toFixed(4)) : null
				}
			};
		});
	}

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
			metaEntries = $formatStore === 'premodern' ? DEMO_METAGAME.entries : [];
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
				fetchMetagame($formatStore).catch(() => null)
			]);
			if (seq !== loadSeq) return;
			tournaments = trnRes.tournaments || [];
			majorEvents = trnRes.major_events || [];
			matches = mRes.matches || [];
			decklists = dlRes.decklists || [];
			metaEntries = metaRes?.entries?.length
				? metaRes.entries
				: $formatStore === 'premodern'
					? DEMO_METAGAME.entries
					: [];
			applyDefaultDeckSelection();
		} catch (err) {
			if (seq !== loadSeq) return;
			pushToast(err instanceof Error ? err.message : 'Failed to load events', 'error');
		} finally {
			if (seq === loadSeq) {
				loading = false;
			}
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

	function eventTypeLabel(t: MatchRecord['event_type']): string {
		if (t === 'paper_major') return 'Paper Major';
		if (t === 'paper_local') return 'Paper Local';
		if (t === 'league') return 'MTGO League';
		if (t === 'challenge') return 'MTGO Challenge';
		return 'Testing';
	}

	function handleCreateArchetypeChange() {
		deckTouched = true;
		if (!pilotArchetypeSlug) {
			pilotDecklistId = '';
			return;
		}
		const stillValid = decklists.some(
			(d) => d.decklist_id === pilotDecklistId && d.archetype_slug === pilotArchetypeSlug
		);
		if (!stillValid) {
			const matchDl =
				decklists.find((d) => d.archetype_slug === pilotArchetypeSlug && d.is_active) ??
				decklists.find((d) => d.archetype_slug === pilotArchetypeSlug) ??
				null;
			pilotDecklistId = matchDl?.decklist_id ?? '';
		}
	}

	function handleCreateDecklistChange() {
		deckTouched = true;
		if (!pilotDecklistId) return;
		const dl = decklists.find((d) => d.decklist_id === pilotDecklistId);
		if (dl) {
			pilotArchetypeSlug = dl.archetype_slug;
		}
	}

	function resolveTournamentDeckDisplay(
		trn: TournamentRecord,
		attached: MatchRecord[],
		allDecklists: PilotDecklist[],
		allMeta: MetagameEntry[]
	): { label: string; isVersioned: boolean; inferred: boolean } | null {
		const explicitDl = trn.pilot_decklist_id
			? (allDecklists.find((d) => d.decklist_id === trn.pilot_decklist_id) ?? null)
			: null;
		let slug = trn.pilot_archetype_slug || explicitDl?.archetype_slug || '';
		let inferred = false;
		if (!slug && attached.length > 0) {
			const distinct = Array.from(
				new Set(attached.map((m) => m.pilot_archetype_slug).filter(Boolean))
			);
			if (distinct.length === 1) {
				slug = distinct[0];
				inferred = true;
			}
		}
		if (!slug && !explicitDl) return null;
		const archName =
			allMeta.find((m) => m.archetype_slug === slug)?.canonical_name || slug || 'Custom Deck';
		if (explicitDl) {
			return {
				label: `${archName} (${explicitDl.version_label})`,
				isVersioned: true,
				inferred: false
			};
		}
		return { label: archName, isVersioned: false, inferred };
	}

	function resolveMajorEventName(meId: string | null | undefined): string | null {
		if (!meId) return null;
		return majorEvents.find((m) => m.major_event_id === meId)?.name ?? meId;
	}

	function handleCreateMajorEventChange() {
		if (!majorEventId) return;
		const me = majorEvents.find((m) => m.major_event_id === majorEventId);
		if (!me) return;
		if (!name.trim()) name = me.name;
		if (me.event_date) eventDate = me.event_date;
		if (!location.trim() && me.location) location = me.location;
		eventType = 'paper_major';
	}

	function openDeckEditor(trn: TournamentRecord) {
		if (editingDeckId === trn.tournament_id) {
			editingDeckId = null;
			return;
		}
		editingDeckId = trn.tournament_id;
		editDeckArchetypeSlug = trn.pilot_archetype_slug || '';
		editDecklistId = trn.pilot_decklist_id || '';
		editMajorEventId = trn.major_event_id || '';
	}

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

	async function handleSaveDeck(trn: TournamentRecord) {
		savingDeck = true;
		try {
			const nextArch = editDeckArchetypeSlug || null;
			const nextDlId = editDecklistId || null;
			const nextMeId = editMajorEventId || null;
			if (inDemo) {
				tournaments = tournaments.map((t) =>
					t.tournament_id === trn.tournament_id
						? {
								...t,
								pilot_archetype_slug: nextArch,
								pilot_decklist_id: nextDlId,
								major_event_id: nextMeId
							}
						: t
				);
				pushToast(`Updated event details for ${trn.name} (Demo)`, 'success');
				editingDeckId = null;
				return;
			}
			await updateTournament({
				tournament_id: trn.tournament_id,
				pilot_archetype_slug: nextArch,
				pilot_decklist_id: nextDlId,
				major_event_id: editMajorEventId || ''
			});
			pushToast(`Updated event details for ${trn.name}`, 'success');
			editingDeckId = null;
			await loadAll();
		} catch (err) {
			pushToast(err instanceof Error ? err.message : 'Failed to update event details', 'error');
		} finally {
			savingDeck = false;
		}
	}

	async function handleCreate() {
		if (!name.trim() || creating) return;
		creating = true;
		try {
			if (inDemo) {
				const newId = `demo-trn-${Date.now()}`;
				const nextList =
					formMode === 'active'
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
					name: name.trim(),
					event_type: eventType,
					status: formMode,
					pilot_archetype_slug: pilotArchetypeSlug || null,
					pilot_decklist_id: pilotDecklistId || null,
					major_event_id: majorEventId || null,
					event_date: eventDate,
					location: location.trim(),
					notes: notes.trim(),
					started_utc: new Date(`${eventDate}T12:00:00Z`).toISOString(),
					ended_utc: formMode === 'completed' ? new Date().toISOString() : null,
					stats: { wins: 0, losses: 0, draws: 0, total_matches: 0, win_rate: null }
				};
				tournaments = [created, ...nextList];
				pushToast(
					`${formMode === 'active' ? 'Started' : 'Recorded'} ${created.name} (Demo)`,
					'success'
				);
			} else {
				const res = await createTournament({
					format_id: $formatStore,
					name: name.trim(),
					event_type: eventType,
					status: formMode,
					pilot_archetype_slug: pilotArchetypeSlug || null,
					pilot_decklist_id: pilotDecklistId || null,
					major_event_id: majorEventId || null,
					event_date: eventDate,
					location: location.trim(),
					notes: notes.trim(),
					started_utc: new Date(`${eventDate}T12:00:00Z`).toISOString()
				});
				pushToast(
					`${formMode === 'active' ? 'Started' : 'Recorded'} ${res.tournament.name}`,
					'success'
				);
				await loadAll();
			}
			name = '';
			majorEventId = '';
			location = '';
			notes = '';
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
			confirmDeleteId = null;
			pushToast(`Deleted ${trn.name} (matches preserved)`, 'info');
			return;
		}
		try {
			await deleteTournament(trn.tournament_id);
			confirmDeleteId = null;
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
			await navigator.clipboard.writeText(md);
			copiedId = trn.tournament_id;
			pushToast(`Copied Markdown report for ${trn.name}`, 'success');
			window.setTimeout(() => {
				if (copiedId === trn.tournament_id) copiedId = null;
			}, 2200);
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
		<div class="surface-card auth-card">
			<p>Loading events…</p>
		</div>
	{:else if !$isAuthenticatedStore && !inDemo}
		<div class="surface-card auth-card">
			<p>Sign in with Discord to create and track tournament sessions.</p>
			<div class="auth-actions">
				<a href={getLoginUrl('/events')} class="btn-pri">Continue with Discord</a>
			</div>
		</div>
	{:else}
		{#if activeTournament}
			{@const activeAttached = matches.filter(
				(m) => m.tournament_id === activeTournament?.tournament_id
			)}
			{@const activeDeckInfo = resolveTournamentDeckDisplay(
				activeTournament,
				activeAttached,
				decklists,
				metaEntries
			)}
			<section class="surface-card active-banner">
				<div class="active-info">
					<div class="active-badges">
						<span class="live-pill mono">LIVE EVENT</span>
						<span class="type-pill mono">{eventTypeLabel(activeTournament.event_type)}</span>
						{#if activeTournament.major_event_id}
							<span class="crew-pill mono">
								<i class="fa-solid fa-users" aria-hidden="true"></i>
								Crew: {resolveMajorEventName(activeTournament.major_event_id)}
							</span>
						{/if}
						{#if activeDeckInfo}
							<span class="deck-pill mono" class:versioned={activeDeckInfo.isVersioned}>
								<i class="fa-solid fa-layer-group" aria-hidden="true"></i>
								{activeDeckInfo.label}{activeDeckInfo.inferred ? ' (from rounds)' : ''}
							</span>
						{/if}
						{#if activeTournament.location}
							<span class="loc-pill">{activeTournament.location}</span>
						{/if}
					</div>
					<h2>{activeTournament.name}</h2>
					<div class="active-stats mono">
						<span>
							Record: <strong
								>{activeTournament.stats.wins}-{activeTournament.stats.losses}{activeTournament
									.stats.draws
									? `-${activeTournament.stats.draws}`
									: ''}</strong
							>
						</span>
						<span>·</span>
						<span>Win %: <strong>{formatPct(activeTournament.stats.win_rate)}</strong></span>
						<span>·</span>
						<span>{activeTournament.stats.total_matches} rounds logged</span>
					</div>
				</div>

				<div class="active-actions">
					<button
						type="button"
						class="btn-pri"
						on:click={() =>
							openQuickLogModal({
								pilotSlug: activeTournament?.pilot_archetype_slug || undefined,
								tournamentId: activeTournament?.tournament_id || null,
								isDemo: inDemo
							})}
					>
						<i class="fa-solid fa-plus" aria-hidden="true"></i>
						<span>Log Round</span>
					</button>
					<a
						href="{inDemo ? '/demo' : '/'}?tournament={encodeURIComponent(
							activeTournament.tournament_id
						)}"
						class="btn-sec"
					>
						<i class="fa-solid fa-table-cells" aria-hidden="true"></i>
						<span>View Lattice</span>
					</a>
					{#if activeTournament.major_event_id}
						<a
							href="{inDemo ? '/demo' : '/'}?major_event={encodeURIComponent(
								activeTournament.major_event_id
							)}&scope=community"
							class="btn-sec"
						>
							<i class="fa-solid fa-users" aria-hidden="true"></i>
							<span>Crew Lattice</span>
						</a>
					{/if}
					<button
						type="button"
						class="btn-sec"
						on:click={() => activeTournament && handleToggleStatus(activeTournament)}
					>
						End Tournament
					</button>
				</div>
			</section>
		{/if}

		{#if tournaments.length > 0}
			<div class="mobile-create-bar">
				<button
					type="button"
					class="btn-pri full"
					aria-expanded={mobileCreateOpen}
					on:click={() => (mobileCreateOpen = !mobileCreateOpen)}
				>
					<i class={`fa-solid ${mobileCreateOpen ? 'fa-chevron-up' : 'fa-plus'}`} aria-hidden="true"
					></i>
					<span>{mobileCreateOpen ? 'Hide Event Form' : 'New Live / Past Event'}</span>
				</button>
			</div>
		{/if}

		<div class="events-grid">
			<section
				class="surface-card create-card"
				class:mobile-visible={mobileCreateOpen || tournaments.length === 0}
			>
				<div class="mode-switch" role="group" aria-label="Event mode">
					<button
						type="button"
						class="mode-btn"
						class:active={formMode === 'active'}
						aria-pressed={formMode === 'active'}
						on:click={() => (formMode = 'active')}
					>
						Start Live Tournament
					</button>
					<button
						type="button"
						class="mode-btn"
						class:active={formMode === 'completed'}
						aria-pressed={formMode === 'completed'}
						on:click={() => (formMode = 'completed')}
					>
						Record Historical Event
					</button>
				</div>

				<form class="create-form" on:submit|preventDefault={handleCreate}>
					{#if majorEvents.length > 0}
						<label class="field">
							<span class="lbl">Major Event (Crew Tag, optional)</span>
							<select
								class="inp"
								bind:value={majorEventId}
								on:change={handleCreateMajorEventChange}
							>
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
						<span class="lbl">Event Name</span>
						<input
							type="text"
							class="inp"
							bind:value={name}
							placeholder="e.g. LobsterCon 2026 or FNM Premodern"
							required
						/>
					</label>

					<div class="row-2">
						<label class="field">
							<span class="lbl">Event Type</span>
							<select class="inp" bind:value={eventType}>
								<option value="paper_local">Paper Local</option>
								<option value="paper_major">Paper Major</option>
								<option value="league">MTGO League</option>
								<option value="challenge">MTGO Challenge</option>
								<option value="testing">Testing</option>
							</select>
						</label>

						<label class="field">
							<span class="lbl">Date</span>
							<input type="date" class="inp mono" bind:value={eventDate} required />
						</label>
					</div>

					<label class="field">
						<span class="lbl">Deck / Archetype</span>
						<select
							class="inp"
							bind:value={pilotArchetypeSlug}
							on:change={handleCreateArchetypeChange}
						>
							<option value="">Unspecified</option>
							{#each archetypeOptions as arch (arch.slug)}
								<option value={arch.slug}>{arch.label}</option>
							{/each}
						</select>
					</label>

					<label class="field">
						<span class="lbl">75-Card Build (optional)</span>
						<select class="inp" bind:value={pilotDecklistId} on:change={handleCreateDecklistChange}>
							<option value="">Any / Archetype Only</option>
							{#each createDecklistOptions as dl (dl.decklist_id)}
								<option value={dl.decklist_id}>
									{dl.version_label}{dl.is_active ? ' (Active)' : ''}
								</option>
							{/each}
						</select>
					</label>

					<label class="field">
						<span class="lbl">Location / Venue (optional)</span>
						<input
							type="text"
							class="inp"
							bind:value={location}
							placeholder="e.g. Boston, MA or MTGO"
						/>
					</label>

					<label class="field">
						<span class="lbl">Notes (optional)</span>
						<textarea
							class="txt"
							rows="2"
							bind:value={notes}
							placeholder="Decklist goals, finish, metagame read..."
						></textarea>
					</label>

					<button type="submit" class="btn-pri full" disabled={creating || !name.trim()}>
						{#if creating}
							Saving…
						{:else if formMode === 'active'}
							Start Live Session (Auto-attaches Rounds)
						{:else}
							Save Historical Event
						{/if}
					</button>
				</form>
			</section>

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
						{@const assigned = matches.filter((m) => m.tournament_id === trn.tournament_id)}
						{@const deckInfo = resolveTournamentDeckDisplay(trn, assigned, decklists, metaEntries)}
						<article class="surface-card trn-card">
							<div class="trn-head">
								<div>
									<div class="trn-badges">
										<span class="status-pill mono" class:live={trn.status === 'active'}>
											{trn.status === 'active' ? 'LIVE' : 'COMPLETED'}
										</span>
										<span class="type-pill mono">{eventTypeLabel(trn.event_type)}</span>
										{#if trn.major_event_id}
											<span class="crew-pill mono">
												<i class="fa-solid fa-users" aria-hidden="true"></i>
												Crew: {resolveMajorEventName(trn.major_event_id)}
											</span>
										{/if}
										{#if deckInfo}
											<span class="deck-pill mono" class:versioned={deckInfo.isVersioned}>
												<i class="fa-solid fa-layer-group" aria-hidden="true"></i>
												{deckInfo.label}{deckInfo.inferred ? ' (from rounds)' : ''}
											</span>
										{/if}
										{#if trn.event_date}
											<span class="date-pill mono">{trn.event_date}</span>
										{/if}
										{#if trn.location}
											<span class="loc-pill">{trn.location}</span>
										{/if}
									</div>
									<h3>{trn.name}</h3>
								</div>

								<div class="trn-record mono">
									<span class="rec-score">
										{trn.stats.wins}-{trn.stats.losses}{trn.stats.draws
											? `-${trn.stats.draws}`
											: ''}
									</span>
									<span class="rec-pct">{formatPct(trn.stats.win_rate)}</span>
								</div>
							</div>

							{#if trn.notes}
								<p class="trn-notes">{trn.notes}</p>
							{/if}

							<div class="trn-actions">
								<a
									href="{inDemo ? '/demo' : '/'}?tournament={encodeURIComponent(trn.tournament_id)}"
									class="btn-sm"
								>
									<i class="fa-solid fa-table-cells" aria-hidden="true"></i>
									<span>View Lattice</span>
								</a>
								{#if trn.major_event_id}
									<a
										href="{inDemo ? '/demo' : '/'}?major_event={encodeURIComponent(
											trn.major_event_id
										)}&scope=community"
										class="btn-sm"
									>
										<i class="fa-solid fa-users" aria-hidden="true"></i>
										<span>Crew Lattice</span>
									</a>
								{/if}
								<button type="button" class="btn-sm" on:click={() => handleCopyMarkdown(trn)}>
									<i
										class={copiedId === trn.tournament_id
											? 'fa-solid fa-check'
											: 'fa-solid fa-copy'}
										aria-hidden="true"
									></i>
									<span>{copiedId === trn.tournament_id ? 'Copied' : 'Copy Markdown'}</span>
								</button>
								<button type="button" class="btn-sm" on:click={() => openDeckEditor(trn)}>
									<i class="fa-solid fa-layer-group" aria-hidden="true"></i>
									<span>{deckInfo ? 'Edit Deck' : 'Set Deck'}</span>
								</button>
								<button
									type="button"
									class="btn-sm"
									on:click={() =>
										(expandedAssignId =
											expandedAssignId === trn.tournament_id ? null : trn.tournament_id)}
								>
									<i class="fa-solid fa-link" aria-hidden="true"></i>
									<span>Assign Matches ({assigned.length})</span>
								</button>
								<button type="button" class="btn-sm" on:click={() => handleToggleStatus(trn)}>
									{trn.status === 'active' ? 'Complete' : 'Reopen'}
								</button>
								{#if confirmDeleteId === trn.tournament_id}
									<button type="button" class="btn-sm danger" on:click={() => handleDelete(trn)}>
										Confirm Delete
									</button>
									<button type="button" class="btn-sm" on:click={() => (confirmDeleteId = null)}>
										Cancel
									</button>
								{:else}
									<button
										type="button"
										class="btn-sm danger"
										on:click={() => (confirmDeleteId = trn.tournament_id)}
										title="Delete event (logged matches are preserved)"
										aria-label="Delete event"
									>
										<i class="fa-solid fa-trash" aria-hidden="true"></i>
									</button>
								{/if}
							</div>

							{#if editingDeckId === trn.tournament_id}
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
											<select
												class="inp"
												bind:value={editDecklistId}
												on:change={handleEditDecklistChange}
											>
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
										<button type="button" class="btn-sm" on:click={() => (editingDeckId = null)}>
											Cancel
										</button>
										<button
											type="button"
											class="btn-sm primary"
											disabled={savingDeck}
											on:click={() => handleSaveDeck(trn)}
										>
											{savingDeck ? 'Saving…' : 'Save Changes'}
										</button>
									</div>
								</div>
							{/if}

							{#if expandedAssignId === trn.tournament_id}
								<div class="assign-panel">
									<div class="assign-col">
										<h4>Attached Rounds ({assigned.length})</h4>
										{#if assigned.length === 0}
											<p class="muted-sm">No rounds attached yet.</p>
										{:else}
											<ul class="match-mini-list">
												{#each assigned as m (m.match_id)}
													<li>
														<span class="mono">
															{m.round_number ? `Rd ${m.round_number} · ` : ''}
															{m.games_won}-{m.games_lost}{m.draws ? `-${m.draws}` : ''} vs {m.opponent_archetype_slug}
														</span>
														<button
															type="button"
															class="mini-btn"
															on:click={() => handleDetachMatch(trn, m.match_id)}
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
												All logged {formatLabel($formatStore)} matches are already assigned.
											</p>
										{:else}
											<ul class="match-mini-list">
												{#each unassignedMatches.slice(0, 12) as m (m.match_id)}
													<li>
														<span class="mono">
															{m.played_utc.slice(0, 10)} · {m.games_won}-{m.games_lost} vs {m.opponent_archetype_slug}
														</span>
														<button
															type="button"
															class="mini-btn add"
															on:click={() => handleAttachMatch(trn, m.match_id)}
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
					{/each}
				{/if}
			</section>
		</div>
	{/if}
</div>

<style>
	.page-wide {
		max-width: 1540px;
		margin: 0 auto;
		padding: 1.25rem 1rem 2rem;
	}
	.mobile-create-bar {
		display: none;
		margin-bottom: 0.75rem;
	}
	.page-header {
		margin-bottom: 0.9rem;
	}
	h1 {
		margin: 0;
		font-size: 1.35rem;
		font-weight: 700;
		letter-spacing: -0.02em;
	}
	.page-sub {
		margin: 0.2rem 0 0;
		font-size: 0.84rem;
		color: var(--color-text-secondary);
	}
	.auth-card,
	.empty-card {
		padding: 1.5rem;
		text-align: center;
		color: var(--color-text-secondary);
	}
	.auth-actions {
		margin-top: 0.85rem;
		display: flex;
		justify-content: center;
	}
	.active-banner {
		padding: 1rem 1.15rem;
		margin-bottom: 1rem;
		border-left: 4px solid var(--color-primary);
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		flex-wrap: wrap;
	}
	.active-badges,
	.trn-badges {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		flex-wrap: wrap;
		margin-bottom: 0.35rem;
	}
	.live-pill,
	.status-pill.live {
		font-size: 0.68rem;
		font-weight: 700;
		padding: 0.12rem 0.45rem;
		border-radius: var(--radius-xs);
		background: var(--color-success-bg);
		border: 1px solid var(--color-success-border);
		color: var(--color-success);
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
	.type-pill,
	.date-pill,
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
		border: 1px solid var(--color-primary);
		color: var(--color-primary);
	}
	.loc-pill {
		font-size: 0.74rem;
		color: var(--color-text-secondary);
	}
	.active-info h2,
	.trn-head h3 {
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
	.events-grid {
		display: grid;
		grid-template-columns: 380px minmax(0, 1fr);
		gap: 1rem;
		align-items: start;
	}
	.create-card {
		padding: 1rem;
		min-width: 0;
		width: 100%;
		box-sizing: border-box;
	}
	.mode-switch {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 0.25rem;
		padding: 3px;
		background: var(--color-bg-secondary);
		border: 1px solid var(--color-border);
		border-radius: var(--radius-sm);
		margin-bottom: 0.85rem;
	}
	.mode-btn {
		border: none;
		background: transparent;
		color: var(--color-text-secondary);
		font-size: 0.78rem;
		font-weight: 600;
		padding: 0.4rem 0.5rem;
		border-radius: var(--radius-xs);
		cursor: pointer;
	}
	.mode-btn.active {
		background: var(--color-bg-elevated);
		color: var(--color-primary);
		box-shadow: var(--shadow-sm);
	}
	.create-form {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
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
		min-width: 0;
		overflow-wrap: break-word;
	}
	.inp,
	.txt {
		width: 100%;
		min-width: 0;
		max-width: 100%;
		box-sizing: border-box;
		padding: 0.45rem 0.65rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--color-border);
		background: var(--color-bg-secondary);
		color: var(--color-text-primary);
		font-size: 0.85rem;
	}
	.inp {
		height: 36px;
	}
	.history-col {
		display: flex;
		flex-direction: column;
		gap: 0.8rem;
	}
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
	.btn-pri,
	.btn-sec,
	.btn-sm {
		border-radius: var(--radius-sm);
		font-weight: 600;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.4rem;
		cursor: pointer;
		text-decoration: none;
	}
	.btn-pri,
	.btn-sec {
		height: 36px;
		padding: 0 0.85rem;
		font-size: 0.84rem;
	}
	.btn-pri.full {
		width: 100%;
	}
	.btn-pri {
		border: 1px solid var(--color-primary);
		background: var(--color-primary);
		color: var(--color-text-on-primary);
	}
	.btn-sec,
	.btn-sm {
		border: 1px solid var(--color-border);
		background: var(--color-bg-secondary);
		color: var(--color-text-primary);
	}
	.btn-sm {
		height: 30px;
		padding: 0 0.6rem;
		font-size: 0.76rem;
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
		.mobile-create-bar {
			display: block;
		}
		.create-card:not(.mobile-visible) {
			display: none;
		}
		.events-grid,
		.assign-panel,
		.row-2 {
			grid-template-columns: 1fr;
		}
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
		.active-actions .btn-pri,
		.active-actions .btn-sec {
			flex: 1 1 130px;
			height: 40px;
		}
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
		.inp,
		.txt {
			font-size: 16px;
		}
	}
</style>
