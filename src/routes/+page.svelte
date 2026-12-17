<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import {
		deleteMatch,
		fetchDecklists,
		fetchMatchupDiagnosis,
		fetchMatrix,
		fetchTournaments,
		updateMatch
	} from '$lib/api';
	import LandingHero from '$lib/components/brand/LandingHero.svelte';
	import MatrixWorkspace from '$lib/components/matrix/MatrixWorkspace.svelte';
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
		MatchEditPatch,
		MatchupDiagnosis,
		MatrixResponse,
		PilotDecklist,
		TournamentRecord,
		ViewMode
	} from '$lib/types/lattice';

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

	let drawerOpen = false;
	let drawerLoading = false;
	let diagnosis: MatchupDiagnosis | null = null;
	let drawerMetaPct = 0;
	let hydratedTournamentParam = false;
	let previousFormat: typeof $formatStore | null = null;
	let loadSeq = 0;
	let contextSeq = 0;
	let diagSeq = 0;

	async function loadFormatContext(fmt: typeof $formatStore) {
		if (!$isAuthenticatedStore) return;
		const seq = ++contextSeq;
		try {
			const [dls, trns] = await Promise.all([
				fetchDecklists(fmt).catch(() => ({ decklists: [] })),
				fetchTournaments({ format: fmt }).catch(() => ({
					tournaments: [],
					major_events: []
				}))
			]);
			if (seq !== contextSeq) return;
			decklists = dls.decklists || [];
			tournaments = trns.tournaments || [];
			majorEvents = trns.major_events || [];
		} catch {
			// Non-critical context error; matrix can still render
		}
	}

	async function loadMatrix() {
		if (!$isAuthenticatedStore) return;
		const seq = ++loadSeq;
		loading = true;
		try {
			const mat = await fetchMatrix({
				format: $formatStore,
				scope: viewMode,
				smoothed,
				last_n_matches: windowFilter === 'last_30' ? 30 : null,
				timeframe: windowFilter === 'last_2_months' ? 'last_2_months' : null,
				tournament_id: tournamentFilter || null,
				major_event_id: majorEventFilter || null,
				macro: macroFilter
			});
			if (seq !== loadSeq) return;
			matrix = mat;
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
		const onSaved = () => {
			loadMatrix();
			loadFormatContext($formatStore);
		};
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

	$: if (hydratedTournamentParam && $isAuthenticatedStore && $formatStore) {
		loadFormatContext($formatStore);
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

	async function handleUpdateMatch(matchId: string, patch: MatchEditPatch) {
		try {
			await updateMatch(matchId, patch);
			pushToast('Match updated', 'success');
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
			pushToast(err instanceof Error ? err.message : 'Update failed', 'error');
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
</script>

<div class="page-wide">
	{#if !$authCheckedStore}
		<div class="surface-card empty-card">Loading session…</div>
	{:else if !$isAuthenticatedStore}
		<LandingHero />
	{:else}
		<MatrixWorkspace
			title="Matchup Matrix"
			subtitle="{formatLabel(
				$formatStore
			)} field-weighted results · Click any cell to inspect play/draw & card splits"
			format={$formatStore}
			matrix={projectedMatrix}
			{loading}
			bind:viewMode
			bind:macroFilter
			bind:windowFilter
			bind:tournamentFilter
			bind:majorEventFilter
			{tournaments}
			{majorEvents}
			{decklists}
			bind:smoothed
			bind:focusPilotSlug
			bind:drawerOpen
			{drawerLoading}
			{diagnosis}
			{drawerMetaPct}
			onSelectCell={handleSelectCell}
			onUpdateMatch={handleUpdateMatch}
			onDeleteMatch={handleDeleteMatch}
		/>
	{/if}
</div>
