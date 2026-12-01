<script lang="ts">
	import { onMount } from 'svelte';
	import {
		deleteMatch,
		fetchDecklists,
		fetchMatchupDiagnosis,
		fetchMatrix,
		getLoginUrl
	} from '$lib/api';
	import KpiStrip from '$lib/components/matrix/KpiStrip.svelte';
	import MatchupDrawer from '$lib/components/matrix/MatchupDrawer.svelte';
	import MatrixMobileCards from '$lib/components/matrix/MatrixMobileCards.svelte';
	import MatrixTable from '$lib/components/matrix/MatrixTable.svelte';
	import MatrixToolbar from '$lib/components/matrix/MatrixToolbar.svelte';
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
		MatchupDiagnosis,
		MatrixResponse,
		PilotDecklist,
		ViewMode
	} from '$lib/types/lattice';
	import { generateTournamentMarkdownReport } from '$lib/utils/markdownReport';

	let matrix: MatrixResponse | null = null;
	let decklists: PilotDecklist[] = [];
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

	async function loadMatrix() {
		if (!$isAuthenticatedStore) return;
		loading = true;
		try {
			const [mat, dls] = await Promise.all([
				fetchMatrix({
					format: $formatStore,
					scope: viewMode,
					smoothed,
					last_n_matches: windowFilter === 'last_30' ? 30 : null,
					timeframe: windowFilter === 'last_2_months' ? 'last_2_months' : null,
					macro: macroFilter
				}),
				fetchDecklists($formatStore).catch(() => ({ decklists: [] }))
			]);
			matrix = mat;
			decklists = dls.decklists || [];
		} catch (err) {
			pushToast(err instanceof Error ? err.message : 'Failed to load matrix', 'error');
		} finally {
			loading = false;
		}
	}

	onMount(() => {
		const onSaved = () => loadMatrix();
		window.addEventListener('lattice:match-saved', onSaved);
		return () => window.removeEventListener('lattice:match-saved', onSaved);
	});

	$: if (
		$isAuthenticatedStore &&
		$formatStore &&
		viewMode &&
		macroFilter &&
		windowFilter !== undefined &&
		smoothed !== undefined
	) {
		loadMatrix();
	}

	$: projectedMatrix = matrix ? projectOptimisticMatrix(matrix, $outboxStore) : null;
	$: focusedRow = projectedMatrix?.rows.find((r) => r.pilot_archetype_slug === focusPilotSlug);
	$: activeKpis = focusedRow ? focusedRow.summary : projectedMatrix?.kpis;
	$: focusLabel = focusedRow
		? focusedRow.active_version_label || focusedRow.canonical_name
		: 'All Pilot Decks';

	async function handleSelectCell(pilotSlug: string, oppSlug: string, total: number) {
		if (total === 0) {
			openQuickLogModal({ pilotSlug, opponentSlug: oppSlug });
			return;
		}
		drawerOpen = true;
		drawerLoading = true;
		drawerMetaPct =
			projectedMatrix?.columns.find((c) => c.archetype_slug === oppSlug)?.meta_share_pct ?? 0;
		try {
			diagnosis = await fetchMatchupDiagnosis({
				format: $formatStore,
				pilot_deck: pilotSlug,
				opponent_deck: oppSlug
			});
		} catch (err) {
			pushToast(err instanceof Error ? err.message : 'Failed to load diagnosis', 'error');
		} finally {
			drawerLoading = false;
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
					opponent_deck: diagnosis.opponent_archetype.slug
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
		const md = generateTournamentMarkdownReport(projectedMatrix, focusPilotSlug, activeDl);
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
		<section class="surface-card welcome-card">
			<h1>Matchup Matrix</h1>
			<p class="welcome-sub">
				Competitive Magic: The Gathering matchup telemetry, field-weighted performance (<span
					class="mono">P_field</span
				>), and decklist package deltas for Premodern and Legacy.
			</p>
			<div class="welcome-actions">
				<a href={getLoginUrl('/')} class="btn-primary">
					<i class="fa-brands fa-discord" aria-hidden="true"></i>
					<span>Continue with Discord</span>
				</a>
				<a href="/demo" class="btn-secondary">Explore Interactive Demo</a>
			</div>
		</section>
	{:else}
		<header class="page-header">
			<div>
				<h1>Matchup Matrix</h1>
				<p class="page-sub">
					{formatLabel($formatStore)} field-weighted telemetry · Click any cell to inspect play/draw &
					card splits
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
			bind:smoothed
			{exported}
			onExportMarkdown={handleExportMarkdown}
		/>

		{#if loading && !projectedMatrix}
			<div class="surface-card empty-card">Loading matchup matrix…</div>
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
		openQuickLogModal({ pilotSlug, opponentSlug: oppSlug });
	}}
	onDeleteMatch={handleDeleteMatch}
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
	.empty-card,
	.welcome-card {
		padding: 1.75rem;
		text-align: center;
	}
	.welcome-card {
		max-width: 640px;
		margin: 2rem auto;
	}
	.welcome-sub {
		color: var(--color-text-secondary);
		font-size: 0.92rem;
		margin: 0.5rem 0 1.25rem;
	}
	.welcome-actions {
		display: flex;
		justify-content: center;
		gap: 0.65rem;
		flex-wrap: wrap;
	}
	.btn-primary,
	.btn-secondary {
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
	}
	.btn-primary {
		border: 1px solid var(--color-primary);
		background: var(--color-primary);
		color: var(--color-text-on-primary);
	}
	.btn-secondary {
		border: 1px solid var(--color-border);
		background: var(--color-bg-secondary);
		color: var(--color-text-primary);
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
