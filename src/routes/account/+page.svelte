<script lang="ts">
	import { getLoginUrl, updateUserPreferences } from '$lib/api';
	import MarkdownReportExporter from '$lib/components/account/MarkdownReportExporter.svelte';
	import McpTokenManager from '$lib/components/account/McpTokenManager.svelte';
	import { formatStore, pushToast } from '$lib/stores/app';
	import { authCheckedStore, isAuthenticatedStore, userStore } from '$lib/stores/auth';
	import type { ActiveFormatId } from '$lib/types/lattice';

	let savingFmt = false;

	async function saveDefaultFormat(fmt: ActiveFormatId) {
		savingFmt = true;
		try {
			const updated = await updateUserPreferences({ default_format: fmt });
			userStore.set(updated);
			formatStore.set(fmt);
			pushToast(`Default format updated to ${fmt.toUpperCase()}`, 'success');
		} catch (err) {
			pushToast(err instanceof Error ? err.message : 'Update failed', 'error');
		} finally {
			savingFmt = false;
		}
	}
</script>

<div class="page-focused">
	<header class="page-header">
		<h1>Account & MCP</h1>
		<p class="page-sub">Profile preferences, Markdown report exporter, and remote MCP tokens</p>
	</header>

	{#if $authCheckedStore && !$isAuthenticatedStore}
		<div class="surface-card auth-box">
			<p>Sign in with Discord to manage your preferences and MCP API tokens.</p>
			<a href={getLoginUrl('/account')} class="btn-pri">Continue with Discord</a>
		</div>
	{:else if $userStore}
		<div class="stack">
			<section class="surface-card profile-card">
				<div>
					<h2>{$userStore.display_name}</h2>
					<div class="mono sub-id">{$userStore.user_id} · {$userStore.role}</div>
				</div>
				<div class="pref-row">
					<span class="pref-lbl">Default Format:</span>
					<button
						type="button"
						class="fmt-btn mono"
						class:active={$userStore.default_format === 'premodern'}
						disabled={savingFmt}
						on:click={() => saveDefaultFormat('premodern')}
					>
						PREM
					</button>
					<button
						type="button"
						class="fmt-btn mono"
						class:active={$userStore.default_format === 'legacy'}
						disabled={savingFmt}
						on:click={() => saveDefaultFormat('legacy')}
					>
						LE
					</button>
				</div>
			</section>

			<MarkdownReportExporter />
			<McpTokenManager />
		</div>
	{/if}
</div>

<style>
	.page-focused {
		max-width: 920px;
		margin: 0 auto;
		padding: 1.25rem 1rem 0;
	}
	.page-header {
		margin-bottom: 0.85rem;
	}
	h1 {
		margin: 0;
		font-size: 1.35rem;
		font-weight: 700;
	}
	.page-sub {
		margin: 0.2rem 0 0;
		font-size: 0.84rem;
		color: var(--color-text-secondary);
	}
	.stack {
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}
	.profile-card {
		padding: 1rem;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		flex-wrap: wrap;
	}
	.profile-card h2 {
		margin: 0;
		font-size: 1.05rem;
	}
	.sub-id {
		font-size: 0.76rem;
		color: var(--color-text-muted);
	}
	.pref-row {
		display: flex;
		align-items: center;
		gap: 0.4rem;
	}
	.pref-lbl {
		font-size: 0.82rem;
		color: var(--color-text-secondary);
	}
	.fmt-btn {
		height: 30px;
		padding: 0 0.6rem;
		border-radius: var(--radius-xs);
		border: 1px solid var(--color-border);
		background: var(--color-bg-secondary);
		font-size: 0.76rem;
		font-weight: 600;
		cursor: pointer;
	}
	.fmt-btn.active {
		background: var(--color-primary-alpha);
		border-color: var(--color-primary);
		color: var(--color-primary);
	}
	.auth-box {
		padding: 1.5rem;
		text-align: center;
	}
	.btn-pri {
		height: 36px;
		padding: 0 0.9rem;
		border-radius: var(--radius-sm);
		background: var(--color-primary);
		color: var(--color-text-on-primary);
		font-weight: 600;
		font-size: 0.84rem;
		display: inline-flex;
		align-items: center;
		text-decoration: none;
	}
</style>
