<script lang="ts">
	import { goto } from '$app/navigation';
	import { getLoginUrl, logoutSession, updateUserPreferences } from '$lib/api';
	import MarkdownReportExporter from '$lib/components/account/MarkdownReportExporter.svelte';
	import McpTokenManager from '$lib/components/account/McpTokenManager.svelte';
	import ThemeToggle from '$lib/components/layout/ThemeToggle.svelte';
	import { formatLabel, formatStore, pushToast } from '$lib/stores/app';
	import { authCheckedStore, isAuthenticatedStore, userStore } from '$lib/stores/auth';
	import type { ActiveFormatId } from '$lib/types/lattice';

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

	$: avatarInitial = ($userStore?.display_name || 'P').charAt(0).toUpperCase();
	$: formattedUserId = $userStore?.user_id
		? $userStore.user_id.replace(/(.{4})/g, '$1 ').trim()
		: '';

	async function savePreferences(): Promise<void> {
		saving = true;
		try {
			const updated = await updateUserPreferences({
				default_format: defaultFormat
			});
			userStore.set(updated);
			formatStore.set(defaultFormat);
			pushToast('Account preferences saved', 'success');
		} catch (e) {
			pushToast(e instanceof Error ? e.message : 'Save failed', 'error');
		} finally {
			saving = false;
		}
	}

	async function copyDiscordId(): Promise<void> {
		if (!$userStore?.user_id) return;
		try {
			await navigator.clipboard.writeText($userStore.user_id);
			copiedUserId = true;
			pushToast('Discord User ID copied', 'success');
			setTimeout(() => (copiedUserId = false), 2000);
		} catch {
			pushToast('Clipboard unavailable', 'error');
		}
	}

	async function handleLogout(): Promise<void> {
		await logoutSession();
		goto('/');
	}
</script>

<svelte:head>
	<title>Account Settings | Lattice</title>
</svelte:head>

<div class="account-page">
	{#if $authCheckedStore && !$isAuthenticatedStore}
		<header class="page-header">
			<h1>Account Settings</h1>
			<p class="page-sub">Manage your Lattice format defaults, theme, and MCP client access</p>
		</header>
		<div class="surface-card gate-card">
			<p>Sign in with Discord to manage preferences and issue MCP API tokens.</p>
			<a href={getLoginUrl('/account')} class="btn-pri">Continue with Discord</a>
		</div>
	{:else if $userStore}
		<div class="surface-card profile-card">
			<div class="profile-left">
				<div class="avatar-wrap">
					{#if $userStore.avatar_url}
						<img src={$userStore.avatar_url} alt={$userStore.display_name} class="profile-avatar" />
					{:else}
						<div class="avatar-placeholder">{avatarInitial}</div>
					{/if}
					<span class="status-dot" title="Connected"></span>
				</div>

				<div class="profile-info">
					<h1>{$userStore.display_name}</h1>
					<div class="profile-meta">
						<span class="role-badge" class:admin={$userStore.is_admin}>
							<i
								class={`fa-solid ${$userStore.is_admin ? 'fa-shield-halved' : 'fa-user'}`}
								aria-hidden="true"
							></i>
							{$userStore.is_admin ? 'Administrator' : 'Pilot'}
						</span>
					</div>
				</div>
			</div>

			<div class="profile-right">
				<span class="discord-status-badge">
					<span class="discord-pulse-dot" aria-hidden="true"></span>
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
				<i class="fa-solid fa-user" aria-hidden="true"></i>
				Account
			</button>
		</div>

		{#if activeTab === 'preferences'}
			<div class="tab-panel">
				<section class="surface-card settings-card">
					<div class="section-title-row">
						<div class="section-title-icon">
							<i class="fa-solid fa-sliders" aria-hidden="true"></i>
						</div>
						<div class="card-head">
							<h2>Pilot Preferences</h2>
							<p class="card-sub">
								Defaults for your personal matchup matrix, decklists, and match logger.
							</p>
						</div>
					</div>

					<div class="form-grid">
						<div class="field">
							<span>Display Name</span>
							<div class="readonly-val">{$userStore.display_name}</div>
						</div>

						<label class="field">
							<span>Default Format</span>
							<select bind:value={defaultFormat}>
								<option value="premodern">Premodern</option>
								<option value="legacy">Legacy</option>
							</select>
						</label>
					</div>

					<div class="setting-item">
						<div class="setting-info">
							<span class="setting-title">Appearance</span>
							<span class="setting-desc">Choose Light, Dark, or System color theme.</span>
						</div>
						<ThemeToggle />
					</div>

					<div class="save-row">
						<button type="button" class="btn-pri" disabled={saving} on:click={savePreferences}>
							{saving ? 'Saving...' : 'Save Preferences'}
						</button>
					</div>
				</section>

				<MarkdownReportExporter />
			</div>
		{:else if activeTab === 'mcp'}
			<div class="tab-panel">
				<McpTokenManager bind:tokenCount={mcpTokenCount} />
			</div>
		{:else if activeTab === 'account'}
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

					<div class="info-rows">
						<div class="info-row">
							<span class="info-label">Discord User ID</span>
							<div class="id-pill-wrap">
								<code class="id-pill mono">{formattedUserId}</code>
								<button
									type="button"
									class="copy-btn"
									on:click={copyDiscordId}
									aria-label="Copy Discord User ID"
									title="Copy Discord User ID"
								>
									<i class={`fa-solid ${copiedUserId ? 'fa-check' : 'fa-copy'}`} aria-hidden="true"
									></i>
								</button>
							</div>
						</div>

						<div class="info-row">
							<span class="info-label">Default Format</span>
							<span class="info-value">{formatLabel($userStore.default_format)}</span>
						</div>

						<div class="info-row">
							<span class="info-label">Account Role</span>
							<span class="info-value">
								{$userStore.is_admin ? 'Administrator' : 'Pilot'}
							</span>
						</div>
					</div>
				</section>

				<section class="surface-card settings-card danger-zone">
					<div class="setting-item no-border">
						<div class="setting-info">
							<span class="setting-title">Session</span>
							<span class="setting-desc">Sign out of your current Lattice session.</span>
						</div>
						<button type="button" class="btn-danger" on:click={handleLogout}>
							<i class="fa-solid fa-right-from-bracket" aria-hidden="true"></i>
							Logout
						</button>
					</div>
				</section>
			</div>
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
		border-radius: 50%;
	}

	.profile-avatar {
		object-fit: cover;
		border: 2px solid var(--color-primary);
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

	.status-dot {
		position: absolute;
		right: 2px;
		bottom: 2px;
		width: 14px;
		height: 14px;
		border-radius: 50%;
		background: var(--color-success);
		border: 2px solid var(--color-bg-elevated);
	}

	.profile-info {
		display: flex;
		flex-direction: column;
		gap: 0.45rem;
	}

	.profile-info h1 {
		margin: 0;
		font-size: 1.4rem;
	}

	.profile-meta {
		display: flex;
		align-items: center;
		gap: 0.55rem;
		flex-wrap: wrap;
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

	.discord-pulse-dot {
		width: 7px;
		height: 7px;
		border-radius: 50%;
		background-color: var(--color-success);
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
		border-radius: 8px;
		background: var(--color-primary-alpha);
		color: var(--color-primary);
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 0.95rem;
		flex-shrink: 0;
	}

	.account-tabs {
		display: flex;
		gap: 0.35rem;
		border-bottom: 1px solid var(--color-border);
		overflow-x: auto;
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
		padding: 0.1rem 0.45rem;
		border-radius: var(--radius-full);
		background: var(--color-primary-alpha);
		color: var(--color-primary);
		font-size: 0.72rem;
		font-weight: 600;
	}

	.tab-panel {
		display: flex;
		flex-direction: column;
		gap: 1.15rem;
	}

	.settings-card {
		padding: 1.25rem;
		display: flex;
		flex-direction: column;
		gap: 1rem;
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

	.form-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
		gap: 0.85rem;
	}

	.field {
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
	}

	.field span {
		font-size: 0.8rem;
		font-weight: 600;
		color: var(--color-text-secondary);
	}

	.field select {
		height: 38px;
		padding: 0 0.7rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--color-border);
		background: var(--color-bg-secondary);
		color: var(--color-text-primary);
		font-size: 0.88rem;
	}

	.readonly-val {
		height: 38px;
		padding: 0 0.7rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--color-border);
		background: var(--color-bg-secondary);
		color: var(--color-text-secondary);
		font-size: 0.88rem;
		display: flex;
		align-items: center;
	}

	.setting-item {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		flex-wrap: wrap;
		padding: 0.85rem 0;
		border-top: 1px solid var(--color-border-light);
		border-bottom: 1px solid var(--color-border-light);
	}

	.setting-item.no-border {
		padding: 0;
		border: none;
	}

	.setting-info {
		display: flex;
		flex-direction: column;
		gap: 0.2rem;
	}

	.setting-title {
		font-size: 0.92rem;
		font-weight: 600;
	}

	.setting-desc {
		font-size: 0.82rem;
		color: var(--color-text-secondary);
	}

	.save-row {
		display: flex;
		justify-content: flex-end;
	}

	.info-rows {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}

	.info-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		flex-wrap: wrap;
		padding-bottom: 0.65rem;
		border-bottom: 1px solid var(--color-border-light);
	}

	.info-row:last-child {
		padding-bottom: 0;
		border-bottom: none;
	}

	.info-label {
		font-size: 0.86rem;
		color: var(--color-text-secondary);
	}

	.info-value {
		font-size: 0.9rem;
		font-weight: 600;
	}

	.id-pill-wrap {
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
	}

	.id-pill {
		padding: 0.3rem 0.6rem;
		border-radius: var(--radius-xs);
		border: 1px solid var(--color-border);
		background: var(--color-bg-secondary);
		font-size: 0.82rem;
	}

	.copy-btn {
		height: 30px;
		width: 30px;
		border-radius: var(--radius-xs);
		border: 1px solid var(--color-border);
		background: var(--color-bg-secondary);
		color: var(--color-text-secondary);
		display: inline-flex;
		align-items: center;
		justify-content: center;
		cursor: pointer;
	}

	.copy-btn:hover {
		background: var(--color-bg-hover);
		color: var(--color-text-primary);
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
		gap: 0.4rem;
		text-decoration: none;
		cursor: pointer;
	}

	.btn-pri:hover:not(:disabled) {
		background: var(--color-primary-dark);
	}

	.btn-danger {
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
		height: 36px;
		padding: 0 0.95rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--color-error-border);
		background: var(--color-error-bg);
		color: var(--color-error);
		font-size: 0.85rem;
		font-weight: 600;
		cursor: pointer;
	}

	.btn-danger:hover {
		filter: brightness(1.08);
	}
</style>
