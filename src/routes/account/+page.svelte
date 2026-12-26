<script lang="ts">
	import { onMount } from 'svelte';
	import { deleteUserAccount, updateUserPreferences } from '$lib/api';
	import AccountIdentityTab from '$lib/components/account/AccountIdentityTab.svelte';
	import AccountPreferencesTab from '$lib/components/account/AccountPreferencesTab.svelte';
	import DeleteAccountModal from '$lib/components/account/DeleteAccountModal.svelte';
	import McpTokenManager from '$lib/components/account/McpTokenManager.svelte';
	import Icon from '$lib/components/brand/Icon.svelte';
	import AuthGateCard from '$lib/components/ui/AuthGateCard.svelte';
	import { clearQueuedMatches } from '$lib/offline/outbox';
	import { formatStore, pushToast } from '$lib/stores/app';
	import {
		authCheckedStore,
		clearAuthSession,
		isAuthenticatedStore,
		setCachedUser,
		userStore
	} from '$lib/stores/auth';
	import type { ActiveFormatId } from '$lib/types/lattice';
	import { copyTextWithToast } from '$lib/utils/clipboard';
	import { sanitizeAvatarUrl } from '$lib/utils/metrics';

	type AccountTab = 'preferences' | 'mcp' | 'account';

	const ACCOUNT_TABS: AccountTab[] = ['preferences', 'mcp', 'account'];
	let activeTab: AccountTab = 'preferences';
	let accountTabReady = false;
	let defaultFormat: ActiveFormatId =
		$userStore?.default_format === 'legacy' ? 'legacy' : 'premodern';
	let saving = false;
	let initializedUserKey = '';
	let mcpTokenCount = 0;
	let copiedUserId = false;
	let showDeleteModal = false;
	let deletingAccount = false;

	onMount(() => {
		try {
			const saved = localStorage.getItem('lattice_account_tab') as AccountTab | null;
			if (saved && ACCOUNT_TABS.includes(saved)) {
				activeTab = saved;
			}
		} catch {
			// ignore storage access errors
		}
		accountTabReady = true;
	});

	$: if (accountTabReady && typeof localStorage !== 'undefined') {
		try {
			localStorage.setItem('lattice_account_tab', activeTab);
		} catch {
			// ignore storage access errors
		}
	}

	function handleAccountTabKeydown(event: KeyboardEvent): void {
		const idx = ACCOUNT_TABS.indexOf(activeTab);
		if (idx === -1) return;
		let nextIdx = idx;
		if (event.key === 'ArrowRight') nextIdx = (idx + 1) % ACCOUNT_TABS.length;
		else if (event.key === 'ArrowLeft')
			nextIdx = (idx - 1 + ACCOUNT_TABS.length) % ACCOUNT_TABS.length;
		else if (event.key === 'Home') nextIdx = 0;
		else if (event.key === 'End') nextIdx = ACCOUNT_TABS.length - 1;
		else return;
		event.preventDefault();
		activeTab = ACCOUNT_TABS[nextIdx];
		document.getElementById(`account-tab-${activeTab}`)?.focus();
	}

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
		if (await copyTextWithToast(idToCopy, 'Discord User ID copied')) {
			copiedUserId = true;
			setTimeout(() => (copiedUserId = false), 2000);
		}
	}

	async function handleDeleteAccount(): Promise<void> {
		deletingAccount = true;
		try {
			await deleteUserAccount();
			await clearQueuedMatches();
			clearAuthSession();
			showDeleteModal = false;
			pushToast('Account permanently deleted', 'info');
			if (typeof window !== 'undefined') {
				window.location.href = '/';
			}
		} catch (e) {
			pushToast(e instanceof Error ? e.message : 'Account deletion failed', 'error');
		} finally {
			deletingAccount = false;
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
		<AuthGateCard
			align="left"
			message="Sign in with Discord to manage preferences and issue MCP API tokens."
			loginRedirect="/account"
		/>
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
					</div>
					{#if handleUsername}
						<span class="handle-text">@{handleUsername}</span>
					{/if}
				</div>
			</div>
		</div>

		<div
			class="tab-bar"
			role="tablist"
			tabindex="-1"
			aria-label="Account sections"
			on:keydown={handleAccountTabKeydown}
		>
			<button
				id="account-tab-preferences"
				type="button"
				role="tab"
				aria-selected={activeTab === 'preferences'}
				tabindex={activeTab === 'preferences' ? 0 : -1}
				class="tab-btn"
				class:active={activeTab === 'preferences'}
				on:click={() => (activeTab = 'preferences')}
			>
				<Icon name="sliders" />
				Preferences
			</button>
			<button
				id="account-tab-mcp"
				type="button"
				role="tab"
				aria-selected={activeTab === 'mcp'}
				tabindex={activeTab === 'mcp' ? 0 : -1}
				class="tab-btn"
				class:active={activeTab === 'mcp'}
				on:click={() => (activeTab = 'mcp')}
			>
				<Icon name="plug" />
				MCP Integration
				{#if mcpTokenCount > 0}
					<span class="tab-badge mono">{mcpTokenCount}</span>
				{/if}
			</button>
			<button
				id="account-tab-account"
				type="button"
				role="tab"
				aria-selected={activeTab === 'account'}
				tabindex={activeTab === 'account' ? 0 : -1}
				class="tab-btn"
				class:active={activeTab === 'account'}
				on:click={() => (activeTab = 'account')}
			>
				<Icon name="id-card" />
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
				{deletingAccount}
				onCopyId={copyDiscordId}
				onRequestDelete={() => (showDeleteModal = true)}
			/>
		{/if}
	{/if}
</div>

<DeleteAccountModal
	open={showDeleteModal}
	deleting={deletingAccount}
	onCancel={() => (showDeleteModal = false)}
	onConfirm={handleDeleteAccount}
/>

<style>
	.account-page {
		max-width: var(--container-narrow, 880px);
		margin: 0 auto;
		padding: 1.5rem 1.25rem;
		display: flex;
		flex-direction: column;
		gap: 1.25rem;
	}

	.profile-card {
		padding: 1.35rem 1.5rem;
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 1.25rem;
		flex-wrap: wrap;
	}

	.profile-left {
		display: flex;
		align-items: center;
		gap: 1.25rem;
		flex-wrap: wrap;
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
		font-size: 1.35rem;
		font-weight: 700;
		letter-spacing: -0.02em;
	}

	.handle-text {
		font-family: var(--font-mono);
		font-size: 0.84rem;
		font-weight: 500;
		color: var(--color-text-secondary);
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
	}
</style>
