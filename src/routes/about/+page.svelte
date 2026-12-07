<script lang="ts">
	import { API_BASE_URL } from '$lib/api';
	import { demoModeStore } from '$lib/stores/app';
	import { isAuthenticatedStore } from '$lib/stores/auth';

	const metrics = [
		{
			name: 'Field-Weighted Performance (P_field)',
			displayHtml: 'Field-Weighted Performance (P<sub>field</sub>)',
			icon: 'fa-chart-line',
			description:
				'Weighted average of your archetype matchup win rates scaled by each opponent archetype’s current MTGTop8 metagame share.'
		},
		{
			name: 'Field Coverage %',
			displayHtml: 'Field Coverage %',
			icon: 'fa-chart-pie',
			description:
				'Percentage of the active format metagame represented across opponents you have actually played against.'
		},
		{
			name: 'Execution Spread',
			displayHtml: 'Execution Spread (P<sub>field</sub> &minus; Raw Win %)',
			icon: 'fa-scale-balanced',
			description:
				'Shows whether your raw record outperforms or trails your expected field-weighted win rate based on pairing strength.'
		},
		{
			name: 'Pilot Delta',
			displayHtml: 'Pilot Delta (&Delta;<sub>pilot</sub>)',
			icon: 'fa-gauge-high',
			description:
				'Compares your personal matchup win rate against anonymized City of Traitors community performance in the same pairing.'
		},
		{
			name: 'Bayesian Smoothing (k = 4)',
			displayHtml: 'Bayesian Smoothing (k = 4)',
			icon: 'fa-sliders',
			description:
				'Optional conjugate prior toward 50% so small samples (1–0 or 0–1) do not swing win-rate estimates disproportionately.'
		},
		{
			name: 'Package Delta & Nemesis Delta',
			displayHtml: 'Package Delta &amp; Nemesis Delta',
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
			desc: 'Personal, community, or delta matchup win rates with Field-Weighted Performance (P_field) and optional tournament filtering.'
		},
		{
			name: 'list_tournaments',
			desc: 'List active and completed tournament sessions with W-L-D records and dates.'
		},
		{
			name: 'log_match_result',
			desc: 'Log a match (optionally attached to a tournament/round) with canonical archetype/card resolution.'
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
			Lattice is a match and testing tracker for Premodern and Legacy pilots. Log rounds offline
			at tournaments, compare 75-card decklist revisions with automatic Package Diffs, weigh your
			results against MTGTop8 field shares, and connect Gemini, Claude, or Cursor via Model Context
			Protocol (MCP).
		</p>

		<div class="contact-card">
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

		<h2>How Metrics Work</h2>
		<p>How Lattice turns raw match logs and MTGTop8 snapshots into actionable matchup signals.</p>

		<div class="cards-grid">
			{#each metrics as m (m.name)}
				<article class="info-card">
					<div class="card-title">
						<i class={`fa-solid ${m.icon}`} aria-hidden="true"></i>
						<h3>{@html m.displayHtml}</h3>
					</div>
					<p>{m.description}</p>
				</article>
			{/each}
		</div>

		<h2>Architecture &amp; Privacy</h2>
		<p>Built for tournament floors with low-latency caching and strict per-user isolation.</p>

		<div class="three-col">
			<article class="info-card">
				<div class="card-title">
					<i class="fa-solid fa-database" aria-hidden="true"></i>
					<h3>MTGTop8 &amp; Scryfall</h3>
				</div>
				<p>
					Daily snapshots track Premodern and Legacy field shares alongside a compact local Scryfall
					card dictionary for instant offline autocomplete.
				</p>
			</article>

			<article class="info-card">
				<div class="card-title">
					<i class="fa-solid fa-wifi" aria-hidden="true"></i>
					<h3>Offline-First Outbox</h3>
				</div>
				<p>
					Rounds logged without venue cell service queue safely in IndexedDB, project into your
					Lattice immediately, and sync idempotently when back online.
				</p>
			</article>

			<article class="info-card">
				<div class="card-title">
					<i class="fa-solid fa-shield-halved" aria-hidden="true"></i>
					<h3>User Isolation</h3>
				</div>
				<p>
					Your match ledger, notes, and 75-card builds stay isolated to your Discord account;
					Community mode aggregates anonymized win rates only.
				</p>
			</article>
		</div>

		<h2>Remote MCP Integration</h2>
		<p>
			Lattice exposes a remote JSON-RPC 2.0 MCP server at
			<code class="inline-code">{API_BASE_URL}/mcp</code> authenticated with your personal bearer
			token from
			<a href="/account">Account Settings</a>.
		</p>

		<div class="commands-grid">
			{#each mcpTools as t (t.name)}
				<div class="command-card">
					<code class="command-name">{t.name}</code>
					<span class="command-desc">{t.desc}</span>
				</div>
			{/each}
		</div>
	</div>
</div>

<style>
	.about-container {
		max-width: 900px;
		margin: 0 auto;
		padding: 1.75rem 1.25rem;
	}

	.about-content {
		background-color: var(--color-bg-elevated);
		padding: 2rem;
		border-radius: var(--radius-md);
		box-shadow: var(--shadow-sm);
		border: 1px solid var(--color-border);
	}

	.about-content h1 {
		text-align: left;
		margin: 0 0 0.75rem;
		font-size: 1.35rem;
		font-weight: 700;
		letter-spacing: -0.02em;
		color: var(--color-text-primary);
	}

	.about-lead {
		margin-top: 0;
		font-size: 0.96rem;
		color: var(--color-text-secondary);
		line-height: 1.65;
	}

	.contact-card {
		display: flex;
		align-items: center;
		gap: 0.95rem;
		background: var(--color-bg-secondary);
		border: 1px solid var(--color-border);
		border-left: 3px solid var(--color-primary);
		border-radius: var(--radius-sm);
		padding: 0.95rem 1.15rem;
		margin: 1.4rem 0;
	}

	.contact-icon {
		font-size: 1.45rem;
		color: var(--color-discord);
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
	}

	.contact-details {
		display: flex;
		flex-direction: column;
		gap: 0.2rem;
		font-size: 0.88rem;
	}

	.contact-details strong {
		color: var(--color-text-primary);
		font-weight: 600;
	}

	.contact-details span {
		color: var(--color-text-secondary);
	}

	.about-demo-cta {
		margin-left: auto;
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
		height: 34px;
		padding: 0 0.85rem;
		border-radius: var(--radius-sm);
		background: var(--color-primary);
		border: 1px solid var(--color-primary);
		color: var(--color-text-on-primary);
		text-decoration: none;
		font-size: 0.82rem;
		font-weight: 600;
		white-space: nowrap;
		transition:
			background-color var(--transition-fast),
			border-color var(--transition-fast);
	}

	.about-demo-cta:hover {
		background: var(--color-primary-dark);
		border-color: var(--color-primary-dark);
		text-decoration: none;
	}

	.about-content h2 {
		margin-top: 2rem;
		margin-bottom: 0.65rem;
		color: var(--color-text-primary);
		font-size: 1.2rem;
		font-weight: 700;
		letter-spacing: -0.015em;
		border-bottom: 1px solid var(--color-border);
		padding-bottom: 0.45rem;
	}

	p {
		color: var(--color-text-secondary);
		font-size: 0.92rem;
		line-height: 1.6;
	}

	a {
		color: var(--color-primary);
		text-decoration: none;
		font-weight: 500;
	}

	a:hover {
		text-decoration: underline;
	}

	.inline-code {
		font-family: var(--font-mono);
		font-size: 0.84em;
		padding: 0.1rem 0.35rem;
		border-radius: var(--radius-xs);
		background: var(--color-bg-secondary);
		border: 1px solid var(--color-border);
		color: var(--color-primary);
	}

	.cards-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0.9rem 1.5rem;
		margin-top: 1rem;
	}

	.three-col {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 0.9rem 1.5rem;
		margin-top: 1rem;
	}

	.info-card {
		padding: 0.25rem 0 0.75rem;
		background: transparent;
		border: none;
		border-bottom: 1px solid var(--color-border-light);
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
	}

	.card-title {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}

	.card-title i {
		color: var(--color-primary);
		font-size: 0.9rem;
	}

	.card-title h3 {
		margin: 0;
		font-size: 0.92rem;
		color: var(--color-text-primary);
	}

	.info-card p {
		margin: 0;
		font-size: 0.82rem;
		line-height: 1.5;
		color: var(--color-text-secondary);
	}

	.commands-grid {
		display: flex;
		flex-direction: column;
		margin-top: 0.75rem;
		border-top: 1px solid var(--color-border-light);
	}

	.command-card {
		display: grid;
		grid-template-columns: 210px 1fr;
		align-items: baseline;
		gap: 0.35rem 1rem;
		padding: 0.65rem 0;
		background: transparent;
		border: none;
		border-bottom: 1px solid var(--color-border-light);
	}

	.command-name {
		font-family: var(--font-mono);
		font-size: 0.8rem;
		font-weight: 600;
		color: var(--color-primary);
		padding: 0;
	}

	.command-desc {
		font-size: 0.84rem;
		color: var(--color-text-secondary);
		line-height: 1.45;
	}

	@media (max-width: 720px) {
		.cards-grid,
		.three-col,
		.command-card {
			grid-template-columns: 1fr;
		}
	}

	@media (max-width: 600px) {
		.about-container {
			padding: 1rem;
		}

		.about-content {
			padding: 1.35rem;
		}

		.contact-card {
			flex-wrap: wrap;
			padding: 0.9rem 1rem;
		}

		.about-demo-cta {
			margin-left: 0;
			width: 100%;
			justify-content: center;
		}

		.commands-grid,
		.cards-grid {
			grid-template-columns: 1fr;
		}
	}
</style>
