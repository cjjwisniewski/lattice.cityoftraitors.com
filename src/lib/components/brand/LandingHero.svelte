<script lang="ts">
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
			<span class="preview-meta mono">Sample · MTGTop8 Field-Weighted</span>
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
					{#each previewRows as row (row.pilot)}
						<tr>
							<td class="col-pilot">{row.pilot}</td>
							<td class="col-pfield mono">{row.pField}</td>
							{#each row.cells as cell}
								<td class="heat-cell {cell.cls}">
									<span class="cell-wr mono">{cell.wr}</span>
									<span class="cell-rec mono">{cell.rec}</span>
								</td>
							{/each}
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</div>

	<div class="action-bar">
		<div class="action-bar-copy">
			<strong>Try the interactive demo without signing in.</strong>
			<span>
				Browse a seeded Premodern matrix, inspect package deltas and play/draw splits, and log
				rounds offline or via MCP.
			</span>
		</div>
		<div class="action-bar-buttons">
			<a href="/demo" class="btn-pri">
				<i class="fa-solid fa-flask" aria-hidden="true"></i>
				<span>Open Demo</span>
			</a>
			<button type="button" class="btn-sec" on:click={onOpenDiscord}>
				<i class="fa-brands fa-discord" aria-hidden="true"></i>
				<span>Join Discord</span>
			</button>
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
	.action-bar {
		margin-top: 1.15rem;
		padding: 1.1rem 1.25rem;
		border-radius: var(--radius-md);
		background: var(--color-bg-elevated);
		border: 1px solid var(--color-border);
		border-left: 3px solid var(--color-etherium);
		box-shadow: var(--shadow-sm);
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1.15rem;
		text-align: left;
		flex-wrap: wrap;
	}
	.action-bar-copy {
		display: flex;
		flex-direction: column;
		gap: 0.22rem;
		flex: 1 1 300px;
		font-size: 0.85rem;
		color: var(--color-text-secondary);
		line-height: 1.45;
	}
	.action-bar-copy strong {
		color: var(--color-text-primary);
		font-size: 0.94rem;
		font-weight: 600;
	}
	.action-bar-buttons {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		flex-wrap: wrap;
	}
	@media (max-width: 640px) {
		.action-bar-buttons {
			width: 100%;
			flex-direction: column;
			align-items: stretch;
		}
		.action-bar-buttons :global(.btn-pri),
		.action-bar-buttons :global(.btn-sec) {
			width: 100%;
			height: 40px;
		}
	}
</style>
