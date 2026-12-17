<script lang="ts">
	import { fetchDecklists, fetchMatches, fetchTournaments, logMatchBatch } from '$lib/api';
	import Icon from '$lib/components/brand/Icon.svelte';
	import { formatStore, pushToast } from '$lib/stores/app';
	import type { UserProfile } from '$lib/types/lattice';
	import {
		buildFullLedgerJson,
		exportMatchesToCsv,
		parseCsvMatches,
		type CsvImportPreview
	} from '$lib/utils/dataPortability';

	export let user: UserProfile | null = null;

	let exporting = false;
	let csvText = '';
	let preview: CsvImportPreview | null = null;
	let importing = false;

	function triggerDownload(filename: string, content: string, mime: string) {
		const blob = new Blob([content], { type: mime });
		const url = URL.createObjectURL(blob);
		const a = document.createElement('a');
		a.href = url;
		a.download = filename;
		document.body.appendChild(a);
		a.click();
		a.remove();
		URL.revokeObjectURL(url);
	}

	async function handleExport(kind: 'json' | 'csv') {
		if (exporting) return;
		exporting = true;
		try {
			const [mRes, dRes, tRes] = await Promise.all([
				fetchMatches({ limit: 500 }),
				kind === 'json' ? fetchDecklists() : Promise.resolve({ decklists: [] }),
				kind === 'json' ? fetchTournaments() : Promise.resolve({ tournaments: [] })
			]);
			const dateTag = new Date().toISOString().slice(0, 10);
			if (kind === 'csv') {
				const csv = exportMatchesToCsv(mRes.matches || []);
				triggerDownload(`lattice-matches-${dateTag}.csv`, csv, 'text/csv;charset=utf-8');
				pushToast(`Exported ${(mRes.matches || []).length} matches to CSV`, 'success');
			} else {
				const jsonStr = buildFullLedgerJson({
					user,
					matches: mRes.matches || [],
					decklists: dRes.decklists || [],
					tournaments: tRes.tournaments || []
				});
				triggerDownload(`lattice-ledger-${dateTag}.json`, jsonStr, 'application/json');
				pushToast('Exported full Lattice JSON ledger', 'success');
			}
		} catch (e) {
			pushToast(e instanceof Error ? e.message : 'Export failed', 'error');
		} finally {
			exporting = false;
		}
	}

	async function handleFileSelect(event: Event) {
		const input = event.currentTarget as HTMLInputElement;
		const file = input.files?.[0];
		if (!file) return;
		if (file.size > 2 * 1024 * 1024) {
			pushToast('CSV file exceeds 2 MB limit.', 'error');
			return;
		}
		csvText = await file.text();
		preview = parseCsvMatches(csvText, $formatStore);
	}

	function handleParseCsv() {
		if (!csvText.trim()) {
			preview = null;
			return;
		}
		preview = parseCsvMatches(csvText, $formatStore);
	}

	async function handleImportMatches() {
		if (!preview || preview.matches.length === 0 || importing) return;
		importing = true;
		try {
			let created = 0;
			let deduplicated = 0;
			let errorCount = 0;
			const batchSize = 25;
			for (let i = 0; i < preview.matches.length; i += batchSize) {
				const chunk = preview.matches.slice(i, i + batchSize);
				const res = await logMatchBatch(chunk);
				created += res.created || 0;
				deduplicated += res.deduplicated || 0;
				errorCount += (res.errors || []).length;
			}
			const summary = `Imported ${created} match${created === 1 ? '' : 'es'}${
				deduplicated ? ` (${deduplicated} already imported)` : ''
			}${errorCount ? `, ${errorCount} failed` : ''}`;
			pushToast(summary, errorCount > 0 ? 'warning' : 'success');
			if (errorCount === 0) {
				csvText = '';
				preview = null;
			}
		} catch (e) {
			pushToast(e instanceof Error ? e.message : 'CSV import failed', 'error');
		} finally {
			importing = false;
		}
	}
</script>

<section class="surface-card panel-card">
	<div class="section-title-row">
		<div class="card-head">
			<h2><Icon name="cloud-arrow-down" className="title-icon" /> Data Export &amp; CSV Import</h2>
		</div>
	</div>

	<div class="export-row">
		<button
			type="button"
			class="btn-sec btn-sm"
			disabled={exporting}
			on:click={() => handleExport('json')}
		>
			<Icon name="cloud-arrow-down" />
			<span>{exporting ? 'Exporting…' : 'Export Full Ledger (JSON)'}</span>
		</button>
		<button
			type="button"
			class="btn-sec btn-sm"
			disabled={exporting}
			on:click={() => handleExport('csv')}
		>
			<Icon name="file-lines" />
			<span>{exporting ? 'Exporting…' : 'Export Matches (CSV)'}</span>
		</button>
	</div>

	<div class="import-box">
		<div class="import-head">
			<span class="field-label">Import Match History from CSV (idempotent)</span>
			<label class="file-btn btn-sec sm">
				<Icon name="cloud-arrow-up" />
				<span>Choose CSV File</span>
				<input type="file" accept=".csv,text/csv" on:change={handleFileSelect} hidden />
			</label>
		</div>

		<textarea
			class="textarea mono csv-input"
			rows="4"
			bind:value={csvText}
			on:input={() => (preview = null)}
			placeholder={'date,format,pilot_deck,opponent_deck,games_won,games_lost,on_play_g1,won_g1,event_name,notes\n2026-12-01,premodern,landstill,sligh,2,1,true,false,FNM,Warmth carried G2/G3'}
			aria-label="Paste CSV match rows"
		></textarea>

		<div class="import-actions">
			<button
				type="button"
				class="btn-sec sm"
				disabled={!csvText.trim() || importing}
				on:click={handleParseCsv}
			>
				Preview Rows
			</button>
			{#if preview && preview.matches.length > 0}
				<button
					type="button"
					class="btn-pri sm"
					disabled={importing}
					on:click={handleImportMatches}
				>
					{importing
						? 'Importing…'
						: `Import ${preview.matches.length} Match${preview.matches.length === 1 ? '' : 'es'}`}
				</button>
			{/if}
		</div>

		{#if preview}
			<div class="preview-summary mono">
				Ready: {preview.matches.length} valid row{preview.matches.length === 1 ? '' : 's'}
				{#if preview.errors.length > 0}
					· <span class="err-txt">{preview.errors.length} skipped</span>
				{/if}
			</div>
			{#if preview.errors.length > 0}
				<ul class="err-list">
					{#each preview.errors.slice(0, 5) as err}
						<li>Row {err.row}: {err.reason}</li>
					{/each}
				</ul>
			{/if}
		{/if}
	</div>
</section>

<style>
	.card-head h2 :global(.title-icon) {
		color: var(--color-primary);
		font-size: 0.95rem;
	}
	.export-row {
		display: flex;
		flex-wrap: wrap;
		gap: 0.55rem;
	}
	.import-box {
		display: flex;
		flex-direction: column;
		gap: 0.55rem;
		padding-top: 0.75rem;
		border-top: 1px solid var(--color-border-light);
	}
	.import-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		flex-wrap: wrap;
	}
	.file-btn {
		cursor: pointer;
	}
	.csv-input {
		font-size: 0.76rem;
		line-height: 1.45;
	}
	.import-actions {
		display: flex;
		justify-content: flex-end;
		gap: 0.45rem;
		flex-wrap: wrap;
	}
	.preview-summary {
		font-size: 0.76rem;
		color: var(--color-text-secondary);
	}
	.err-txt {
		color: var(--color-error);
		font-weight: 600;
	}
	.err-list {
		margin: 0;
		padding-left: 1.1rem;
		font-size: 0.76rem;
		color: var(--color-error);
	}
	@media (max-width: 640px) {
		.export-row :global(button),
		.import-actions :global(button) {
			width: 100%;
		}
	}
</style>
