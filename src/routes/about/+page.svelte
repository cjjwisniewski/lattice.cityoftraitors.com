<script lang="ts">
	import { API_BASE_URL } from '$lib/api';
	import Icon from '$lib/components/brand/Icon.svelte';
	import { demoModeStore } from '$lib/stores/app';
	import { isAuthenticatedStore } from '$lib/stores/auth';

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
			Lattice is a match and testing tracker for Premodern and Legacy pilots. Log rounds offline at
			tournaments, compare 75-card decklist revisions with automatic Package Diffs, weigh your
			results against MTGTop8 field shares, and connect Gemini, Claude, or Cursor via Model Context
			Protocol (MCP).
		</p>

		<div class="contact-card">
			<div class="contact-icon">
				<Icon name="discord" size="1.45rem" />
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
				<a href="/demo" class="btn-pri btn-sm about-demo-cta">
					<Icon name="flask" />
					<span>Open Demo</span>
				</a>
			{/if}
		</div>

		<h2>How Metrics Work</h2>
		<p>How Lattice weights your match records against MTGTop8 metagame shares.</p>

		<dl class="spec-list">
			<div class="spec-row">
				<dt class="spec-term">
					<span class="spec-name">Field-Weighted Win %</span>
					<span class="spec-symbol mono">P<sub>field</sub></span>
				</dt>
				<dd class="spec-desc">
					Weighted average of your archetype matchup win rates scaled by each opponent archetype’s
					current MTGTop8 metagame share.
				</dd>
			</div>

			<div class="spec-row">
				<dt class="spec-term">
					<span class="spec-name">Field Coverage</span>
					<span class="spec-symbol mono">Coverage %</span>
				</dt>
				<dd class="spec-desc">
					Percentage of the active format metagame represented across opponents you have actually
					played against.
				</dd>
			</div>

			<div class="spec-row">
				<dt class="spec-term">
					<span class="spec-name">Execution Spread</span>
					<span class="spec-symbol mono">P<sub>field</sub> &minus; W<sub>raw</sub></span>
				</dt>
				<dd class="spec-desc">
					Shows whether your raw record outperforms or trails your expected field-weighted win rate
					based on pairing strength.
				</dd>
			</div>

			<div class="spec-row">
				<dt class="spec-term">
					<span class="spec-name">Pilot Delta</span>
					<span class="spec-symbol mono">&Delta;<sub>pilot</sub></span>
				</dt>
				<dd class="spec-desc">
					Compares your personal matchup win rate against anonymized City of Traitors community
					performance in the same pairing.
				</dd>
			</div>

			<div class="spec-row">
				<dt class="spec-term">
					<span class="spec-name">Bayesian Smoothing</span>
					<span class="spec-symbol mono">k = 4</span>
				</dt>
				<dd class="spec-desc">
					Optional conjugate prior toward 50% so small samples (1–0 or 0–1) do not swing win-rate
					estimates disproportionately.
				</dd>
			</div>

			<div class="spec-row">
				<dt class="spec-term">
					<span class="spec-name">Package &amp; Nemesis Delta</span>
					<span class="spec-symbol mono"
						>&Delta;<sub>inclusion</sub> / &Delta;<sub>nemesis</sub></span
					>
				</dt>
				<dd class="spec-desc">
					Measures card-level win-rate deltas across 75-card decklist revisions (grouping
					simultaneous swaps to prevent confounding) and flags opponent hate cards correlated with
					losses.
				</dd>
			</div>
		</dl>

		<h2>Architecture &amp; Privacy</h2>
		<p>Works offline on bad venue Wi-Fi, and keeps your testing notes private.</p>

		<dl class="spec-list">
			<div class="spec-row">
				<dt class="spec-term">
					<span class="spec-name">MTGTop8 &amp; Scryfall</span>
					<span class="spec-symbol mono">Daily Sync</span>
				</dt>
				<dd class="spec-desc">
					Daily snapshots track Premodern and Legacy field shares alongside a compact local Scryfall
					card dictionary for instant offline autocomplete.
				</dd>
			</div>

			<div class="spec-row">
				<dt class="spec-term">
					<span class="spec-name">Offline-First Outbox</span>
					<span class="spec-symbol mono">IndexedDB</span>
				</dt>
				<dd class="spec-desc">
					Rounds logged without venue cell service queue safely in IndexedDB, project into your
					Lattice immediately, and sync idempotently when back online.
				</dd>
			</div>

			<div class="spec-row">
				<dt class="spec-term">
					<span class="spec-name">User Isolation</span>
					<span class="spec-symbol mono">Per-Pilot Scope</span>
				</dt>
				<dd class="spec-desc">
					Your match log, testing notes, and 75-card builds stay isolated to your Discord account;
					Community mode aggregates anonymized win rates only.
				</dd>
			</div>
		</dl>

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
		padding: 1.75rem 1.25rem 3rem;
	}

	.about-content {
		background-color: var(--color-bg-elevated);
		padding: 2rem 2.25rem;
		border-radius: var(--radius-md);
		box-shadow: var(--shadow-sm);
		border: 1px solid var(--color-border);
	}

	.about-content h1 {
		text-align: left;
		margin: 0 0 0.75rem;
		font-size: 1.55rem;
		font-weight: 700;
		letter-spacing: -0.025em;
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
		background: transparent;
		border: none;
		border-top: 1px solid var(--color-border);
		border-bottom: 1px solid var(--color-border);
		border-radius: 0;
		padding: 0.95rem 0;
		margin: 1.4rem 0;
	}

	.contact-icon {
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
		white-space: nowrap;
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

	.about-content p a,
	.contact-details a {
		color: var(--color-primary);
		text-decoration: none;
		font-weight: 500;
	}

	.about-content p a:hover,
	.contact-details a:hover {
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

	.spec-list {
		margin: 0.75rem 0 0;
		padding: 0;
		border-top: 1px solid var(--color-border-light);
	}

	.spec-row {
		display: grid;
		grid-template-columns: 240px 1fr;
		align-items: baseline;
		gap: 0.35rem 1.25rem;
		padding: 0.72rem 0;
		border-bottom: 1px solid var(--color-border-light);
	}

	.spec-term {
		display: flex;
		flex-direction: column;
		gap: 0.12rem;
	}

	.spec-name {
		font-size: 0.88rem;
		font-weight: 600;
		color: var(--color-text-primary);
	}

	.spec-symbol {
		font-size: 0.76rem;
		font-weight: 500;
		color: var(--color-primary);
	}

	.spec-desc {
		margin: 0;
		font-size: 0.85rem;
		line-height: 1.55;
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
		grid-template-columns: 240px 1fr;
		align-items: baseline;
		gap: 0.35rem 1.25rem;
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
		.spec-row,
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
			padding: 0.9rem 0;
		}

		.about-demo-cta {
			margin-left: 0;
			width: 100%;
			justify-content: center;
		}
	}
</style>
