<script lang="ts">
	import { onMount } from 'svelte';
	import KpiStrip from '$lib/components/matrix/KpiStrip.svelte';
	import MatchupDrawer from '$lib/components/matrix/MatchupDrawer.svelte';
	import MatrixMobileCards from '$lib/components/matrix/MatrixMobileCards.svelte';
	import MatrixTable from '$lib/components/matrix/MatrixTable.svelte';
	import MatrixToolbar from '$lib/components/matrix/MatrixToolbar.svelte';
	import { DEMO_DECKLISTS, DEMO_MATRIX, buildDemoDiagnosis } from '$lib/data/demoData';
	import { projectOptimisticMatrix } from '$lib/offline/outbox';
	import { enterDemoMode, openQuickLogModal, pushToast } from '$lib/stores/app';
	import { isAuthenticatedStore } from '$lib/stores/auth';
	import type {
		MacroArchetype,
		MatchupDiagnosis,
		MatrixResponse,
		QueuedMatch,
		ViewMode
	} from '$lib/types/lattice';
	import { generateTournamentMarkdownReport } from '$lib/utils/markdownReport';

	let localDemoMatches: QueuedMatch[] = [];
	let viewMode: ViewMode = 'personal';
	let macroFilter: 'all' | MacroArchetype = 'all';
	let windowFilter: 'all_time' | 'last_30' | 'last_2_months' = 'all_time';
	let smoothed = false;
	let focusPilotSlug: string | null = null;
	let exported = false;

	let drawerOpen = false;
	let diagnosis: MatchupDiagnosis | null = null;
	let drawerMetaPct = 0;

	$: baseWithFlag = { ...DEMO_MATRIX, smoothed } as MatrixResponse;
	$: projected = projectOptimisticMatrix(baseWithFlag, localDemoMatches);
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

	function handleSelectCell(pilotSlug: string, oppSlug: string, total: number) {
		if (total === 0) {
			openQuickLogModal({ pilotSlug, opponentSlug: oppSlug, isDemo: true });
			return;
		}
		drawerMetaPct =
			filteredMatrix.columns.find((c) => c.archetype_slug === oppSlug)?.meta_share_pct ?? 0;
		diagnosis = buildDemoDiagnosis(pilotSlug, oppSlug);
		drawerOpen = true;
	}

	async function handleExportMarkdown() {
		const md = generateTournamentMarkdownReport(
			filteredMatrix,
			focusPilotSlug,
			DEMO_DECKLISTS[0],
			'Demo Premodern Sample'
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
		if (!$isAuthenticatedStore) {
			enterDemoMode();
		}
	});
</script>

<div class="page-wide">
	<header class="page-header">
		<h1>Premodern Matchup Matrix</h1>
		<p class="page-sub">
			Interactive sandbox preview · Click any cell to inspect play/draw splits, package deltas, and
			nemesis cards
		</p>
	</header>

	<KpiStrip summary={activeKpis} format="premodern" {smoothed} {focusLabel} />

	<MatrixToolbar
		bind:viewMode
		bind:macroFilter
		bind:windowFilter
		bind:smoothed
		{exported}
		onExportMarkdown={handleExportMarkdown}
	/>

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
		padding: 1.25rem 1rem 0;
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
