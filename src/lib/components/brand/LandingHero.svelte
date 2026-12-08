<script lang="ts">
	import Icon from '$lib/components/brand/Icon.svelte';
	import { formatLabel, formatStore } from '$lib/stores/app';
	import type { ActiveFormatId } from '$lib/types/lattice';

	interface PreviewCell {
		wr: string;
		rec: string;
		cls: string;
		split: string;
		delta: string;
	}

	interface PreviewRow {
		pilot: string;
		pField: string;
		cells: PreviewCell[];
	}

	interface PreviewDataset {
		opponents: Array<{ name: string; share: string }>;
		rows: PreviewRow[];
	}

	const previewByFormat: Record<ActiveFormatId, PreviewDataset> = {
		premodern: {
			opponents: [
				{ name: 'Stiflenought', share: '14.2%' },
				{ name: 'Replenish', share: '11.8%' },
				{ name: 'Sligh', share: '9.6%' },
				{ name: 'The Rock', share: '8.4%' }
			],
			rows: [
				{
					pilot: 'UW Landstill',
					pField: '58.4%',
					cells: [
						{
							wr: '64.3%',
							rec: '9-5',
							cls: 'heat-pos-strong',
							split: 'Play 5-2 · Draw 4-3',
							delta: '+2 Humility +14.2% Δ'
						},
						{
							wr: '41.7%',
							rec: '5-7',
							cls: 'heat-neg-mild',
							split: 'Play 4-3 · Draw 1-4',
							delta: '+2 Seal of Cleansing +26.7% Δ'
						},
						{
							wr: '60.0%',
							rec: '6-4',
							cls: 'heat-pos-strong',
							split: 'Play 3-2 · Draw 3-2',
							delta: '+2 Warmth +18.0% Δ'
						},
						{
							wr: '54.5%',
							rec: '6-5',
							cls: 'heat-even',
							split: 'Play 4-2 · Draw 2-3',
							delta: 'Nemesis: Pernicious Deed -19.4%'
						}
					]
				},
				{
					pilot: 'Replenish',
					pField: '53.1%',
					cells: [
						{
							wr: '36.4%',
							rec: '4-7',
							cls: 'heat-neg-strong',
							split: 'Play 3-3 · Draw 1-4',
							delta: 'Nemesis: Stifle -22.1%'
						},
						{
							wr: '50.0%',
							rec: '4-4',
							cls: 'heat-even',
							split: 'Play 3-1 · Draw 1-3',
							delta: '+2 Annul +12.5% Δ'
						},
						{
							wr: '71.4%',
							rec: '10-4',
							cls: 'heat-pos-strong',
							split: 'Play 6-1 · Draw 4-3',
							delta: '+4 Parallax Wave +19.2% Δ'
						},
						{
							wr: '57.1%',
							rec: '8-6',
							cls: 'heat-pos-mild',
							split: 'Play 5-2 · Draw 3-4',
							delta: '+2 City of Solitude +15.0% Δ'
						}
					]
				},
				{
					pilot: 'Stiflenought',
					pField: '55.8%',
					cells: [
						{
							wr: '40.0%',
							rec: '4-6',
							cls: 'heat-neg-mild',
							split: 'Play 3-2 · Draw 1-4',
							delta: 'Mirror: +2 Blue Elemental Blast'
						},
						{
							wr: '66.7%',
							rec: '8-4',
							cls: 'heat-pos-strong',
							split: 'Play 5-1 · Draw 3-3',
							delta: '+3 Annul +21.0% Δ'
						},
						{
							wr: '52.9%',
							rec: '9-8',
							cls: 'heat-even',
							split: 'Play 6-3 · Draw 3-5',
							delta: '+3 Hydroblast +11.8% Δ'
						},
						{
							wr: '58.3%',
							rec: '7-5',
							cls: 'heat-pos-mild',
							split: 'Play 4-2 · Draw 3-3',
							delta: 'Nemesis: Cabal Therapy -14.6%'
						}
					]
				}
			]
		},
		legacy: {
			opponents: [
				{ name: 'UB Reanimator', share: '14.8%' },
				{ name: 'Red Stompy', share: '11.4%' },
				{ name: 'Eldrazi Aggro', share: '9.7%' },
				{ name: 'RUG Delver', share: '8.5%' }
			],
			rows: [
				{
					pilot: 'Red Stompy',
					pField: '56.2%',
					cells: [
						{
							wr: '45.5%',
							rec: '5-6',
							cls: 'heat-even',
							split: 'Play 3-2 · Draw 2-4',
							delta: '+2 Faerie Macabre +24.5% Δ'
						},
						{
							wr: '57.1%',
							rec: '4-3',
							cls: 'heat-pos-mild',
							split: 'Play 3-1 · Draw 1-2',
							delta: 'On Play +35.0% Δ'
						},
						{
							wr: '66.7%',
							rec: '6-3',
							cls: 'heat-pos-strong',
							split: 'Play 4-1 · Draw 2-2',
							delta: '+2 Magus of the Moon +18.3% Δ'
						},
						{
							wr: '75.0%',
							rec: '6-2',
							cls: 'heat-pos-strong',
							split: 'Play 3-1 · Draw 3-1',
							delta: '+4 Chalice of the Void +22.0% Δ'
						}
					]
				},
				{
					pilot: 'UB Reanimator',
					pField: '58.8%',
					cells: [
						{
							wr: '50.0%',
							rec: '5-5',
							cls: 'heat-even',
							split: 'Play 3-2 · Draw 2-3',
							delta: '+2 Surgical Extraction +11.2% Δ'
						},
						{
							wr: '63.6%',
							rec: '7-4',
							cls: 'heat-pos-strong',
							split: 'Play 4-2 · Draw 3-2',
							delta: '+2 Brazen Borrower +14.8% Δ'
						},
						{
							wr: '62.5%',
							rec: '5-3',
							cls: 'heat-pos-strong',
							split: 'Play 3-1 · Draw 2-2',
							delta: 'Nemesis: Leyline of the Void -21.0%'
						},
						{
							wr: '55.6%',
							rec: '5-4',
							cls: 'heat-pos-mild',
							split: 'Play 3-2 · Draw 2-2',
							delta: '+3 Barrowgoyf +16.7% Δ'
						}
					]
				},
				{
					pilot: 'RUG Delver',
					pField: '52.4%',
					cells: [
						{
							wr: '44.4%',
							rec: '4-5',
							cls: 'heat-neg-mild',
							split: 'Play 3-2 · Draw 1-3',
							delta: 'Nemesis: Psychic Frog -18.5%'
						},
						{
							wr: '37.5%',
							rec: '3-5',
							cls: 'heat-neg-strong',
							split: 'Play 2-2 · Draw 1-3',
							delta: 'Nemesis: Chalice of the Void -25.0%'
						},
						{
							wr: '57.1%',
							rec: '4-3',
							cls: 'heat-pos-mild',
							split: 'Play 3-1 · Draw 1-2',
							delta: '+4 Wasteland +14.0% Δ'
						},
						{
							wr: '50.0%',
							rec: '4-4',
							cls: 'heat-even',
							split: 'Play 2-2 · Draw 2-2',
							delta: '+2 Pyroblast +9.5% Δ'
						}
					]
				}
			]
		}
	};

	let selectedRowIdx = 0;
	let selectedColIdx = 1;

	$: activeDataset = previewByFormat[$formatStore] ?? previewByFormat.premodern;
	$: selectedRow = activeDataset.rows[selectedRowIdx] ?? activeDataset.rows[0];
	$: selectedOpp = activeDataset.opponents[selectedColIdx] ?? activeDataset.opponents[0];
	$: selectedCell = selectedRow.cells[selectedColIdx] ?? selectedRow.cells[0];

	function selectCell(rowIdx: number, colIdx: number): void {
		selectedRowIdx = rowIdx;
		selectedColIdx = colIdx;
	}
</script>

<div class="home-container">
	<div class="search-hero">
		<h1 class="hero-title">Matchup tracking for Premodern and Legacy.</h1>
		<p class="hero-prompt">
			Log matches, weigh your results against MTGTop8 field shares (<span class="mono"
				>P<sub>field</sub></span
			>), and see which flex slots and sideboard cards are actually pulling their weight.
		</p>
	</div>

	<div
		class="preview-shell surface-card"
		aria-label={`Sample ${formatLabel($formatStore)} matchup matrix preview`}
	>
		<div class="preview-bar">
			<span class="preview-title">{formatLabel($formatStore)} Matchup Matrix</span>
			<span class="preview-meta mono">Click any cell · MTGTop8 Field-Weighted</span>
		</div>
		<div class="preview-scroll">
			<table class="preview-table">
				<thead>
					<tr>
						<th class="col-pilot">Pilot Deck</th>
						<th class="col-pfield mono">P<sub>field</sub></th>
						{#each activeDataset.opponents as opp (opp.name)}
							<th>
								<span class="opp-name">{opp.name}</span>
								<span class="opp-share mono">{opp.share}</span>
							</th>
						{/each}
					</tr>
				</thead>
				<tbody>
					{#each activeDataset.rows as row, rowIdx (row.pilot)}
						<tr>
							<td class="col-pilot">{row.pilot}</td>
							<td class="col-pfield mono">{row.pField}</td>
							{#each row.cells as cell, colIdx}
								{@const isSelected = selectedRowIdx === rowIdx && selectedColIdx === colIdx}
								<td class="heat-cell {cell.cls}" class:selected={isSelected}>
									<button
										type="button"
										class="cell-btn"
										aria-pressed={isSelected}
										aria-label={`${row.pilot} vs. ${activeDataset.opponents[colIdx].name}: ${cell.rec} (${cell.wr})`}
										on:click={() => selectCell(rowIdx, colIdx)}
									>
										<span class="cell-wr mono">{cell.wr}</span>
										<span class="cell-rec mono">{cell.rec}</span>
									</button>
								</td>
							{/each}
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
		<div class="preview-footer">
			<div class="diagnostic-readout" aria-live="polite">
				<span class="readout-pairing mono">
					{selectedRow.pilot} vs. {selectedOpp.name} &middot; {selectedCell.rec} ({selectedCell.wr})
				</span>
				<span class="readout-sep" aria-hidden="true">&middot;</span>
				<span class="readout-split mono">{selectedCell.split}</span>
				<span class="readout-sep" aria-hidden="true">&middot;</span>
				<span class="readout-delta mono">{selectedCell.delta}</span>
			</div>
			<div class="preview-footer-actions">
				<a href="/demo" class="btn-pri btn-sm">
					<Icon name="flask" />
					<span>Open Demo</span>
				</a>
			</div>
		</div>
	</div>
</div>

<style>
	.home-container {
		text-align: left;
		padding: 2rem 1.25rem 3rem;
		max-width: 920px;
		margin: 0 auto;
	}
	.search-hero {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.5rem;
		margin-bottom: 1.5rem;
	}
	.hero-title {
		margin: 0;
		font-size: clamp(1.55rem, 3vw, 2.05rem);
		font-weight: 700;
		letter-spacing: -0.03em;
		line-height: 1.15;
		color: var(--color-text-primary);
	}
	.hero-prompt {
		margin: 0;
		color: var(--color-text-secondary);
		font-size: 0.94rem;
		max-width: 620px;
		line-height: 1.5;
	}
	.preview-shell {
		overflow: hidden;
		text-align: left;
	}
	.preview-bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		padding: 0.65rem 1rem;
		background: var(--color-bg-secondary);
		border-bottom: 1px solid var(--color-border);
	}
	.preview-title {
		font-size: 0.84rem;
		font-weight: 600;
		color: var(--color-text-primary);
	}
	.preview-meta {
		font-size: 0.72rem;
		color: var(--color-text-muted);
	}
	.preview-scroll {
		overflow-x: auto;
	}
	.preview-table {
		width: 100%;
		border-collapse: collapse;
		min-width: 580px;
	}
	.preview-table th,
	.preview-table td {
		padding: 0.55rem 0.7rem;
		border-bottom: 1px solid var(--color-border-light);
		border-right: 1px solid var(--color-border-light);
		text-align: center;
	}
	.preview-table td.heat-cell {
		padding: 0;
	}
	.preview-table tr:last-child td {
		border-bottom: none;
	}
	.preview-table th:last-child,
	.preview-table td:last-child {
		border-right: none;
	}
	.preview-table thead th {
		background: var(--color-bg-elevated);
		border-bottom: 1px solid var(--color-border);
		font-size: 0.76rem;
		font-weight: 600;
		color: var(--color-text-secondary);
	}
	.preview-table .col-pilot {
		text-align: left;
		font-size: 0.84rem;
		font-weight: 600;
		color: var(--color-text-primary);
		min-width: 130px;
	}
	.preview-table .col-pfield {
		font-size: 0.82rem;
		font-weight: 600;
		color: var(--color-primary);
		width: 78px;
	}
	.opp-name {
		display: block;
		color: var(--color-text-primary);
	}
	.opp-share {
		display: block;
		font-size: 0.68rem;
		font-weight: 400;
		color: var(--color-text-muted);
	}
	.cell-btn {
		width: 100%;
		padding: 0.55rem 0.7rem;
		border: none;
		background: transparent;
		color: inherit;
		cursor: pointer;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		transition: box-shadow var(--transition-fast);
	}
	.cell-btn:hover {
		box-shadow: inset 0 0 0 1.5px var(--color-border-hover);
	}
	.heat-cell.selected .cell-btn {
		box-shadow: inset 0 0 0 2px var(--color-primary);
	}
	.cell-wr {
		display: block;
		font-size: 0.85rem;
		font-weight: 600;
		line-height: 1.2;
	}
	.cell-rec {
		display: block;
		font-size: 0.69rem;
		opacity: 0.8;
	}
	.preview-footer {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.85rem 1.15rem;
		padding: 0.75rem 1rem;
		background: var(--color-bg-secondary);
		border-top: 1px solid var(--color-border);
		flex-wrap: wrap;
	}
	.diagnostic-readout {
		display: flex;
		align-items: baseline;
		flex-wrap: wrap;
		gap: 0.25rem 0.45rem;
		flex: 1 1 320px;
		font-size: 0.77rem;
		line-height: 1.45;
		color: var(--color-text-secondary);
	}
	.readout-pairing {
		font-weight: 600;
		color: var(--color-text-primary);
	}
	.readout-split {
		color: var(--color-text-secondary);
	}
	.readout-delta {
		color: var(--color-etherium);
		font-weight: 500;
	}
	.readout-sep {
		color: var(--color-text-muted);
	}
	.preview-footer-actions {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		flex-wrap: wrap;
	}
	@media (max-width: 768px) {
		.home-container {
			padding: 1.4rem 1rem 2.25rem;
		}
	}
	@media (max-width: 640px) {
		.preview-footer {
			flex-direction: column;
			align-items: stretch;
		}
		.preview-footer-actions {
			width: 100%;
			flex-direction: column;
			align-items: stretch;
		}
		.preview-footer-actions :global(.btn-pri),
		.preview-footer-actions :global(.btn-sec) {
			width: 100%;
			height: 40px;
		}
	}
</style>
