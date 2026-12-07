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
			<div class="section-title-icon">
				<i class="fa-solid fa-id-card" aria-hidden="true"></i>
			</div>
			<div class="card-head">
				<h2>Account Information</h2>
				<p class="card-sub">Identity and role details synced from Discord OAuth.</p>
			</div>
		</div>

		<div class="info-grid">
			<div class="info-card">
				<span class="info-label">Username</span>
				<span class="info-value">{handleUsername || user.display_name}</span>
			</div>

			<div class="info-card">
				<span class="info-label">Display Name</span>
				<span class="info-value">{user.display_name}</span>
			</div>

			<div class="info-card">
				<span class="info-label">Account Role</span>
				<div class="info-value">
					<span class="role-badge" class:admin={user.is_admin}>
						<i
							class={`fa-solid ${user.is_admin ? 'fa-shield-halved' : 'fa-user'}`}
							aria-hidden="true"
						></i>
						{user.is_admin ? 'Administrator' : 'Pilot'}
					</span>
				</div>
			</div>

			<div class="info-card">
				<span class="info-label">Default Format</span>
				<span class="info-value">{formatLabel(user.default_format)}</span>
			</div>

			<div class="info-card id-card">
				<div class="id-header">
					<span class="info-label">User ID</span>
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
				</div>
				<div class="user-id-pill mono">
					{#if userIdChunks.length > 0}
						{#each userIdChunks as chunk}
							<span class="id-chunk">{chunk}</span>
						{/each}
					{:else}
						<span>{user.user_id}</span>
					{/if}
				</div>
			</div>
		</div>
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
	.section-title-icon {
		width: 32px;
		height: 32px;
		border-radius: var(--radius-sm);
		background: var(--color-primary-alpha);
		color: var(--color-primary);
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 0.95rem;
		flex-shrink: 0;
	}
	.card-head h2 {
		margin: 0;
		font-size: 1.08rem;
	}
	.card-sub {
		margin: 0.2rem 0 0;
		font-size: 0.84rem;
		color: var(--color-text-secondary);
	}
	.info-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
		gap: 0.85rem;
	}
	.info-card {
		background: var(--color-bg-secondary);
		border: 1px solid var(--color-border);
		border-radius: var(--radius-md);
		padding: 0.85rem 1rem;
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
	}
	.info-card.id-card {
		grid-column: 1 / -1;
	}
	.id-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
	}
	.info-label {
		color: var(--color-text-secondary);
		font-size: 0.74rem;
		text-transform: uppercase;
		font-weight: 600;
		letter-spacing: 0.05em;
	}
	.info-value {
		color: var(--color-text-primary);
		font-weight: 600;
		font-size: 0.95rem;
		word-break: break-word;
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
	.user-id-pill {
		display: inline-flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 0.4rem 0.5rem;
		background: var(--color-bg-hover);
		border: 1px solid var(--color-border);
		padding: 0.35rem 0.75rem;
		border-radius: var(--radius-sm);
		font-size: 0.88rem;
		font-weight: 600;
		color: var(--color-text-primary);
		width: fit-content;
		max-width: 100%;
		letter-spacing: 0.02em;
	}
	.id-chunk {
		letter-spacing: 0.05em;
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
	}
</style>
