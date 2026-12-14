<script lang="ts">
	import { fetchDecklists, fetchMatrix, fetchTournaments } from '$lib/api';
	import Icon from '$lib/components/brand/Icon.svelte';
	import { formatLabel, formatStore, pushToast } from '$lib/stores/app';
	import type { MatrixResponse, PilotDecklist, TournamentRecord } from '$lib/types/lattice';
	import { copyTextWithToast } from '$lib/utils/clipboard';
	import { generateTournamentMarkdownReport } from '$lib/utils/markdownReport';

	let matrix: MatrixResponse | null = null;
	let decklists: PilotDecklist[] = [];
	let tournaments: TournamentRecord[] = [];
	let selectedTournamentId = '';
	let selectedPilot = '';
	let preview = '';
	let trnSeq = 0;

	async function loadTournaments() {
		const seq = ++trnSeq;
		try {
			const res = await fetchTournaments({ format: $formatStore });
			if (seq !== trnSeq) return;
			tournaments = res.tournaments || [];
		} catch {
			if (seq !== trnSeq) return;
			tournaments = [];
		}
	}

	$: if ($formatStore) {
		selectedTournamentId = '';
		selectedPilot = '';
		matrix = null;
		preview = '';
		loadTournaments();
	}

	async function buildReport() {
		try {
			const [mat, dls] = await Promise.all([
				fetchMatrix({
					format: $formatStore,
					scope: 'personal',
					smoothed: false,
					tournament_id: selectedTournamentId || null
				}),
				fetchDecklists($formatStore)
			]);
			matrix = mat;
			decklists = dls.decklists || [];
			const focus = selectedPilot || matrix.rows[0]?.pilot_archetype_slug || null;
			const activeDl = decklists.find((d) => d.archetype_slug === focus && d.is_active) ?? null;
			const chosenTrn = tournaments.find((t) => t.tournament_id === selectedTournamentId) ?? null;
			const label = chosenTrn
				? `${chosenTrn.name}${chosenTrn.event_date ? ` (${chosenTrn.event_date})` : ''}`
				: 'All Logged Matches';
			preview = generateTournamentMarkdownReport(matrix, focus, activeDl, label);
		} catch (err) {
			pushToast(err instanceof Error ? err.message : 'Could not build report', 'error');
		}
	}

	async function copyReport() {
		if (!preview) return;
		await copyTextWithToast(preview, 'Copied Markdown report');
	}
</script>

<section class="surface-card panel-card">
	<div class="section-title-row">
		<div class="card-title-text">
			<h2>
				<Icon name="file-lines" className="title-icon" />
				Tournament Report Markdown Exporter
			</h2>
			<p class="sub">
				Generate a City of Traitors-ready Markdown table from your {formatLabel($formatStore)} data.
			</p>
		</div>
	</div>

	<div class="filters-row">
		<label class="field">
			<span class="field-label">Event / Tournament</span>
			<select class="select" bind:value={selectedTournamentId} on:change={buildReport}>
				<option value="">All Logged Matches</option>
				{#each tournaments as trn (trn.tournament_id)}
					<option value={trn.tournament_id}>
						{trn.name}{trn.event_date ? ` (${trn.event_date})` : ''}
					</option>
				{/each}
			</select>
		</label>

		{#if matrix && matrix.rows.length > 1}
			<label class="field">
				<span class="field-label">Pilot Archetype</span>
				<select class="select" bind:value={selectedPilot} on:change={buildReport}>
					{#each matrix.rows as r (r.pilot_archetype_slug)}
						<option value={r.pilot_archetype_slug}>{r.canonical_name}</option>
					{/each}
				</select>
			</label>
		{/if}
	</div>

	<div class="actions">
		<button type="button" class="btn-sec" on:click={buildReport}>Generate Preview</button>
		{#if preview}
			<button type="button" class="btn-pri" on:click={copyReport}>Copy Markdown</button>
		{/if}
	</div>

	{#if preview}
		<pre class="md-preview mono">{preview}</pre>
	{/if}
</section>

<style>
	.card-title-text {
		min-width: 0;
	}
	h2 :global(.title-icon) {
		color: var(--color-primary);
		font-size: 0.95rem;
	}
	.sub {
		margin: 0.2rem 0 0;
		font-size: 0.84rem;
		color: var(--color-text-secondary);
	}
	.actions {
		display: flex;
		justify-content: flex-end;
		gap: 0.45rem;
		flex-wrap: wrap;
	}
	.filters-row {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
		gap: 0.75rem;
	}
	.md-preview {
		margin: 0;
		padding: 0.75rem;
		border-radius: var(--radius-sm);
		background: var(--color-bg-secondary);
		border: 1px solid var(--color-border-light);
		font-size: 0.76rem;
		overflow-x: auto;
		white-space: pre;
	}
	@media (max-width: 640px) {
		.actions {
			flex-direction: column;
		}
		.actions :global(.btn-sec),
		.actions :global(.btn-pri) {
			width: 100%;
		}
	}
</style>
