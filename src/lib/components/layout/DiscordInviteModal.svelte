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
				<div class="title-wrap">
					<h2 id="discord-modal-title">
						<i class="fa-brands fa-discord" aria-hidden="true"></i>
						<span>Join the City of Traitors Discord</span>
					</h2>
				</div>
				<button type="button" class="close-btn" on:click={close} aria-label="Close modal">
					<i class="fa-solid fa-xmark" aria-hidden="true"></i>
				</button>
			</div>

			<div class="modal-body">
				<p>
					This is a <strong>temporary invite</strong> to the City of Traitors Discord server. Join to
					discuss Premodern and Legacy matchups, share lists, and set up MCP tools — once inside,
					pick a role in onboarding so your membership sticks.
				</p>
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
		background: var(--color-backdrop);
		display: flex;
		align-items: center;
		justify-content: center;
		z-index: 1100;
		padding: 1rem;
	}

	.modal-content {
		background: var(--color-bg-elevated);
		border: 1px solid var(--color-border);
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

	.modal-header h2 {
		display: flex;
		align-items: center;
		gap: 0.55rem;
		font-size: 1.05rem;
		font-weight: 600;
		margin: 0;
	}

	.modal-header h2 i {
		color: var(--color-discord);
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
		margin: 0;
	}

	.modal-body strong {
		color: var(--color-text-primary);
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
		transition: background-color var(--transition-fast);
	}

	.btn-discord:hover {
		background: var(--color-discord-hover);
		text-decoration: none;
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
