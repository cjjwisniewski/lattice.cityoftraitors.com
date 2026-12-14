<script lang="ts">
	import Modal from '$lib/components/ui/Modal.svelte';
	import { DISCORD_INVITE_URL } from '$lib/constants';
	import { sanitizeExternalUrl } from '$lib/utils/metrics';

	export let open = false;

	const safeDiscordInviteUrl = sanitizeExternalUrl(DISCORD_INVITE_URL) || '#';

	function close(): void {
		open = false;
	}
</script>

<Modal
	{open}
	title="Join the City of Traitors Discord"
	titleId="discord-modal-title"
	maxWidth="460px"
	mobileSheet={false}
	closeLabel="Close dialog"
	onClose={close}
>
	<p class="modal-body">
		This link is a <strong>temporary invite</strong> to the City of Traitors Discord server. Once
		you arrive, please <strong>select a role</strong> in the server so your membership sticks permanently.
	</p>

	<div class="modal-actions">
		<button type="button" class="btn-sec" on:click={close}>Cancel</button>
		<a
			href={safeDiscordInviteUrl}
			target="_blank"
			rel="noopener noreferrer"
			class="btn-pri"
			on:click={close}
		>
			Continue to Discord
		</a>
	</div>
</Modal>

<style>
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
		margin-top: 1rem;
	}

	@media (max-width: 640px) {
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
