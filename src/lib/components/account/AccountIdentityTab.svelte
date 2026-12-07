<script lang="ts">
	import { formatLabel } from '$lib/stores/app';
	import type { UserProfile } from '$lib/types/lattice';

	export let user: UserProfile;
	export let handleUsername: string;
	export let userIdChunks: string[];
	export let copiedUserId = false;
	export let onCopyId: () => void | Promise<void>;
</script>

<div class="tab-panel">
	<section class="surface-card settings-card">
		<div class="section-title-row">
			<div class="card-head">
				<h2><i class="fa-solid fa-id-card title-icon" aria-hidden="true"></i> Account Information</h2>
				<p class="card-sub">Identity and role details synced from Discord OAuth.</p>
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
				<dt class="info-label">Account Role</dt>
				<dd class="info-value">
					<span class="role-badge" class:admin={user.is_admin}>
						<i
							class={`fa-solid ${user.is_admin ? 'fa-shield-halved' : 'fa-user'}`}
							aria-hidden="true"
						></i>
						{user.is_admin ? 'Administrator' : 'Pilot'}
					</span>
				</dd>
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
						<i class={`fa-solid ${copiedUserId ? 'fa-check' : 'fa-copy'}`} aria-hidden="true"></i>
						<span>{copiedUserId ? 'Copied' : 'Copy'}</span>
					</button>
				</dd>
			</div>
		</dl>
	</section>
</div>

<style>
	.tab-panel {
		display: flex;
		flex-direction: column;
		gap: 1.15rem;
		min-width: 0;
		max-width: 100%;
	}
	.settings-card {
		padding: 1.35rem;
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}
	.section-title-row {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		padding-bottom: 0.75rem;
		border-bottom: 1px solid var(--color-border);
	}
	.card-head h2 {
		margin: 0;
		font-size: 1.08rem;
		display: flex;
		align-items: center;
		gap: 0.55rem;
	}
	.title-icon {
		color: var(--color-primary);
		font-size: 0.95rem;
	}
	.card-sub {
		margin: 0.2rem 0 0;
		font-size: 0.84rem;
		color: var(--color-text-secondary);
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
	.role-badge {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		padding: 0.22rem 0.6rem;
		border-radius: var(--radius-xs);
		background: var(--color-bg-secondary);
		border: 1px solid var(--color-border);
		font-size: 0.78rem;
		font-weight: 600;
		color: var(--color-text-secondary);
	}
	.role-badge.admin {
		background: var(--color-etherium-bg);
		border-color: var(--color-etherium-border);
		color: var(--color-etherium);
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
		.settings-card {
			padding: 1rem;
		}
		.info-row {
			grid-template-columns: 1fr;
			gap: 0.25rem;
		}
	}
</style>
