<script lang="ts">
	import DiscordInviteModal from './DiscordInviteModal.svelte';

	let showDiscordModal = false;
	const appVersion = '1.0.0';
</script>

<footer class="footer">
	<div class="footer-content">
		<div class="footer-left">
			<span class="footer-brand">Lattice</span>
			<span class="footer-sep">·</span>
			<span class="footer-tagline">Part of the City of Traitors community</span>
			<span class="footer-sep">·</span>
			<a
				href="https://seeker.cityoftraitors.com"
				target="_blank"
				rel="noopener noreferrer"
				class="footer-link"
			>
				Seeker
			</a>
			<span class="footer-sep">·</span>
			<button type="button" class="discord-btn" on:click={() => (showDiscordModal = true)}>
				<i class="fa-brands fa-discord" aria-hidden="true"></i>
				Join Discord
			</button>
		</div>
		<div class="footer-right">
			<span class="footer-version mono">v{appVersion}</span>
		</div>
	</div>
</footer>

<DiscordInviteModal bind:open={showDiscordModal} />

<style>
	.footer {
		border-top: 1px solid var(--color-border);
		background: var(--color-bg-elevated);
		padding: 1.15rem 1.5rem;
		margin-top: auto;
	}

	.footer-content {
		max-width: 1540px;
		margin: 0 auto;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		flex-wrap: wrap;
	}

	.footer-left {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		flex-wrap: wrap;
		font-size: 0.85rem;
		color: var(--color-text-secondary);
	}

	.footer-brand {
		font-weight: 600;
		color: var(--color-primary);
	}

	.footer-sep {
		color: var(--color-text-muted);
	}

	.footer-link {
		color: var(--color-text-secondary);
		text-decoration: none;
		transition: color var(--transition-fast);
	}

	.footer-link:hover {
		color: var(--color-primary);
		text-decoration: underline;
	}

	.discord-btn {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		background: none;
		border: none;
		padding: 0;
		font: inherit;
		font-size: 0.85rem;
		color: var(--color-text-secondary);
		cursor: pointer;
		transition: color var(--transition-fast);
	}

	.discord-btn:hover {
		color: #5865f2;
	}

	.discord-btn i {
		font-size: 0.9rem;
	}

	.footer-right {
		display: flex;
		align-items: center;
		gap: 0.75rem;
	}

	.footer-version {
		font-size: 0.75rem;
		color: var(--color-text-muted);
	}

	@media (max-width: 640px) {
		.footer {
			padding: 1rem;
		}
		.footer-content {
			flex-direction: column;
			align-items: flex-start;
			gap: 0.5rem;
		}
	}
</style>
