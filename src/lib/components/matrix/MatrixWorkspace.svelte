<script lang="ts">
	import KpiStrip from '$lib/components/matrix/KpiStrip.svelte';
	import MatchupDrawer from '$lib/components/matrix/MatchupDrawer.svelte';
	import MatrixMobileCards from '$lib/components/matrix/MatrixMobileCards.svelte';
	import MatrixTable from '$lib/components/matrix/MatrixTable.svelte';
	import MatrixToolbar from '$lib/components/matrix/MatrixToolbar.svelte';
	import RoomMetaStrip from '$lib/components/matrix/RoomMetaStrip.svelte';
	import { formatLabel, openQuickLogModal } from '$lib/stores/app';
	import type {
		ActiveFormatId,
		MacroArchetype,
		MajorEventRecord,
		MatchEditPatch,
		MatchupDiagnosis,
		MatrixResponse,
		PilotDecklist,
		TournamentRecord,
		ViewMode
	} from '$lib/types/lattice';
	import { copyTextWithToast } from '$lib/utils/clipboard';
	import { generateTournamentMarkdownReport } from '$lib/utils/markdownReport';

	export let title: string;
	export let subtitle: string;
	export let format: ActiveFormatId;
	export let matrix: MatrixResponse | null = null;
	export let loading = false;
	export let viewMode: ViewMode = 'personal';
	export let macroFilter: 'all' | MacroArchetype = 'all';
	export let windowFilter: 'all_time' | 'last_30' | 'last_2_months' = 'all_time';
	export let tournamentFilter = '';
	export let majorEventFilter = '';
	export let tournaments: TournamentRecord[] = [];
	export let majorEvents: MajorEventRecord[] = [];
	export let decklists: PilotDecklist[] = [];
	export let smoothed = false;
	export let focusPilotSlug: string | null = null;
	export let defaultWindowLabel = 'All Logged Matches';
	export let isDemo = false;

	export let drawerOpen = false;
	export let drawerLoading = false;
	export let diagnosis: MatchupDiagnosis | null = null;
	export let drawerMetaPct = 0;

	export let onSelectCell: (pilotSlug: string, oppSlug: string, total: number) => void;
	export let onUpdateMatch: ((matchId: string, patch: MatchEditPatch) => Promise<void>) | null =
		null;
	export let onDeleteMatch: ((matchId: string) => Promise<void>) | null = null;

	let exported = false;

	$: focusedRow = matrix?.rows.find((r) => r.pilot_archetype_slug === focusPilotSlug);
	$: activeKpis = focusedRow ? focusedRow.summary : matrix?.kpis;
	$: focusLabel = focusedRow
		? focusedRow.active_version_label || focusedRow.canonical_name
		: 'All Pilot Decks';
	$: activeTournament = tournaments.find((t) => t.tournament_id === tournamentFilter) ?? null;
	$: activeMajorEvent = majorEvents.find((m) => m.major_event_id === majorEventFilter) ?? null;

	async function handleExportMarkdown() {
		if (!matrix) return;
		const activeDl = decklists.find((d) => d.is_active) ?? (isDemo ? decklists[0] : null) ?? null;
		const windowLabel = activeMajorEvent
			? `${activeMajorEvent.name}${activeMajorEvent.event_date ? ` (${activeMajorEvent.event_date})` : ''} [Crew]`
			: activeTournament
				? `${activeTournament.name}${activeTournament.event_date ? ` (${activeTournament.event_date})` : ''}`
				: defaultWindowLabel;
		const md = generateTournamentMarkdownReport(matrix, focusPilotSlug, activeDl, windowLabel);
		const copied = await copyTextWithToast(
			md,
			'Markdown report copied to clipboard',
			'Clipboard unavailable in this browser context'
		);
		if (copied) {
			exported = true;
			window.setTimeout(() => (exported = false), 2200);
		}
	}
</script>

<header class="page-header">
	<h1>{title}</h1>
	<p class="page-sub">{subtitle}</p>
</header>

{#if activeKpis}
	<KpiStrip summary={activeKpis} {format} {smoothed} {focusLabel} />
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

{#if matrix?.room_meta}
	<RoomMetaStrip roomMeta={matrix.room_meta} />
{/if}

{#if loading && !matrix}
	<div class="surface-card empty-card">Loading matchup lattice…</div>
{:else if matrix && matrix.rows.length > 0}
	<div class="desktop-matrix">
		<MatrixTable
			{matrix}
			{viewMode}
			{focusPilotSlug}
			onFocusPilot={(slug) => (focusPilotSlug = slug)}
			{onSelectCell}
		/>
	</div>
	<div class="mobile-matrix">
		<MatrixMobileCards {matrix} {viewMode} {onSelectCell} />
	</div>
{:else}
	<div class="surface-card empty-card">
		<p>No matches logged for {formatLabel(format)} yet.</p>
		<div class="auth-actions">
			<button type="button" class="btn-pri" on:click={() => openQuickLogModal({ isDemo })}>
				Log Your First Match
			</button>
		</div>
	</div>
{/if}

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
			tournamentId: isDemo ? null : tournamentFilter || null,
			isDemo
		});
	}}
	{onUpdateMatch}
	{onDeleteMatch}
/>

<style>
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
