<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import {
		deleteMatch,
		fetchDecklists,
		fetchMatchupDiagnosis,
		fetchMatrix,
		fetchTournaments
	} from '$lib/api';
	import LandingHero from '$lib/components/brand/LandingHero.svelte';
	import DiscordInviteModal from '$lib/components/layout/DiscordInviteModal.svelte';
	import KpiStrip from '$lib/components/matrix/KpiStrip.svelte';
	import MatchupDrawer from '$lib/components/matrix/MatchupDrawer.svelte';
	import MatrixMobileCards from '$lib/components/matrix/MatrixMobileCards.svelte';
	import MatrixTable from '$lib/components/matrix/MatrixTable.svelte';
	import MatrixToolbar from '$lib/components/matrix/MatrixToolbar.svelte';
	import RoomMetaStrip from '$lib/components/matrix/RoomMetaStrip.svelte';
	import { projectOptimisticMatrix } from '$lib/offline/outbox';
	import {
		formatLabel,
		formatStore,
		openQuickLogModal,
		outboxStore,
		pushToast
	} from '$lib/stores/app';
	import { authCheckedStore, isAuthenticatedStore } from '$lib/stores/auth';
	import type {
		MacroArchetype,
		MajorEventRecord,
		MatchupDiagnosis,
		MatrixResponse,
		PilotDecklist,
		TournamentRecord,
		ViewMode
	} from '$lib/types/lattice';
	import { generateTournamentMarkdownReport } from '$lib/utils/markdownReport';

	let matrix: MatrixResponse | null = null;
	let decklists: PilotDecklist[] = [];
	let tournaments: TournamentRecord[] = [];
	let majorEvents: MajorEventRecord[] = [];
	let tournamentFilter = '';
	let majorEventFilter = '';
	let loading = false;
	let viewMode: ViewMode = 'personal';
	let macroFilter: 'all' | MacroArchetype = 'all';
	let windowFilter: 'all_time' | 'last_30' | 'last_2_months' = 'all_time';
	let smoothed = false;
	let focusPilotSlug: string | null = null;
	let exported = false;

	let drawerOpen = false;
	let drawerLoading = false;
	let diagnosis: MatchupDiagnosis | null = null;
	let drawerMetaPct = 0;
	let showDiscordModal = false;
	let hydratedTournamentParam = false;
	let previousFormat: typeof $formatStore | null = null;
	let loadSeq = 0;
	let diagSeq = 0;

	async function loadMatrix() {
		if (!$isAuthenticatedStore) return;
		const seq = ++loadSeq;
		loading = true;
		try {
			const [mat, dls, trns] = await Promise.all([
				fetchMatrix({
					format: $formatStore,
					scope: viewMode,
					smoothed,
					last_n_matches: windowFilter === 'last_30' ? 30 : null,
					timeframe: windowFilter === 'last_2_months' ? 'last_2_months' : null,
					tournament_id: tournamentFilter || null,
					major_event_id: majorEventFilter || null,
					macro: macroFilter
				}),
				fetchDecklists($formatStore).catch(() => ({ decklists: [] })),
				fetchTournaments({ format: $formatStore }).catch(() => ({
					tournaments: [],
					major_events: []
				}))
			]);
			if (seq !== loadSeq) return;
			matrix = mat;
			decklists = dls.decklists || [];
			tournaments = trns.tournaments || [];
			majorEvents = trns.major_events || [];
		} catch (err) {
			if (seq !== loadSeq) return;
			pushToast(err instanceof Error ? err.message : 'Failed to load lattice', 'error');
		} finally {
			if (seq === loadSeq) {
				loading = false;
			}
		}
	}

	onMount(() => {
		const urlTrn = $page.url.searchParams.get('tournament') || '';
		const urlMe = $page.url.searchParams.get('major_event') || '';
		const urlScope = $page.url.searchParams.get('scope') || '';
		if (urlMe) {
			majorEventFilter = urlMe;
			tournamentFilter = '';
		} else if (urlTrn) {
			tournamentFilter = urlTrn;
		}
		if (urlScope === 'personal' || urlScope === 'community' || urlScope === 'delta') {
			viewMode = urlScope;
		} else if (urlMe) {
			viewMode = 'community';
		}
		previousFormat = $formatStore;
		hydratedTournamentParam = true;
		const onSaved = () => loadMatrix();
		window.addEventListener('lattice:match-saved', onSaved);
		return () => window.removeEventListener('lattice:match-saved', onSaved);
	});

	$: if (hydratedTournamentParam && previousFormat !== null && $formatStore !== previousFormat) {
		previousFormat = $formatStore;
		tournamentFilter = '';
		majorEventFilter = '';
		focusPilotSlug = null;
		drawerOpen = false;
		diagnosis = null;
	}

	$: if (
		hydratedTournamentParam &&
		typeof window !== 'undefined' &&
		$page.url.pathname === '/' &&
		(($page.url.searchParams.get('tournament') || '') !== tournamentFilter ||
			($page.url.searchParams.get('major_event') || '') !== majorEventFilter ||
			($page.url.searchParams.get('scope') || '') !== (majorEventFilter ? viewMode : ''))
	) {
		const nextUrl = new URL($page.url);
		if (tournamentFilter) {
			nextUrl.searchParams.set('tournament', tournamentFilter);
		} else {
			nextUrl.searchParams.delete('tournament');
		}
		if (majorEventFilter) {
			nextUrl.searchParams.set('major_event', majorEventFilter);
			nextUrl.searchParams.set('scope', viewMode);
		} else {
			nextUrl.searchParams.delete('major_event');
			nextUrl.searchParams.delete('scope');
		}
		goto(`${nextUrl.pathname}${nextUrl.search}`, {
			replaceState: true,
			keepFocus: true,
			noScroll: true
		});
	}

	$: if (
		hydratedTournamentParam &&
		$isAuthenticatedStore &&
		$formatStore &&
		viewMode &&
		macroFilter &&
		windowFilter !== undefined &&
		tournamentFilter !== undefined &&
		majorEventFilter !== undefined &&
		smoothed !== undefined
	) {
		loadMatrix();
	}

	$: projectedMatrix = matrix
		? projectOptimisticMatrix(matrix, $outboxStore, {
				tournamentId: tournamentFilter || null,
				majorEventId: majorEventFilter || null
			})
		: null;
	$: focusedRow = projectedMatrix?.rows.find((r) => r.pilot_archetype_slug === focusPilotSlug);
	$: activeKpis = focusedRow ? focusedRow.summary : projectedMatrix?.kpis;
	$: focusLabel = focusedRow
		? focusedRow.active_version_label || focusedRow.canonical_name
		: 'All Pilot Decks';
	$: activeTournament = tournaments.find((t) => t.tournament_id === tournamentFilter) ?? null;
	$: activeMajorEvent = majorEvents.find((m) => m.major_event_id === majorEventFilter) ?? null;

	async function handleSelectCell(pilotSlug: string, oppSlug: string, total: number) {
		if (total === 0) {
			openQuickLogModal({
				pilotSlug,
				opponentSlug: oppSlug,
				tournamentId: tournamentFilter || null
			});
			return;
		}
		const seq = ++diagSeq;
		drawerOpen = true;
		drawerLoading = true;
		drawerMetaPct =
			projectedMatrix?.columns.find((c) => c.archetype_slug === oppSlug)?.meta_share_pct ?? 0;
		try {
			const nextDiag = await fetchMatchupDiagnosis({
				format: $formatStore,
				pilot_deck: pilotSlug,
				opponent_deck: oppSlug,
				tournament_id: tournamentFilter || null,
				major_event_id: majorEventFilter || null
			});
			if (seq !== diagSeq) return;
			diagnosis = nextDiag;
		} catch (err) {
			if (seq !== diagSeq) return;
			pushToast(err instanceof Error ? err.message : 'Failed to load diagnosis', 'error');
		} finally {
			if (seq === diagSeq) {
				drawerLoading = false;
			}
		}
	}

	async function handleDeleteMatch(matchId: string) {
		try {
			await deleteMatch(matchId);
			pushToast('Match deleted', 'success');
			if (diagnosis) {
				diagnosis = await fetchMatchupDiagnosis({
					format: $formatStore,
					pilot_deck: diagnosis.pilot_archetype.slug,
					opponent_deck: diagnosis.opponent_archetype.slug,
					tournament_id: tournamentFilter || null,
					major_event_id: majorEventFilter || null
				});
			}
			await loadMatrix();
		} catch (err) {
			pushToast(err instanceof Error ? err.message : 'Delete failed', 'error');
		}
	}

	async function handleExportMarkdown() {
		if (!projectedMatrix) return;
		const activeDl = decklists.find((d) => d.is_active) ?? null;
		const windowLabel = activeMajorEvent
			? `${activeMajorEvent.name}${activeMajorEvent.event_date ? ` (${activeMajorEvent.event_date})` : ''} [Crew]`
			: activeTournament
				? `${activeTournament.name}${activeTournament.event_date ? ` (${activeTournament.event_date})` : ''}`
				: 'All Logged Matches';
		const md = generateTournamentMarkdownReport(
			projectedMatrix,
			focusPilotSlug,
			activeDl,
			windowLabel
		);
		try {
			await navigator.clipboard.writeText(md);
			exported = true;
			pushToast('Markdown report copied to clipboard', 'success');
			window.setTimeout(() => (exported = false), 2200);
		} catch {
			pushToast('Clipboard permission unavailable', 'warning');
		}
	}
</script>

<div class="page-wide">
	{#if !$authCheckedStore}
		<div class="surface-card empty-card">Loading session…</div>
	{:else if !$isAuthenticatedStore}
		<LandingHero onOpenDiscord={() => (showDiscordModal = true)} />
	{:else}
		<header class="page-header">
			<div>
				<h1>Matchup Matrix</h1>
				<p class="page-sub">
					{formatLabel($formatStore)} field-weighted results · Click any cell to inspect play/draw
					&amp; card splits
				</p>
			</div>
		</header>

		{#if activeKpis}
			<KpiStrip summary={activeKpis} format={$formatStore} {smoothed} {focusLabel} />
		{/if}

		<MatrixToolbar
			bind:viewMode
			bind:macroFilter
			bind:windowFilter
			bind:tournamentFilter
			bind:majorEventFilter
			{tournaments}
			{majorEvents}
			bind:smoothed
			{exported}
			onExportMarkdown={handleExportMarkdown}
		/>

		{#if projectedMatrix?.room_meta}
			<RoomMetaStrip roomMeta={projectedMatrix.room_meta} />
		{/if}

		{#if loading && !projectedMatrix}
			<div class="surface-card empty-card">Loading matchup lattice…</div>
		{:else if projectedMatrix && projectedMatrix.rows.length > 0}
			<div class="desktop-matrix">
				<MatrixTable
					matrix={projectedMatrix}
					{viewMode}
					{focusPilotSlug}
					onFocusPilot={(slug) => (focusPilotSlug = slug)}
					onSelectCell={handleSelectCell}
				/>
			</div>
			<div class="mobile-matrix">
				<MatrixMobileCards matrix={projectedMatrix} {viewMode} onSelectCell={handleSelectCell} />
			</div>
		{:else}
			<div class="surface-card empty-card">
				<p>No matches logged for {formatLabel($formatStore)} yet.</p>
				<button type="button" class="btn-primary" on:click={() => openQuickLogModal()}>
					Log Your First Match
				</button>
			</div>
		{/if}
	{/if}
</div>

<MatchupDrawer
	open={drawerOpen}
	loading={drawerLoading}
	{diagnosis}
	opponentMetaPct={drawerMetaPct}
	onClose={() => (drawerOpen = false)}
	onQuickLog={(pilotSlug, oppSlug) => {
		drawerOpen = false;
		openQuickLogModal({
			pilotSlug,
			opponentSlug: oppSlug,
			tournamentId: tournamentFilter || null
		});
	}}
	onDeleteMatch={handleDeleteMatch}
/>

<DiscordInviteModal bind:open={showDiscordModal} />

<style>
	.page-wide {
		max-width: 1540px;
		margin: 0 auto;
		padding: 1.25rem 1rem 2rem;
	}
	.page-header {
		margin-bottom: 0.85rem;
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
	.empty-card {
		padding: 1.75rem;
		text-align: center;
	}
	.btn-primary {
		height: 38px;
		padding: 0 1rem;
		border-radius: var(--radius-sm);
		font-size: 0.86rem;
		font-weight: 600;
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
		cursor: pointer;
		text-decoration: none;
		border: 1px solid var(--color-primary);
		background: var(--color-primary);
		color: var(--color-text-on-primary);
	}
	.mobile-matrix {
		display: none;
	}
	@media (max-width: 768px) {
		.desktop-matrix {
			display: none;
		}
		.mobile-matrix {
			display: block;
		}
	}
</style>
