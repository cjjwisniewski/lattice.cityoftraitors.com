<script lang="ts">
	import Icon from '$lib/components/brand/Icon.svelte';
	import Modal from '$lib/components/ui/Modal.svelte';

	export let open = false;
	export let deleting = false;
	export let onCancel: () => void;
	export let onConfirm: () => void | Promise<void>;
</script>

<Modal
	{open}
	title="Confirm Account Deletion"
	titleId="delete-account-modal-title"
	maxWidth="460px"
	mobileSheet={false}
	onClose={() => {
		if (!deleting) onCancel();
	}}
>
	<div class="danger-modal-body">
		<div class="danger-icon-badge" aria-hidden="true">
			<Icon name="triangle-exclamation" size="1.5rem" />
		</div>
		<p class="lead">Are you sure you want to delete your account? This action cannot be undone.</p>
		<p class="subtext">
			All of your Lattice match logs, 75-card decklists, tournaments, preferences, and MCP API
			tokens will be permanently deleted.
		</p>

		<div class="modal-actions">
			<button type="button" class="btn-sec" disabled={deleting} on:click={onCancel}>
				Cancel
			</button>
			<button type="button" class="btn-danger" disabled={deleting} on:click={onConfirm}>
				<Icon name="trash" />
				<span>{deleting ? 'Deleting…' : 'Yes, Delete Account'}</span>
			</button>
		</div>
	</div>
</Modal>

<style>
	.danger-modal-body {
		display: flex;
		flex-direction: column;
		gap: 0.65rem;
	}
	.danger-icon-badge {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 40px;
		height: 40px;
		border-radius: var(--radius-sm);
		border: 1px solid var(--color-error-border);
		background: var(--color-error-bg);
		color: var(--color-error);
	}
	.lead {
		margin: 0;
		font-size: 0.92rem;
		font-weight: 600;
		color: var(--color-text-primary);
		line-height: 1.5;
	}
	.subtext {
		margin: 0;
		font-size: 0.84rem;
		color: var(--color-text-secondary);
		line-height: 1.5;
	}
	.modal-actions {
		display: flex;
		justify-content: flex-end;
		gap: 0.55rem;
		margin-top: 0.6rem;
		flex-wrap: wrap;
	}
	@media (max-width: 520px) {
		.modal-actions {
			flex-direction: column-reverse;
		}
		.modal-actions :global(button) {
			width: 100%;
			justify-content: center;
		}
	}
</style>
