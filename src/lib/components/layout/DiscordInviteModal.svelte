<script lang="ts">
	import { focusTrap } from '$lib/actions/focusTrap';
	import Icon from '$lib/components/brand/Icon.svelte';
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
		<div class="modal-card">
			<button type="button" class="close-btn" on:click={close} aria-label="Close dialog">
				<Icon name="xmark" />
			</button>

			<h2 id="discord-modal-title">Join the City of Traitors Discord</h2>
			<p class="modal-body">
				This link is a <strong>temporary invite</strong> to the City of Traitors Discord server.
				Once you arrive, please <strong>select a role</strong> in the server so your membership sticks
				permanently.
			</p>

			<div class="modal-actions">
				<button type="button" class="btn-sec" on:click={close}>Cancel</button>
				<a
					href={DISCORD_INVITE_URL}
					target="_blank"
					rel="noopener noreferrer"
					class="btn-pri"
					on:click={close}
				>
					Continue to Discord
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

	.modal-card {
		position: relative;
		width: 100%;
		max-width: 460px;
		padding: 1.65rem;
		background: var(--color-bg-elevated);
		border: 1px solid var(--color-border);
		border-radius: var(--radius-md);
		box-shadow: var(--shadow-lg);
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		text-align: left;
	}

	.close-btn {
		position: absolute;
		top: 0.85rem;
		right: 0.85rem;
		width: 30px;
		height: 30px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		background: var(--color-bg-secondary);
		border: 1px solid var(--color-border);
		border-radius: var(--radius-sm);
		color: var(--color-text-secondary);
		cursor: pointer;
		transition:
			background-color var(--transition-fast),
			border-color var(--transition-fast),
			color var(--transition-fast);
	}

	.close-btn:hover {
		background: var(--color-bg-hover);
		border-color: var(--color-border-hover);
		color: var(--color-text-primary);
	}

	h2 {
		margin: 0;
		padding-right: 2rem;
		font-size: 1.2rem;
		font-weight: 600;
		letter-spacing: -0.015em;
		color: var(--color-text-primary);
	}

	.modal-body {
		margin: 0;
		color: var(--color-text-secondary);
		font-size: 0.92rem;
		line-height: 1.6;
	}

	.modal-body strong {
		color: var(--color-text-primary);
	}

	.modal-actions {
		display: flex;
		justify-content: flex-end;
		gap: 0.65rem;
		margin-top: 0.45rem;
	}

	@media (max-width: 640px) {
		.modal-card {
			padding: 1.35rem;
		}

		.close-btn {
			width: 36px;
			height: 36px;
		}

		.modal-actions {
			flex-direction: column-reverse;
			align-items: stretch;
		}

		.modal-actions :global(.btn-sec),
		.modal-actions :global(.btn-pri) {
			width: 100%;
			min-height: 44px;
		}
	}
</style>
