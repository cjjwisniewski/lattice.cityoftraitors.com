<script lang="ts">
	import { onMount } from 'svelte';
	import { fetchDecklists, fetchMatrix, fetchTournaments } from '$lib/api';
	import { formatLabel, formatStore, pushToast } from '$lib/stores/app';
	import type { MatrixResponse, PilotDecklist, TournamentRecord } from '$lib/types/lattice';
	import { generateTournamentMarkdownReport } from '$lib/utils/markdownReport';

	let matrix: MatrixResponse | null = null;
	let decklists: PilotDecklist[] = [];
	let tournaments: TournamentRecord[] = [];
	let selectedTournamentId = '';
	let selectedPilot = '';
	let preview = '';

	async function loadTournaments() {
		try {
			const res = await fetchTournaments({ format: $formatStore });
			tournaments = res.tournaments || [];
		} catch {
			tournaments = [];
		}
	}

	onMount(loadTournaments);

	$: if ($formatStore) {
		selectedTournamentId = '';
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
		await navigator.clipboard.writeText(preview);
		pushToast('Copied Markdown report', 'success');
	}
</script>

<section class="surface-card card">
	<div class="card-head">
		<div>
			<h2>Tournament Report Markdown Exporter</h2>
			<p class="sub">
				Generate a City of Traitors-ready Markdown table from your {formatLabel($formatStore)} data.
			</p>
		</div>
		<div class="actions">
			<button type="button" class="btn-sec" on:click={buildReport}>Generate Preview</button>
			{#if preview}
				<button type="button" class="btn-pri" on:click={copyReport}>Copy Markdown</button>
			{/if}
		</div>
	</div>

	<div class="filters-row">
		<label class="flt-field">
			<span class="flt-lbl">Event / Tournament</span>
			<select class="select-inp" bind:value={selectedTournamentId} on:change={buildReport}>
				<option value="">All Logged Matches</option>
				{#each tournaments as trn (trn.tournament_id)}
					<option value={trn.tournament_id}>
						{trn.name}{trn.event_date ? ` (${trn.event_date})` : ''}
					</option>
				{/each}
			</select>
		</label>

		{#if matrix && matrix.rows.length > 1}
			<label class="flt-field">
				<span class="flt-lbl">Pilot Archetype</span>
				<select class="select-inp" bind:value={selectedPilot} on:change={buildReport}>
					{#each matrix.rows as r (r.pilot_archetype_slug)}
						<option value={r.pilot_archetype_slug}>{r.canonical_name}</option>
					{/each}
				</select>
			</label>
		{/if}
	</div>

	{#if preview}
		<pre class="md-preview mono">{preview}</pre>
	{/if}
</section>

<style>
	.card {
		padding: 1rem;
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}
	.card-head {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 0.75rem;
		flex-wrap: wrap;
	}
	h2 {
		margin: 0;
		font-size: 1rem;
	}
	.sub {
		margin: 0.2rem 0 0;
		font-size: 0.82rem;
		color: var(--color-text-secondary);
	}
	.actions {
		display: flex;
		gap: 0.45rem;
	}
	.filters-row {
		display: flex;
		gap: 0.75rem;
		flex-wrap: wrap;
	}
	.flt-field {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}
	.flt-lbl {
		font-size: 0.72rem;
		font-weight: 600;
		color: var(--color-text-secondary);
		text-transform: uppercase;
		letter-spacing: 0.04em;
	}
	.select-inp {
		height: 34px;
		max-width: 280px;
		padding: 0 0.6rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--color-border);
		background: var(--color-bg-secondary);
		color: var(--color-text-primary);
	}
	.md-preview {
		margin: 0;
		padding: 0.75rem;
		border-radius: var(--radius-sm);
		background: var(--color-bg-secondary);
		border: 1px solid var(--color-border-light);
		font-size: 0.76rem;
		overflow-x: auto;
		white-space: pre-wrap;
	}
	.btn-sec,
	.btn-pri {
		height: 34px;
		padding: 0 0.8rem;
		border-radius: var(--radius-sm);
		font-size: 0.82rem;
		font-weight: 600;
		cursor: pointer;
	}
	.btn-sec {
		border: 1px solid var(--color-border);
		background: var(--color-bg-secondary);
	}
	.btn-pri {
		border: 1px solid var(--color-primary);
		background: var(--color-primary);
		color: var(--color-text-on-primary);
	}
</style>
