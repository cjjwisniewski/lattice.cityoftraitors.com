<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/stores';
	import KpiStrip from '$lib/components/matrix/KpiStrip.svelte';
	import MatchupDrawer from '$lib/components/matrix/MatchupDrawer.svelte';
	import MatrixMobileCards from '$lib/components/matrix/MatrixMobileCards.svelte';
	import MatrixTable from '$lib/components/matrix/MatrixTable.svelte';
	import MatrixToolbar from '$lib/components/matrix/MatrixToolbar.svelte';
	import RoomMetaStrip from '$lib/components/matrix/RoomMetaStrip.svelte';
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
		openQuickLogModal,
		pushToast
	} from '$lib/stores/app';
	import { isAuthenticatedStore } from '$lib/stores/auth';
	import type {
		ActiveFormatId,
		MacroArchetype,
		MatchupDiagnosis,
		QueuedMatch,
		ViewMode
	} from '$lib/types/lattice';
	import { generateTournamentMarkdownReport } from '$lib/utils/markdownReport';

	let viewMode: ViewMode = 'personal';
	let macroFilter: 'all' | MacroArchetype = 'all';
	let windowFilter: 'all_time' | 'last_30' | 'last_2_months' = 'all_time';
	let tournamentFilter = '';
	let majorEventFilter = '';
	let smoothed = false;
	let focusPilotSlug: string | null = null;
	let exported = false;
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
	$: focusedRow = filteredMatrix.rows.find((r) => r.pilot_archetype_slug === focusPilotSlug);
	$: activeKpis = focusedRow ? focusedRow.summary : filteredMatrix.kpis;
	$: focusLabel = focusedRow
		? focusedRow.active_version_label || focusedRow.canonical_name
		: 'All Pilot Decks';
	$: activeTournament =
		formatTournaments.find((t) => t.tournament_id === tournamentFilter) ?? null;
	$: activeMajorEvent =
		formatMajorEvents.find((m) => m.major_event_id === majorEventFilter) ?? null;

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

	async function handleExportMarkdown() {
		const windowLabel = activeMajorEvent
			? `${activeMajorEvent.name} [Crew]`
			: activeTournament
				? activeTournament.name
				: `Demo ${formatLabel($formatStore)} Sample`;
		const activeDl = formatDecklists.find((d) => d.is_active) ?? formatDecklists[0] ?? null;
		const md = generateTournamentMarkdownReport(
			filteredMatrix,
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
			pushToast('Clipboard unavailable in this browser context', 'warning');
		}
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
	<header class="page-header">
		<h1>{formatLabel($formatStore)} Matchup Matrix</h1>
		<p class="page-sub">
			Sample {formatLabel($formatStore)} data (local only) · Click any cell to inspect play/draw
			splits, package deltas, and nemesis cards
		</p>
	</header>

	<KpiStrip summary={activeKpis} format={$formatStore} {smoothed} {focusLabel} />

	<MatrixToolbar
		bind:viewMode
		bind:macroFilter
		bind:windowFilter
		bind:tournamentFilter
		bind:majorEventFilter
		tournaments={formatTournaments}
		majorEvents={formatMajorEvents}
		bind:smoothed
		{exported}
		onExportMarkdown={handleExportMarkdown}
	/>

	{#if filteredMatrix.room_meta}
		<RoomMetaStrip roomMeta={filteredMatrix.room_meta} />
	{/if}

	<div class="desktop-matrix">
		<MatrixTable
			matrix={filteredMatrix}
			{viewMode}
			{focusPilotSlug}
			onFocusPilot={(slug) => (focusPilotSlug = slug)}
			onSelectCell={handleSelectCell}
		/>
	</div>
	<div class="mobile-matrix">
		<MatrixMobileCards matrix={filteredMatrix} {viewMode} onSelectCell={handleSelectCell} />
	</div>
</div>

<MatchupDrawer
	open={drawerOpen}
	{diagnosis}
	opponentMetaPct={drawerMetaPct}
	onClose={() => (drawerOpen = false)}
	onQuickLog={(pilotSlug, oppSlug) => {
		drawerOpen = false;
		openQuickLogModal({ pilotSlug, opponentSlug: oppSlug, isDemo: true });
	}}
/>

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
