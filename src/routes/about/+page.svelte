<script lang="ts">
	import { demoModeStore } from '$lib/stores/app';
	import { isAuthenticatedStore } from '$lib/stores/auth';

	const metrics = [
		{
			name: 'Field-Weighted Performance (P_field)',
			icon: 'fa-chart-line',
			description:
				'Weighted average of your archetype matchup win rates scaled by each opponent archetype’s current MTGTop8 metagame share.'
		},
		{
			name: 'Field Coverage %',
			icon: 'fa-chart-pie',
			description:
				'Percentage of the active format metagame represented across opponents you have actually played against.'
		},
		{
			name: 'Execution Spread (P_field − Raw Win %)',
			icon: 'fa-scale-balanced',
			description:
				'Shows whether your raw record outperforms or trails your expected field-weighted win rate based on pairing strength.'
		},
		{
			name: 'Pilot Delta (Δ_pilot)',
			icon: 'fa-gauge-high',
			description:
				'Compares your personal matchup win rate against anonymized City of Traitors community performance in the same pairing.'
		},
		{
			name: 'Bayesian Smoothing (k = 4)',
			icon: 'fa-sliders',
			description:
				'Optional conjugate prior toward 50% so small samples (1–0 or 0–1) do not swing win-rate estimates disproportionately.'
		},
		{
			name: 'Package Delta & Nemesis Delta',
			icon: 'fa-code-compare',
			description:
				'Measures card-level win-rate deltas across 75-card decklist revisions (grouping simultaneous swaps to prevent confounding) and flags opponent hate cards correlated with losses.'
		}
	];

	const mcpTools = [
		{
			name: 'get_metagame_snapshot',
			desc: 'MTGTop8 metagame shares, macro-archetype breakdowns, and staple card inclusion rates.'
		},
		{
			name: 'get_performance_matrix',
			desc: 'Personal, community, or delta matchup win rates with Field-Weighted Performance (P_field).'
		},
		{
			name: 'log_match_result',
			desc: 'Log a match with canonical archetype/card resolution and idempotent dual-table indexing.'
		},
		{
			name: 'diagnose_matchup',
			desc: 'Chronological match log, play/draw splits, decklist inclusion deltas, and opponent tech.'
		},
		{
			name: 'analyze_card_impact',
			desc: 'Card-level impact across decklist revisions (Package Delta guarded) and observed opponent cards.'
		}
	];
</script>

<svelte:head>
	<title>About | Lattice</title>
</svelte:head>

<div class="about-container">
	<div class="about-content">
		<h1>About Lattice</h1>
		<p class="about-lead">
			Lattice is a competitive Magic: The Gathering matchup telemetry platform built for Premodern
			and Legacy pilots. Log rounds offline at tournaments, track 75-card decklist revisions with
			automatic Package Diffs, compare your results against MTGTop8 field shares, and connect Claude
			or Cursor directly via Model Context Protocol (MCP).
		</p>

		<div class="contact-card surface-card">
			<div class="contact-icon">
				<i class="fa-brands fa-discord" aria-hidden="true"></i>
			</div>
			<div class="contact-details">
				<strong>Questions, feedback, or feature requests?</strong>
				<span>
					Reach out to <a
						href="https://discord.com/users/213058259076913152"
						target="_blank"
						rel="noopener noreferrer">@undomian</a
					> on the City of Traitors Discord.
				</span>
			</div>
			{#if !$isAuthenticatedStore && !$demoModeStore}
				<a href="/demo" class="about-demo-cta">
					<i class="fa-solid fa-flask" aria-hidden="true"></i>
					<span>Try Interactive Demo</span>
				</a>
			{/if}
		</div>

		<h2>Telemetry Metrics</h2>
		<p>How Lattice turns raw match logs and MTGTop8 snapshots into actionable matchup signals.</p>

		<div class="cards-grid">
			{#each metrics as m (m.name)}
				<article class="info-card surface-card">
					<div class="card-title">
						<i class={`fa-solid ${m.icon}`} aria-hidden="true"></i>
						<h3>{m.name}</h3>
					</div>
					<p>{m.description}</p>
				</article>
			{/each}
		</div>

		<h2>Architecture &amp; Privacy</h2>
		<p>Built for tournament floors with low-latency caching and strict per-user isolation.</p>

		<div class="three-col">
			<article class="info-card surface-card">
				<div class="card-title">
					<i class="fa-solid fa-database" aria-hidden="true"></i>
					<h3>MTGTop8 &amp; Scryfall</h3>
				</div>
				<p>
					Daily snapshots track Premodern and Legacy field shares alongside a compact local Scryfall
					card dictionary for instant offline autocomplete.
				</p>
			</article>

			<article class="info-card surface-card">
				<div class="card-title">
					<i class="fa-solid fa-wifi" aria-hidden="true"></i>
					<h3>Offline-First Outbox</h3>
				</div>
				<p>
					Rounds logged without venue cell service queue safely in IndexedDB, project into your
					Matrix immediately, and sync idempotently when back online.
				</p>
			</article>

			<article class="info-card surface-card">
				<div class="card-title">
					<i class="fa-solid fa-shield-halved" aria-hidden="true"></i>
					<h3>User Isolation</h3>
				</div>
				<p>
					Your match ledger, notes, and 75-card builds stay isolated to your Discord identity;
					Community mode aggregates anonymized win rates only.
				</p>
			</article>
		</div>

		<h2>Remote MCP Integration</h2>
		<p>
			Lattice exposes a remote JSON-RPC 2.0 MCP server at
			<code class="mono inline-code">https://lattice.azure-api.net/api/mcp</code> authenticated with
			your personal bearer token from
			<a href="/account">Account Settings</a>.
		</p>

		<div class="mcp-list surface-card">
			{#each mcpTools as t (t.name)}
				<div class="mcp-row">
					<code class="mono mcp-name">{t.name}</code>
					<span class="mcp-desc">{t.desc}</span>
				</div>
			{/each}
		</div>
	</div>
</div>

<style>
	.about-container {
		max-width: 1020px;
		margin: 0 auto;
		padding: 1.75rem 1.25rem 2.5rem;
	}

	.about-content {
		display: flex;
		flex-direction: column;
		gap: 1.15rem;
	}

	.about-content h1 {
		margin: 0;
		font-size: 1.75rem;
		letter-spacing: -0.02em;
	}

	.about-lead {
		margin: 0;
		font-size: 0.98rem;
		line-height: 1.6;
		color: var(--color-text-secondary);
	}

	.about-content h2 {
		margin: 0.9rem 0 0;
		font-size: 1.25rem;
	}

	.about-content > p {
		margin: 0;
		font-size: 0.9rem;
		color: var(--color-text-secondary);
	}

	.contact-card {
		padding: 1.05rem 1.25rem;
		display: flex;
		align-items: center;
		gap: 1rem;
		flex-wrap: wrap;
	}

	.contact-icon {
		width: 42px;
		height: 42px;
		border-radius: var(--radius-sm);
		background: #5865f2;
		color: #ffffff;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 1.3rem;
		flex-shrink: 0;
	}

	.contact-details {
		flex: 1;
		min-width: 220px;
		display: flex;
		flex-direction: column;
		gap: 0.15rem;
		font-size: 0.88rem;
	}

	.contact-details span {
		color: var(--color-text-secondary);
	}

	.contact-details a {
		color: var(--color-primary);
		font-weight: 600;
	}

	.about-demo-cta {
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
		padding: 0.48rem 0.9rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--color-etherium-border);
		background: var(--color-etherium-bg);
		color: var(--color-etherium);
		font-size: 0.84rem;
		font-weight: 600;
		text-decoration: none;
	}

	.about-demo-cta:hover {
		filter: brightness(1.08);
		text-decoration: none;
	}

	.cards-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(290px, 1fr));
		gap: 0.85rem;
	}

	.three-col {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
		gap: 0.85rem;
	}

	.info-card {
		padding: 1.05rem 1.15rem;
		display: flex;
		flex-direction: column;
		gap: 0.45rem;
	}

	.card-title {
		display: flex;
		align-items: center;
		gap: 0.55rem;
	}

	.card-title i {
		color: var(--color-primary);
		font-size: 0.95rem;
	}

	.card-title h3 {
		margin: 0;
		font-size: 0.96rem;
	}

	.info-card p {
		margin: 0;
		font-size: 0.85rem;
		line-height: 1.5;
		color: var(--color-text-secondary);
	}

	.inline-code {
		padding: 0.12rem 0.4rem;
		border-radius: var(--radius-xs);
		background: var(--color-bg-secondary);
		border: 1px solid var(--color-border);
		font-size: 0.82rem;
	}

	.mcp-list {
		padding: 0.35rem 1rem;
		display: flex;
		flex-direction: column;
	}

	.mcp-row {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 1rem;
		padding: 0.65rem 0;
		border-bottom: 1px solid var(--color-border-light);
		flex-wrap: wrap;
	}

	.mcp-row:last-child {
		border-bottom: none;
	}

	.mcp-name {
		font-size: 0.82rem;
		font-weight: 700;
		color: var(--color-primary);
		min-width: 195px;
	}

	.mcp-desc {
		flex: 1;
		min-width: 240px;
		font-size: 0.84rem;
		color: var(--color-text-secondary);
	}
</style>
