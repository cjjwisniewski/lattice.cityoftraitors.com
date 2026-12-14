<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/stores';
	import MatrixWorkspace from '$lib/components/matrix/MatrixWorkspace.svelte';
	import {
		DEMO_DECKLISTS,
		DEMO_MAJOR_EVENTS,
		DEMO_MATCHES,
		DEMO_TOURNAMENTS,
		buildDemoDiagnosis,
		buildDemoMatrixForMajorEvent,
		buildDemoMatrixForTournament
	} from '$lib/data/demoData';
	import { projectOptimisticMatrix } from '$lib/offline/outbox';
	import {
		addDemoMatch,
		demoMatchesStore,
		enterDemoMode,
		formatLabel,
		formatStore,
		openQuickLogModal
	} from '$lib/stores/app';
	import { isAuthenticatedStore } from '$lib/stores/auth';
	import type {
		ActiveFormatId,
		MacroArchetype,
		MatchupDiagnosis,
		QueuedMatch,
		ViewMode
	} from '$lib/types/lattice';

	let viewMode: ViewMode = 'personal';
	let macroFilter: 'all' | MacroArchetype = 'all';
	let windowFilter: 'all_time' | 'last_30' | 'last_2_months' = 'all_time';
	let tournamentFilter = '';
	let majorEventFilter = '';
	let smoothed = false;
	let focusPilotSlug: string | null = null;
	let previousFormat: ActiveFormatId | null = null;

	let drawerOpen = false;
	let diagnosis: MatchupDiagnosis | null = null;
	let drawerMetaPct = 0;

	$: if (previousFormat !== null && $formatStore !== previousFormat) {
		previousFormat = $formatStore;
		tournamentFilter = '';
		majorEventFilter = '';
		focusPilotSlug = null;
		drawerOpen = false;
		diagnosis = null;
	}

	$: formatMatches = DEMO_MATCHES.filter((m) => m.format_id === $formatStore);
	$: formatTournaments = DEMO_TOURNAMENTS.filter((t) => t.format_id === $formatStore);
	$: formatMajorEvents = DEMO_MAJOR_EVENTS.filter((m) => m.format_id === $formatStore);
	$: formatDecklists = DEMO_DECKLISTS.filter((d) => d.format_id === $formatStore);
	$: formatLocalDemoMatches = $demoMatchesStore.filter((m) => m.format_id === $formatStore);

	$: baseWithFlag = majorEventFilter
		? buildDemoMatrixForMajorEvent(majorEventFilter, smoothed, viewMode, $formatStore)
		: buildDemoMatrixForTournament(tournamentFilter || null, formatMatches, smoothed, $formatStore);
	$: projected = projectOptimisticMatrix(baseWithFlag, formatLocalDemoMatches, {
		tournamentId: tournamentFilter || null,
		majorEventId: majorEventFilter || null
	});
	$: filteredMatrix = {
		...projected,
		columns:
			macroFilter === 'all'
				? projected.columns
				: projected.columns.filter((c) => c.macro_archetype === macroFilter)
	};

	function handleSelectCell(pilotSlug: string, oppSlug: string, total: number) {
		if (total === 0) {
			openQuickLogModal({
				pilotSlug,
				opponentSlug: oppSlug,
				tournamentId: tournamentFilter || null,
				isDemo: true
			});
			return;
		}
		drawerMetaPct =
			filteredMatrix.columns.find((c) => c.archetype_slug === oppSlug)?.meta_share_pct ?? 0;
		const fullDiag = buildDemoDiagnosis(pilotSlug, oppSlug, $formatStore);
		diagnosis = tournamentFilter
			? {
					...fullDiag,
					match_history: fullDiag.match_history.filter((m) => m.tournament_id === tournamentFilter)
				}
			: fullDiag;
		drawerOpen = true;
	}

	onMount(() => {
		previousFormat = $formatStore;
		if (!$isAuthenticatedStore) {
			enterDemoMode();
		}
		const urlTrn = $page.url.searchParams.get('tournament');
		const urlMe = $page.url.searchParams.get('major_event');
		const urlScope = $page.url.searchParams.get('scope');
		if (urlMe) {
			const foundMe = DEMO_MAJOR_EVENTS.find((m) => m.major_event_id === urlMe);
			if (foundMe) {
				if (foundMe.format_id === 'legacy' || foundMe.format_id === 'premodern') {
					formatStore.set(foundMe.format_id);
					previousFormat = foundMe.format_id;
				}
				majorEventFilter = urlMe;
			}
		} else if (urlTrn) {
			const foundTrn = DEMO_TOURNAMENTS.find((t) => t.tournament_id === urlTrn);
			if (foundTrn) {
				if (foundTrn.format_id === 'legacy' || foundTrn.format_id === 'premodern') {
					formatStore.set(foundTrn.format_id);
					previousFormat = foundTrn.format_id;
				}
				tournamentFilter = urlTrn;
			}
		}
		if (urlScope === 'personal' || urlScope === 'community' || urlScope === 'delta') {
			viewMode = urlScope;
		} else if (urlMe) {
			viewMode = 'community';
		}
		const handleDemoSaved = (event: Event) => {
			const custom = event as CustomEvent<{ match?: QueuedMatch; isDemo?: boolean }>;
			if (custom.detail?.isDemo && custom.detail.match) {
				addDemoMatch(custom.detail.match);
			}
		};
		window.addEventListener('lattice:match-saved', handleDemoSaved);
		return () => window.removeEventListener('lattice:match-saved', handleDemoSaved);
	});
</script>

<svelte:head>
	<title>Demo | Lattice</title>
</svelte:head>

<div class="page-wide">
	<MatrixWorkspace
		title="{formatLabel($formatStore)} Matchup Matrix"
		subtitle="Sample {formatLabel(
			$formatStore
		)} data (local only) · Click any cell to inspect play/draw splits, package deltas, and nemesis cards"
		format={$formatStore}
		matrix={filteredMatrix}
		bind:viewMode
		bind:macroFilter
		bind:windowFilter
		bind:tournamentFilter
		bind:majorEventFilter
		tournaments={formatTournaments}
		majorEvents={formatMajorEvents}
		decklists={formatDecklists}
		bind:smoothed
		bind:focusPilotSlug
		defaultWindowLabel="Demo {formatLabel($formatStore)} Sample"
		isDemo={true}
		bind:drawerOpen
		{diagnosis}
		{drawerMetaPct}
		onSelectCell={handleSelectCell}
	/>
</div>
