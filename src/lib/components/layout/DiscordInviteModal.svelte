<script lang="ts">
	import { focusTrap } from '$lib/actions/focusTrap';
	import { sanitizeExternalUrl } from '$lib/utils/metrics';

	export let open = false;

	const DISCORD_INVITE_URL = sanitizeExternalUrl('https://discord.gg/a5Kyrfekxd') || '#';

	function close(): void {
		open = false;
	}

	function handleWindowKeydown(e: KeyboardEvent): void {
		if (open && e.key === 'Escape') {
			close();
		}
	}
</script>

<svelte:window on:keydown={handleWindowKeydown} />

{#if open}
	<!-- svelte-ignore a11y-click-events-have-key-events -->
	<!-- svelte-ignore a11y-no-noninteractive-element-interactions -->
	<div
		class="modal-backdrop"
		on:click|self={close}
		role="dialog"
		aria-modal="true"
		aria-labelledby="discord-modal-title"
		use:focusTrap
	>
		<div class="modal-content">
			<div class="modal-header">
				<div class="modal-icon">
					<i class="fa-brands fa-discord" aria-hidden="true"></i>
				</div>
				<div class="title-wrap">
					<span class="invite-tag mono">Temporary Invite</span>
					<h2 id="discord-modal-title">Join the City of Traitors</h2>
				</div>
				<button type="button" class="close-btn" on:click={close} aria-label="Close modal">
					<i class="fa-solid fa-xmark" aria-hidden="true"></i>
				</button>
			</div>

			<div class="modal-body">
				<p>
					Join the <strong>City of Traitors</strong> Discord server to discuss Premodern and Legacy matchups,
					share lists, and get Lattice updates. Once inside, select a role in onboarding to keep your
					membership.
				</p>

				<div class="invite-details">
					<div class="detail-item">
						<i class="fa-solid fa-users" aria-hidden="true"></i>
						<span>Active Premodern &amp; Legacy testing channels</span>
					</div>
					<div class="detail-item">
						<i class="fa-solid fa-robot" aria-hidden="true"></i>
						<span>MCP client setup &amp; Lattice workflow help</span>
					</div>
					<div class="detail-item">
						<i class="fa-solid fa-comments" aria-hidden="true"></i>
						<span>Feature requests, feedback &amp; community tournaments</span>
					</div>
				</div>
			</div>

			<div class="modal-actions">
				<button type="button" class="btn-secondary" on:click={close}> Cancel </button>
				<a
					href={DISCORD_INVITE_URL}
					target="_blank"
					rel="noopener noreferrer"
					class="btn-discord"
					on:click={close}
				>
					<i class="fa-brands fa-discord" aria-hidden="true"></i>
					Join Server
				</a>
			</div>
		</div>
	</div>
{/if}

<style>
	.modal-backdrop {
		position: fixed;
		inset: 0;
		background: rgba(2, 6, 23, 0.72);
		display: flex;
		align-items: center;
		justify-content: center;
		z-index: 2000;
		padding: 1rem;
	}

	.modal-content {
		background: var(--color-bg-elevated);
		border: 1px solid var(--color-border);
		border-top: 2px solid var(--color-primary);
		border-radius: var(--radius-md);
		max-width: 450px;
		width: 100%;
		box-shadow: var(--shadow-lg);
		overflow: hidden;
	}

	.modal-header {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		padding: 1.1rem 1.35rem;
		border-bottom: 1px solid var(--color-border);
		position: relative;
	}

	.title-wrap {
		flex: 1;
		display: flex;
		flex-direction: column;
		gap: 0.18rem;
		min-width: 0;
	}

	.invite-tag {
		display: inline-block;
		width: fit-content;
		font-size: 0.65rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		padding: 0.08rem 0.4rem;
		border-radius: var(--radius-xs);
		background: var(--color-etherium-bg);
		border: 1px solid var(--color-etherium-border);
		color: var(--color-etherium);
	}

	.modal-icon {
		width: 36px;
		height: 36px;
		border-radius: var(--radius-sm);
		background: var(--color-discord);
		color: var(--color-text-on-discord);
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 1.15rem;
		flex-shrink: 0;
	}

	.modal-header h2 {
		font-size: 1.05rem;
		font-weight: 600;
		margin: 0;
		flex: 1;
	}

	.close-btn {
		background: none;
		border: none;
		color: var(--color-text-secondary);
		cursor: pointer;
		padding: 0.35rem;
		border-radius: var(--radius-xs);
		display: flex;
		align-items: center;
		justify-content: center;
		transition:
			background-color var(--transition-fast),
			color var(--transition-fast);
	}

	.close-btn:hover {
		background: var(--color-bg-hover);
		color: var(--color-text-primary);
	}

	.modal-body {
		padding: 1.25rem 1.35rem;
	}

	.modal-body p {
		color: var(--color-text-secondary);
		font-size: 0.9rem;
		line-height: 1.55;
		margin: 0 0 1rem;
	}

	.modal-body strong {
		color: var(--color-text-primary);
	}

	.invite-details {
		display: flex;
		flex-direction: column;
		gap: 0.65rem;
		background: var(--color-bg-secondary);
		padding: 0.9rem 1rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--color-border);
	}

	.detail-item {
		display: flex;
		align-items: center;
		gap: 0.65rem;
		font-size: 0.85rem;
		color: var(--color-text-secondary);
	}

	.detail-item i {
		color: var(--color-primary);
		width: 16px;
		text-align: center;
		flex-shrink: 0;
	}

	.modal-actions {
		display: flex;
		justify-content: flex-end;
		gap: 0.65rem;
		padding: 0.9rem 1.35rem;
		border-top: 1px solid var(--color-border);
		background: var(--color-bg-secondary);
	}

	.btn-secondary {
		padding: 0.5rem 1rem;
		border-radius: var(--radius-sm);
		font-weight: 500;
		font-size: 0.85rem;
		border: 1px solid var(--color-border);
		background: var(--color-bg-elevated);
		color: var(--color-text-primary);
		cursor: pointer;
	}

	.btn-secondary:hover {
		background: var(--color-bg-hover);
		border-color: var(--color-border-hover);
	}

	.btn-discord {
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
		padding: 0.5rem 1.15rem;
		border-radius: var(--radius-sm);
		font-weight: 600;
		font-size: 0.85rem;
		background: var(--color-discord);
		color: var(--color-text-on-discord);
		text-decoration: none;
		transition:
			background-color var(--transition-fast),
			transform var(--transition-fast);
	}

	.btn-discord:hover {
		background: var(--color-discord-hover);
		text-decoration: none;
		transform: translateY(-1px);
	}

	@media (max-width: 640px) {
		.modal-actions {
			flex-direction: column-reverse;
			align-items: stretch;
			padding: 0.9rem 1rem;
		}
		.btn-secondary,
		.btn-discord {
			width: 100%;
			min-height: 44px;
			justify-content: center;
		}
	}
</style>
