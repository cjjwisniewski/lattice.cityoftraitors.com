<script lang="ts">
	import DataPortabilityCard from '$lib/components/account/DataPortabilityCard.svelte';
	import Icon from '$lib/components/brand/Icon.svelte';
	import { formatLabel } from '$lib/stores/app';
	import type { UserProfile } from '$lib/types/lattice';

	export let user: UserProfile;
	export let handleUsername: string;
	export let userIdChunks: string[];
	export let copiedUserId = false;
	export let deletingAccount = false;
	export let onCopyId: () => void | Promise<void>;
	export let onRequestDelete: () => void;
</script>

<div class="tab-panel">
	<section class="surface-card panel-card">
		<div class="section-title-row">
			<div class="card-head">
				<h2><Icon name="id-card" className="title-icon" /> Account Information</h2>
			</div>
		</div>

		<dl class="info-ledger">
			<div class="info-row">
				<dt class="info-label">Username</dt>
				<dd class="info-value">{handleUsername || user.display_name}</dd>
			</div>

			<div class="info-row">
				<dt class="info-label">Display Name</dt>
				<dd class="info-value">{user.display_name}</dd>
			</div>

			<div class="info-row">
				<dt class="info-label">Default Format</dt>
				<dd class="info-value">{formatLabel(user.default_format)}</dd>
			</div>

			<div class="info-row">
				<dt class="info-label">User ID</dt>
				<dd class="info-value id-row">
					<span class="user-id-mono mono">
						{#if userIdChunks.length > 0}
							{userIdChunks.join(' ')}
						{:else}
							{user.user_id}
						{/if}
					</span>
					<button
						type="button"
						class="copy-id-btn"
						on:click={onCopyId}
						aria-label="Copy Discord User ID"
						title="Copy Discord User ID"
					>
						<Icon name={copiedUserId ? 'check' : 'copy'} />
						<span>{copiedUserId ? 'Copied' : 'Copy'}</span>
					</button>
				</dd>
			</div>
		</dl>
	</section>

	<DataPortabilityCard {user} />

	<section class="surface-card panel-card danger-zone">
		<div class="section-title-row">
			<div class="card-head">
				<h2><Icon name="triangle-exclamation" className="title-icon danger-icon" /> Danger Zone</h2>
			</div>
		</div>

		<div class="danger-item">
			<div class="danger-info">
				<span class="danger-title">Delete Account</span>
				<span class="danger-desc">
					Permanently remove your account and all associated match logs, decklists, tournaments, and
					MCP API tokens from Lattice.
				</span>
			</div>
			<button
				type="button"
				class="btn-danger delete-btn"
				disabled={deletingAccount}
				on:click={onRequestDelete}
			>
				<Icon name="trash" />
				<span>{deletingAccount ? 'Deleting…' : 'Delete Account'}</span>
			</button>
		</div>
	</section>
</div>

<style>
	.card-head h2 :global(.title-icon) {
		color: var(--color-primary);
		font-size: 0.95rem;
	}
	.card-head h2 :global(.danger-icon) {
		color: var(--color-error);
	}
	.danger-zone {
		border-color: var(--color-error-border);
		background: var(--color-error-bg);
	}
	.danger-zone .section-title-row {
		border-bottom-color: var(--color-error-border);
	}
	.danger-zone h2 {
		color: var(--color-error);
	}
	.danger-item {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1.25rem;
		flex-wrap: wrap;
	}
	.danger-info {
		display: flex;
		flex-direction: column;
		gap: 0.2rem;
		flex: 1;
		min-width: 220px;
	}
	.danger-title {
		color: var(--color-error);
		font-size: 0.95rem;
		font-weight: 600;
	}
	.danger-desc {
		color: var(--color-text-secondary);
		font-size: 0.84rem;
		line-height: 1.45;
	}
	.info-ledger {
		margin: 0;
		display: flex;
		flex-direction: column;
	}
	.info-row {
		display: grid;
		grid-template-columns: 160px 1fr;
		align-items: center;
		gap: 0.5rem 1.25rem;
		padding: 0.72rem 0;
		border-bottom: 1px solid var(--color-border-light);
	}
	.info-row:last-child {
		border-bottom: none;
		padding-bottom: 0;
	}
	.info-label {
		color: var(--color-text-secondary);
		font-size: 0.76rem;
		text-transform: uppercase;
		font-weight: 600;
		letter-spacing: 0.05em;
	}
	.info-value {
		margin: 0;
		color: var(--color-text-primary);
		font-weight: 600;
		font-size: 0.94rem;
		word-break: break-word;
	}
	.id-row {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 0.6rem;
	}
	.user-id-mono {
		font-size: 0.86rem;
		color: var(--color-text-primary);
	}
	.copy-id-btn {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		background: transparent;
		border: 1px solid var(--color-border);
		color: var(--color-text-secondary);
		font-size: 0.75rem;
		font-weight: 600;
		padding: 0.2rem 0.55rem;
		border-radius: var(--radius-xs);
		cursor: pointer;
	}
	.copy-id-btn:hover {
		color: var(--color-primary);
		border-color: var(--color-primary);
		background: var(--color-primary-alpha);
	}
	@media (max-width: 640px) {
		.info-row {
			grid-template-columns: 1fr;
			gap: 0.25rem;
		}
		.delete-btn {
			width: 100%;
			justify-content: center;
		}
	}
</style>
