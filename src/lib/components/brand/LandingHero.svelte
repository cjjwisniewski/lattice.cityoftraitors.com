<script lang="ts">
	export let onOpenDiscord: () => void;
</script>

<div class="home-container">
	<div class="search-hero">
		<h1 class="hero-title">Matchup tracking for Premodern and Legacy.</h1>
		<p class="hero-prompt">
			Log matches, measure field-weighted win rates (<span class="mono">P_field</span>), and compare
			75-card decklist revisions.
		</p>
	</div>

	<div class="spec-grid">
		<div class="spec-cell">
			<h3><span class="spec-diamond" aria-hidden="true">&#9670;</span> Field-Weighted Lattice</h3>
			<p>Weight matchup win rates against current MTGTop8 metagame shares and community records.</p>
		</div>
		<div class="spec-cell">
			<h3><span class="spec-diamond" aria-hidden="true">&#9670;</span> Versioned 75-Card Builds</h3>
			<p>
				Import from Moxfield or plaintext, track Package Diffs, and test flex-slot changes across
				events.
			</p>
		</div>
		<div class="spec-cell">
			<h3>
				<span class="spec-diamond" aria-hidden="true">&#9670;</span> Offline &amp; MCP Support
			</h3>
			<p>
				Queue rounds offline between rounds or query your ledger from Gemini, Claude, and Cursor via
				MCP.
			</p>
		</div>
	</div>

	<div class="action-bar">
		<div class="action-bar-copy">
			<strong>Try the interactive demo without signing in.</strong>
			<span>
				Browse a seeded Premodern lattice, check package deltas and play/draw splits, and log rounds
				locally.
			</span>
		</div>
		<div class="action-bar-buttons">
			<a href="/demo" class="action-btn-primary">
				<i class="fa-solid fa-flask" aria-hidden="true"></i>
				<span>Open Demo</span>
			</a>
			<button type="button" class="action-btn-secondary" on:click={onOpenDiscord}>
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
		margin-bottom: 2rem;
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
		max-width: 600px;
		line-height: 1.5;
	}
	.spec-grid {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		background: var(--color-bg-elevated);
		border: 1px solid var(--color-border);
		border-radius: var(--radius-md);
		text-align: left;
		overflow: hidden;
		box-shadow: var(--shadow-sm);
	}
	.spec-cell {
		padding: 1.15rem 1.25rem;
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
	}
	.spec-cell + .spec-cell {
		border-left: 1px solid var(--color-border);
	}
	.spec-diamond {
		color: var(--color-etherium);
		font-size: 0.65rem;
		margin-right: 0.35rem;
		vertical-align: 0.1em;
	}
	.spec-cell h3 {
		margin: 0;
		font-size: 0.94rem;
		font-weight: 700;
		color: var(--color-text-primary);
	}
	.spec-cell p {
		margin: 0;
		font-size: 0.84rem;
		color: var(--color-text-secondary);
		line-height: 1.5;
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
	.action-btn-primary,
	.action-btn-secondary {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.45rem;
		height: 36px;
		padding: 0 0.95rem;
		border-radius: var(--radius-sm);
		font-size: 0.84rem;
		font-weight: 600;
		text-decoration: none;
		white-space: nowrap;
		cursor: pointer;
		transition:
			background-color var(--transition-fast),
			border-color var(--transition-fast),
			color var(--transition-fast);
	}
	.action-btn-primary {
		background: var(--color-primary);
		border: 1px solid var(--color-primary);
		color: var(--color-text-on-primary);
	}
	.action-btn-primary:hover {
		background: var(--color-primary-dark);
		border-color: var(--color-primary-dark);
		text-decoration: none;
	}
	.action-btn-secondary {
		background: var(--color-bg-secondary);
		border: 1px solid var(--color-border);
		color: var(--color-text-primary);
	}
	.action-btn-secondary:hover {
		background: var(--color-bg-hover);
		border-color: var(--color-border-hover);
	}
	@media (max-width: 640px) {
		.action-bar-buttons {
			width: 100%;
			flex-direction: column;
			align-items: stretch;
		}
		.action-btn-primary,
		.action-btn-secondary {
			width: 100%;
			height: 40px;
		}
	}
	@media (max-width: 768px) {
		.spec-grid {
			grid-template-columns: 1fr;
		}
		.spec-cell + .spec-cell {
			border-left: none;
			border-top: 1px solid var(--color-border);
		}
	}
</style>
