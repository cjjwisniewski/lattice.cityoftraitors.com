<script lang="ts">
	import { focusTrap } from '$lib/actions/focusTrap';
	import Icon from '$lib/components/brand/Icon.svelte';

	export let open = false;
	export let title = '';
	export let titleId = '';
	export let ariaLabel = '';
	export let maxWidth = '640px';
	export let mobileSheet = true;
	export let closeLabel = 'Close modal';
	export let onClose: () => void;

	function handleWindowKeydown(e: KeyboardEvent): void {
		if (open && e.key === 'Escape') {
			onClose();
		}
	}
</script>

<svelte:window on:keydown={handleWindowKeydown} />

{#if open}
	<div class="modal-backdrop" on:click={onClose} aria-hidden="true"></div>
	<div
		class="modal surface-card"
		class:mobile-sheet={mobileSheet}
		style="--modal-max-width: {maxWidth}"
		role="dialog"
		aria-modal="true"
		aria-labelledby={titleId || undefined}
		aria-label={!titleId ? ariaLabel || title || 'Dialog' : undefined}
		use:focusTrap
	>
		<div class="modal-head">
			<div class="head-left">
				{#if title}
					<h2 id={titleId || undefined} class="modal-title">{title}</h2>
				{/if}
				<slot name="title-extra" />
			</div>
			<button type="button" class="icon-close-btn" on:click={onClose} aria-label={closeLabel}>
				<Icon name="xmark" />
			</button>
		</div>

		<div class="modal-body">
			<slot />
		</div>
	</div>
{/if}

<style>
	.modal-backdrop {
		position: fixed;
		inset: 0;
		background: var(--color-backdrop);
		z-index: 1095;
		animation: modalFadeIn 0.2s ease;
	}
	.modal {
		position: fixed;
		top: 50%;
		left: 50%;
		transform: translate(-50%, -50%);
		width: min(var(--modal-max-width, 640px), calc(100vw - 2rem));
		max-height: calc(100dvh - 2rem);
		overflow-y: auto;
		z-index: 1100;
		box-shadow: var(--shadow-lg);
		border-radius: var(--radius-md);
		animation: modalFadeIn 0.2s ease-out;
	}
	@keyframes modalFadeIn {
		from {
			opacity: 0;
		}
		to {
			opacity: 1;
		}
	}
	.modal-head {
		padding: 0.9rem 1.2rem;
		border-bottom: 1px solid var(--color-border);
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
	}
	.head-left {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		min-width: 0;
	}
	.modal-title {
		margin: 0;
		font-size: 1rem;
		font-weight: 700;
	}
	.modal-body {
		padding: 1rem 1.2rem 1.2rem;
	}
	@media (max-width: 640px) {
		.modal.mobile-sheet {
			top: auto;
			left: 0;
			right: 0;
			bottom: 0;
			transform: none;
			width: 100%;
			max-height: 92dvh;
			border-radius: var(--radius-lg) var(--radius-lg) 0 0;
			border-left: none;
			border-right: none;
			border-bottom: none;
		}
		.modal.mobile-sheet .modal-head {
			position: sticky;
			top: 0;
			background: var(--color-bg-elevated);
			z-index: 2;
		}
		.modal.mobile-sheet .modal-body {
			padding: 0.9rem;
			padding-bottom: calc(1rem + env(safe-area-inset-bottom));
		}
	}
</style>
