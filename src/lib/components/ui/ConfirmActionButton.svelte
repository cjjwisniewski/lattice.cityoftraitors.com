<script lang="ts">
	import Icon, { type IconName } from '$lib/components/brand/Icon.svelte';

	export let label = '';
	export let icon: IconName | null = 'trash';
	export let confirmLabel = 'Confirm Delete';
	export let cancelLabel = 'Cancel';
	export let ariaLabel = 'Delete';
	export let title = '';
	export let size: 'sm' | 'btn-sm' | 'xs' = 'sm';
	export let disabled = false;
	export let resetKey: string | number | null = null;
	export let onConfirm: () => void | Promise<void>;

	let confirming = false;
	let lastResetKey = resetKey;

	$: if (resetKey !== lastResetKey) {
		lastResetKey = resetKey;
		confirming = false;
	}

	async function handleConfirm() {
		confirming = false;
		await onConfirm();
	}
</script>

{#if confirming}
	<span class="confirm-group">
		{#if size === 'xs'}
			<button type="button" class="xs-confirm" {disabled} on:click={handleConfirm}>
				{confirmLabel}
			</button>
			<button type="button" class="xs-cancel" on:click={() => (confirming = false)}>
				{cancelLabel}
			</button>
		{:else}
			<button type="button" class="btn-danger {size}" {disabled} on:click={handleConfirm}>
				{confirmLabel}
			</button>
			<button type="button" class="btn-sec {size}" on:click={() => (confirming = false)}>
				{cancelLabel}
			</button>
		{/if}
	</span>
{:else if size === 'xs'}
	<button
		type="button"
		class="xs-trigger"
		{disabled}
		on:click={() => (confirming = true)}
		{title}
		aria-label={ariaLabel}
	>
		{#if icon}
			<Icon name={icon} />
		{/if}
		{#if label}
			<span>{label}</span>
		{/if}
	</button>
{:else}
	<button
		type="button"
		class="btn-danger {size}"
		{disabled}
		on:click={() => (confirming = true)}
		title={title || undefined}
		aria-label={!label ? ariaLabel : undefined}
	>
		{#if icon && !label}
			<Icon name={icon} />
		{:else}
			{label}
		{/if}
	</button>
{/if}

<style>
	.confirm-group {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
	}
	.xs-trigger {
		background: transparent;
		border: none;
		color: var(--color-text-muted);
		cursor: pointer;
		min-width: 28px;
		min-height: 28px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
	}
	.xs-trigger:hover {
		color: var(--color-error);
	}
	.xs-confirm,
	.xs-cancel {
		border-radius: var(--radius-xs);
		padding: 0.16rem 0.45rem;
		font-size: 0.72rem;
		font-weight: 600;
		cursor: pointer;
	}
	.xs-confirm {
		border: 1px solid var(--color-error-border);
		background: var(--color-error-bg);
		color: var(--color-error);
	}
	.xs-cancel {
		border: 1px solid var(--color-border);
		background: var(--color-bg-elevated);
		color: var(--color-text-secondary);
	}
	@media (max-width: 768px) {
		.xs-trigger {
			min-width: 36px;
			min-height: 36px;
		}
		.xs-confirm,
		.xs-cancel {
			min-height: 32px;
			padding: 0.2rem 0.55rem;
		}
	}
</style>
