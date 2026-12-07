<script lang="ts">
	import { getLoginUrl, updateUserPreferences } from '$lib/api';
	import AccountIdentityTab from '$lib/components/account/AccountIdentityTab.svelte';
	import AccountPreferencesTab from '$lib/components/account/AccountPreferencesTab.svelte';
	import McpTokenManager from '$lib/components/account/McpTokenManager.svelte';
	import { formatStore, pushToast } from '$lib/stores/app';
	import {
		authCheckedStore,
		isAuthenticatedStore,
		setCachedUser,
		userStore
	} from '$lib/stores/auth';
	import type { ActiveFormatId } from '$lib/types/lattice';
	import { sanitizeAvatarUrl } from '$lib/utils/metrics';

	type AccountTab = 'preferences' | 'mcp' | 'account';

	let activeTab: AccountTab = 'preferences';
	let defaultFormat: ActiveFormatId =
		$userStore?.default_format === 'legacy' ? 'legacy' : 'premodern';
	let saving = false;
	let initializedUserKey = '';
	let mcpTokenCount = 0;
	let copiedUserId = false;

	$: if ($userStore && $userStore.user_id !== initializedUserKey) {
		initializedUserKey = $userStore.user_id;
		defaultFormat = $userStore.default_format === 'legacy' ? 'legacy' : 'premodern';
	}

	$: avatarInitial = ($userStore?.display_name || $userStore?.username || 'P')
		.charAt(0)
		.toUpperCase();
	$: numericUserId = ($userStore?.user_id || '').replace(/^discord_/, '');
	$: userIdChunks = numericUserId.match(/.{1,4}/g) || [];
	$: handleUsername = $userStore?.username || '';
	$: safeAvatarUrl = sanitizeAvatarUrl($userStore?.avatar_url);

	async function savePreferences(): Promise<void> {
		saving = true;
		try {
			const updated = await updateUserPreferences({
				default_format: defaultFormat
			});
			setCachedUser(updated);
			formatStore.set(defaultFormat);
			pushToast('Account preferences saved', 'success');
		} catch (e) {
			pushToast(e instanceof Error ? e.message : 'Save failed', 'error');
		} finally {
			saving = false;
		}
	}

	async function copyDiscordId(): Promise<void> {
		const idToCopy = numericUserId || $userStore?.user_id;
		if (!idToCopy) return;
		try {
			await navigator.clipboard.writeText(idToCopy);
			copiedUserId = true;
			pushToast('Discord User ID copied', 'success');
			setTimeout(() => (copiedUserId = false), 2000);
		} catch {
			pushToast('Clipboard unavailable', 'error');
		}
	}
</script>

<svelte:head>
	<title>Account Settings | Lattice</title>
</svelte:head>

<div class="account-page">
	{#if $authCheckedStore && !$isAuthenticatedStore}
		<header class="page-header">
			<h1>Account Settings</h1>
			<p class="page-sub">Manage your Lattice format defaults and MCP client access</p>
		</header>
		<div class="surface-card gate-card">
			<p>Sign in with Discord to manage preferences and issue MCP API tokens.</p>
			<a href={getLoginUrl('/account')} class="btn-pri">Continue with Discord</a>
		</div>
	{:else if $userStore}
		<div class="surface-card profile-card">
			<div class="profile-left">
				<div class="avatar-wrap">
					{#if safeAvatarUrl}
						<img src={safeAvatarUrl} alt={$userStore.display_name} class="profile-avatar" />
					{:else}
						<div class="avatar-placeholder">{avatarInitial}</div>
					{/if}
				</div>

				<div class="profile-info">
					<div class="username-wrapper">
						<h1>{$userStore.display_name}</h1>
						<span class="role-badge" class:admin={$userStore.is_admin}>
							<i
								class={`fa-solid ${$userStore.is_admin ? 'fa-shield-halved' : 'fa-user'}`}
								aria-hidden="true"
							></i>
							{$userStore.is_admin ? 'Administrator' : 'Pilot'}
						</span>
					</div>
					{#if handleUsername}
						<span class="handle-text">@{handleUsername}</span>
					{/if}
				</div>
			</div>

			<div class="profile-right">
				<span class="discord-status-badge">
					<i class="fa-brands fa-discord" aria-hidden="true"></i>
					Discord Connected
				</span>
			</div>
		</div>

		<div class="account-tabs" role="tablist" aria-label="Account sections">
			<button
				type="button"
				role="tab"
				aria-selected={activeTab === 'preferences'}
				class="tab-btn"
				class:active={activeTab === 'preferences'}
				on:click={() => (activeTab = 'preferences')}
			>
				<i class="fa-solid fa-sliders" aria-hidden="true"></i>
				Preferences
			</button>
			<button
				type="button"
				role="tab"
				aria-selected={activeTab === 'mcp'}
				class="tab-btn"
				class:active={activeTab === 'mcp'}
				on:click={() => (activeTab = 'mcp')}
			>
				<i class="fa-solid fa-plug" aria-hidden="true"></i>
				MCP Integration
				{#if mcpTokenCount > 0}
					<span class="tab-badge mono">{mcpTokenCount}</span>
				{/if}
			</button>
			<button
				type="button"
				role="tab"
				aria-selected={activeTab === 'account'}
				class="tab-btn"
				class:active={activeTab === 'account'}
				on:click={() => (activeTab = 'account')}
			>
				<i class="fa-solid fa-id-card" aria-hidden="true"></i>
				Account
			</button>
		</div>

		{#if activeTab === 'preferences'}
			<AccountPreferencesTab bind:defaultFormat {saving} onSave={savePreferences} />
		{:else if activeTab === 'mcp'}
			<div class="tab-panel">
				<McpTokenManager bind:tokenCount={mcpTokenCount} />
			</div>
		{:else if activeTab === 'account'}
			<AccountIdentityTab
				user={$userStore}
				{handleUsername}
				{userIdChunks}
				{copiedUserId}
				onCopyId={copyDiscordId}
			/>
		{/if}
	{/if}
</div>

<style>
	.account-page {
		max-width: 860px;
		margin: 0 auto;
		padding: 1.5rem 1.25rem;
		display: flex;
		flex-direction: column;
		gap: 1.25rem;
	}

	.page-header h1 {
		margin: 0;
		font-size: 1.45rem;
	}

	.page-sub {
		margin: 0.25rem 0 0;
		font-size: 0.88rem;
		color: var(--color-text-secondary);
	}

	.gate-card {
		padding: 1.4rem;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.85rem;
	}

	.gate-card p {
		margin: 0;
		color: var(--color-text-secondary);
	}

	.profile-card {
		padding: 1.35rem 1.5rem;
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 1.25rem;
		flex-wrap: wrap;
		border-top: 2px solid var(--color-primary);
	}

	.profile-left {
		display: flex;
		align-items: center;
		gap: 1.25rem;
		flex-wrap: wrap;
	}

	.profile-right {
		display: flex;
		align-items: center;
		gap: 0.75rem;
	}

	.avatar-wrap {
		position: relative;
		width: 72px;
		height: 72px;
		flex-shrink: 0;
	}

	.profile-avatar,
	.avatar-placeholder {
		width: 72px;
		height: 72px;
		border-radius: var(--radius-sm);
	}

	.profile-avatar {
		object-fit: cover;
		border: 2px solid var(--color-border);
		box-shadow: var(--shadow-sm);
		background-color: var(--color-bg-secondary);
	}

	.avatar-placeholder {
		background: var(--color-primary);
		color: var(--color-text-on-primary);
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 1.75rem;
		font-weight: 700;
	}

	.profile-info {
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
		min-width: 0;
	}

	.username-wrapper {
		display: flex;
		align-items: center;
		gap: 0.7rem;
		flex-wrap: wrap;
	}

	.profile-info h1 {
		margin: 0;
		font-size: 1.5rem;
		font-weight: 700;
		letter-spacing: -0.025em;
	}

	.handle-text {
		font-family: var(--font-mono);
		font-size: 0.84rem;
		font-weight: 500;
		color: var(--color-text-secondary);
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

	.discord-status-badge {
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
		padding: 0.42rem 0.78rem;
		background: var(--color-bg-secondary);
		border: 1px solid var(--color-border);
		color: var(--color-text-secondary);
		border-radius: var(--radius-sm);
		font-family: var(--font-mono);
		font-size: 0.76rem;
		font-weight: 600;
		letter-spacing: 0.02em;
	}

	.account-tabs {
		display: flex;
		gap: 0.35rem;
		border-bottom: 1px solid var(--color-border);
		overflow-x: auto;
		scrollbar-width: none;
	}

	.account-tabs::-webkit-scrollbar {
		display: none;
	}

	.tab-btn {
		display: inline-flex;
		align-items: center;
		gap: 0.48rem;
		padding: 0.68rem 1rem;
		border: none;
		border-bottom: 2px solid transparent;
		background: transparent;
		color: var(--color-text-secondary);
		font-size: 0.9rem;
		font-weight: 500;
		cursor: pointer;
		white-space: nowrap;
		transition:
			color var(--transition-fast),
			border-color var(--transition-fast);
	}

	.tab-btn:hover {
		color: var(--color-text-primary);
	}

	.tab-btn.active {
		color: var(--color-primary);
		border-bottom-color: var(--color-primary);
		font-weight: 600;
	}

	.tab-badge {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-width: 20px;
		height: 19px;
		padding: 0 0.45rem;
		border-radius: var(--radius-xs);
		background: var(--color-primary-alpha);
		color: var(--color-primary);
		font-size: 0.72rem;
		font-weight: 600;
	}

	.tab-panel {
		display: flex;
		flex-direction: column;
		gap: 1.15rem;
		min-width: 0;
		max-width: 100%;
	}

	.btn-pri {
		height: 36px;
		padding: 0 0.95rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--color-primary);
		background: var(--color-primary);
		color: var(--color-text-on-primary);
		font-size: 0.85rem;
		font-weight: 600;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.4rem;
		text-decoration: none;
		cursor: pointer;
	}

	.btn-pri:hover:not(:disabled) {
		background: var(--color-primary-dark);
	}

	@media (max-width: 640px) {
		.account-page {
			padding: 1rem 0.85rem;
			gap: 1rem;
		}

		.profile-card {
			flex-direction: column;
			align-items: flex-start;
			gap: 0.9rem;
			padding: 1.05rem;
		}

		.avatar-wrap,
		.profile-avatar,
		.avatar-placeholder {
			width: 56px;
			height: 56px;
			font-size: 1.35rem;
		}

		.profile-info h1 {
			font-size: 1.25rem;
		}

		.tab-btn {
			padding: 0.6rem 0.75rem;
			font-size: 0.84rem;
		}
	}
</style>
