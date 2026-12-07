<script lang="ts">
	import Icon from '$lib/components/brand/Icon.svelte';

	export let onOpenDiscord: () => void;

	const previewOpponents = [
		{ name: 'Stiflenought', share: '14.2%' },
		{ name: 'Replenish', share: '11.8%' },
		{ name: 'Sligh', share: '9.6%' },
		{ name: 'The Rock', share: '8.4%' }
	];

	const previewRows = [
		{
			pilot: 'UW Landstill',
			pField: '58.4%',
			cells: [
				{ wr: '64.3%', rec: '9-5', cls: 'heat-pos-strong' },
				{ wr: '41.7%', rec: '5-7', cls: 'heat-neg-mild' },
				{ wr: '60.0%', rec: '6-4', cls: 'heat-pos-strong' },
				{ wr: '54.5%', rec: '6-5', cls: 'heat-even' }
			]
		},
		{
			pilot: 'Replenish',
			pField: '53.1%',
			cells: [
				{ wr: '36.4%', rec: '4-7', cls: 'heat-neg-strong' },
				{ wr: '50.0%', rec: '4-4', cls: 'heat-even' },
				{ wr: '71.4%', rec: '10-4', cls: 'heat-pos-strong' },
				{ wr: '57.1%', rec: '8-6', cls: 'heat-pos-mild' }
			]
		},
		{
			pilot: 'Stiflenought',
			pField: '55.8%',
			cells: [
				{ wr: '40.0%', rec: '4-6', cls: 'heat-neg-mild' },
				{ wr: '66.7%', rec: '8-4', cls: 'heat-pos-strong' },
				{ wr: '52.9%', rec: '9-8', cls: 'heat-even' },
				{ wr: '58.3%', rec: '7-5', cls: 'heat-pos-mild' }
			]
		}
	];

	let selectedRowIdx = 0;
	let selectedColIdx = 1;

	$: selectedRow = previewRows[selectedRowIdx];
	$: selectedOpp = previewOpponents[selectedColIdx];
	$: selectedCell = selectedRow.cells[selectedColIdx];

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

	<div class="preview-shell surface-card" aria-label="Sample Premodern matchup matrix preview">
		<div class="preview-bar">
			<span class="preview-title">Premodern Matchup Matrix</span>
			<span class="preview-meta mono">Click any cell · MTGTop8 Field-Weighted</span>
		</div>
		<div class="preview-scroll">
			<table class="preview-table">
				<thead>
					<tr>
						<th class="col-pilot">Pilot Deck</th>
						<th class="col-pfield mono">P<sub>field</sub></th>
						{#each previewOpponents as opp (opp.name)}
							<th>
								<span class="opp-name">{opp.name}</span>
								<span class="opp-share mono">{opp.share}</span>
							</th>
						{/each}
					</tr>
				</thead>
				<tbody>
					{#each previewRows as row, rowIdx (row.pilot)}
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
										aria-label={`${row.pilot} vs. ${previewOpponents[colIdx].name}: ${cell.rec} (${cell.wr})`}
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
				<a href="/demo" class="readout-link">
					Play/Draw &amp; Package Deltas available in demo &rarr;
				</a>
			</div>
			<div class="preview-footer-actions">
				<a href="/demo" class="btn-pri btn-sm">
					<Icon name="flask" />
					<span>Open Demo</span>
				</a>
				<button type="button" class="btn-sec btn-sm" on:click={onOpenDiscord}>
					<Icon name="discord" />
					<span>Join Discord</span>
				</button>
			</div>
		</div>
	</div>
</div>

<style>
	.home-container {
		text-align: center;
		padding: 2.25rem 1.25rem 3rem;
		max-width: 920px;
		margin: 0 auto;
	}
	.search-hero {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.6rem;
		margin-bottom: 1.75rem;
	}
	.hero-title {
		margin: 0;
		font-size: clamp(1.65rem, 3.2vw, 2.2rem);
		font-weight: 700;
		letter-spacing: -0.03em;
		line-height: 1.15;
		color: var(--color-text-primary);
	}
	.hero-prompt {
		margin: 0;
		color: var(--color-text-secondary);
		font-size: 0.96rem;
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
		font-size: 0.78rem;
		line-height: 1.45;
		color: var(--color-text-secondary);
	}
	.readout-pairing {
		font-weight: 600;
		color: var(--color-text-primary);
	}
	.readout-sep {
		color: var(--color-text-muted);
	}
	.readout-link {
		color: var(--color-primary);
		font-weight: 500;
		text-decoration: none;
	}
	.readout-link:hover {
		text-decoration: underline;
	}
	.preview-footer-actions {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		flex-wrap: wrap;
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
