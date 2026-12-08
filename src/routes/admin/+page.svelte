<script lang="ts">
	import { onMount } from 'svelte';
	import {
		createMajorEvent,
		deleteMajorEvent,
		fetchAdminArchetypes,
		fetchAdminOverview,
		fetchBanner,
		fetchTournaments,
		getLoginUrl,
		mapAdminAlias,
		triggerAdminMetaSync,
		updateAdminBanner
	} from '$lib/api';
	import AdminArchetypesTab from '$lib/components/admin/AdminArchetypesTab.svelte';
	import AdminBannerTab from '$lib/components/admin/AdminBannerTab.svelte';
	import AdminHealthTab from '$lib/components/admin/AdminHealthTab.svelte';
	import AdminMajorEventsTab from '$lib/components/admin/AdminMajorEventsTab.svelte';
	import AdminOverviewTab from '$lib/components/admin/AdminOverviewTab.svelte';
	import AdminUsersTab from '$lib/components/admin/AdminUsersTab.svelte';
	import Icon from '$lib/components/brand/Icon.svelte';
	import { formatStore, pushToast } from '$lib/stores/app';
	import { authCheckedStore, isAuthenticatedStore, userStore } from '$lib/stores/auth';
	import type {
		AdminOverviewResponse,
		BannerType,
		CanonicalArchetype,
		FormatId,
		MajorEventRecord,
		UnmappedArchetype
	} from '$lib/types/lattice';

	type AdminTab = 'overview' | 'health' | 'users' | 'archetypes' | 'major_events' | 'banner';

	const ADMIN_TABS: AdminTab[] = [
		'overview',
		'health',
		'users',
		'archetypes',
		'major_events',
		'banner'
	];
	const ADMIN_TAB_STORAGE_KEY = 'lattice_admin_tab';

	let activeTab: AdminTab = 'overview';
	let loading = false;
	let loadedOnce = false;
	let lastLoadedFormat: FormatId | null = null;
	let lastCheckedUtc: string | null = null;
	let archSeq = 0;
	let meSeq = 0;
	let overviewSeq = 0;

	let overview: AdminOverviewResponse | null = null;
	let canonical: CanonicalArchetype[] = [];
	let unmapped: UnmappedArchetype[] = [];
	let targetSelection: Record<string, string> = {};
	let syncing = false;

	let bannerMessage = '';
	let bannerType: BannerType = 'info';
	let bannerEnabled = false;
	let savingBanner = false;
	let bannerLoaded = false;

	let majorEvents: MajorEventRecord[] = [];
	let meName = '';
	let meDate = new Date().toISOString().slice(0, 10);
	let meLocation = '';
	let meNotes = '';
	let savingMajorEvent = false;
	let deletingMajorId: string | null = null;

	$: canAccessAdmin = Boolean($authCheckedStore && $isAuthenticatedStore && $userStore?.is_admin);
	$: if (canAccessAdmin && (!loadedOnce || lastLoadedFormat !== $formatStore)) {
		const isFirst = !loadedOnce;
		loadedOnce = true;
		lastLoadedFormat = $formatStore;
		if (isFirst) {
			loadAllAdminData($formatStore);
		} else {
			loadArchetypesData($formatStore).catch(() => {});
			loadMajorEventsData($formatStore).catch(() => {});
		}
	}

	async function loadOverviewData(): Promise<void> {
		const seq = ++overviewSeq;
		const data = await fetchAdminOverview();
		if (seq !== overviewSeq) return;
		overview = data;
		lastCheckedUtc = new Date().toISOString();
	}

	async function loadArchetypesData(fmt: FormatId): Promise<void> {
		const seq = ++archSeq;
		const res = await fetchAdminArchetypes(fmt);
		if (seq !== archSeq) return;
		canonical = res.archetypes;
		unmapped = res.unmapped;
		for (const u of unmapped) {
			if (!targetSelection[u.row_key] && canonical.length > 0) {
				targetSelection[u.row_key] = canonical[0].slug;
			}
		}
		targetSelection = { ...targetSelection };
	}

	async function loadBannerConfig(): Promise<void> {
		if (bannerLoaded) return;
		try {
			const data = await fetchBanner();
			bannerMessage = data.message || '';
			bannerType = data.type || 'info';
			bannerEnabled = Boolean(data.enabled);
			bannerLoaded = true;
		} catch {
			bannerLoaded = true;
		}
	}

	async function loadMajorEventsData(fmt: FormatId): Promise<void> {
		const seq = ++meSeq;
		const res = await fetchTournaments({ format: fmt });
		if (seq !== meSeq) return;
		majorEvents = res.major_events || [];
	}

	async function loadAllAdminData(fmt: FormatId): Promise<void> {
		loading = true;
		try {
			await Promise.all([
				loadOverviewData(),
				loadArchetypesData(fmt),
				loadBannerConfig(),
				loadMajorEventsData(fmt)
			]);
		} catch (e) {
			pushToast(e instanceof Error ? e.message : 'Failed to load admin console.', 'error');
		} finally {
			loading = false;
		}
	}

	async function handleCreateMajorEvent(): Promise<void> {
		if (!meName.trim() || savingMajorEvent) return;
		savingMajorEvent = true;
		try {
			const res = await createMajorEvent({
				format_id: $formatStore,
				name: meName.trim(),
				event_date: meDate || undefined,
				location: meLocation.trim() || undefined,
				notes: meNotes.trim() || undefined
			});
			pushToast(`Created Major Event: ${res.major_event.name}`, 'success');
			meName = '';
			meLocation = '';
			meNotes = '';
			await loadMajorEventsData($formatStore);
		} catch (e) {
			pushToast(e instanceof Error ? e.message : 'Failed to create Major Event.', 'error');
		} finally {
			savingMajorEvent = false;
		}
	}

	async function handleDeleteMajorEvent(me: MajorEventRecord): Promise<void> {
		if (deletingMajorId) return;
		deletingMajorId = me.major_event_id;
		try {
			await deleteMajorEvent(me.major_event_id);
			pushToast(`Deleted Major Event ${me.name} (pilot data preserved)`, 'info');
			await loadMajorEventsData($formatStore);
		} catch (e) {
			pushToast(e instanceof Error ? e.message : 'Failed to delete Major Event.', 'error');
		} finally {
			deletingMajorId = null;
		}
	}

	async function refreshArchetypes(): Promise<void> {
		try {
			await loadArchetypesData($formatStore);
		} catch (e) {
			pushToast(e instanceof Error ? e.message : 'Failed to load archetypes.', 'error');
		}
	}

	async function handleMap(u: UnmappedArchetype): Promise<void> {
		const targetSlug = targetSelection[u.row_key];
		if (!targetSlug) return;
		try {
			await mapAdminAlias({
				action: 'map_alias',
				format_id: u.format_id,
				target_slug: targetSlug,
				alias: u.raw_name,
				mtgtop8_id: u.mtgtop8_id,
				unmapped_row_key: u.row_key
			});
			pushToast(`Mapped "${u.raw_name}" -> ${targetSlug}`, 'success');
			await Promise.all([loadArchetypesData($formatStore), loadOverviewData()]);
		} catch (e) {
			pushToast(e instanceof Error ? e.message : 'Mapping failed', 'error');
		}
	}

	async function handleSync(formats: FormatId[]): Promise<void> {
		syncing = true;
		try {
			await triggerAdminMetaSync(formats);
			const fmtLabels = formats.map((f) => f.charAt(0).toUpperCase() + f.slice(1)).join(' & ');
			pushToast(`Metagame sync completed for ${fmtLabels}.`, 'success');
			await Promise.all([loadArchetypesData($formatStore), loadOverviewData()]);
		} catch (e) {
			pushToast(e instanceof Error ? e.message : 'Meta sync failed', 'error');
		} finally {
			syncing = false;
		}
	}

	async function handleSaveBanner(): Promise<void> {
		if (bannerEnabled && !bannerMessage.trim()) {
			pushToast('Enter a banner message before enabling the announcement.', 'error');
			return;
		}
		savingBanner = true;
		try {
			const saved = await updateAdminBanner({
				message: bannerMessage.trim(),
				type: bannerType,
				enabled: bannerEnabled
			});
			bannerMessage = saved.message;
			bannerType = saved.type;
			bannerEnabled = saved.enabled;
			pushToast(
				saved.enabled
					? 'Site announcement banner published.'
					: 'Site announcement banner disabled.',
				'success'
			);
		} catch (e) {
			pushToast(e instanceof Error ? e.message : 'Failed to save announcement banner.', 'error');
		} finally {
			savingBanner = false;
		}
	}

	async function handleClearBanner(): Promise<void> {
		bannerEnabled = false;
		bannerMessage = '';
		await handleSaveBanner();
	}

	function formatUtc(iso: string | null | undefined): string {
		if (!iso) return 'Never';
		const d = new Date(iso);
		if (Number.isNaN(d.getTime())) return iso;
		return d.toLocaleString(undefined, {
			month: 'short',
			day: 'numeric',
			year: 'numeric',
			hour: '2-digit',
			minute: '2-digit'
		});
	}

	$: poisonDepth = overview?.stats.poison_depth ?? 0;
	$: unmappedPending = overview?.stats.unmapped_pending ?? 0;
	$: isSystemDegraded = poisonDepth > 0;

	function setActiveTab(tab: AdminTab): void {
		activeTab = tab;
		if (typeof localStorage !== 'undefined') {
			try {
				localStorage.setItem(ADMIN_TAB_STORAGE_KEY, tab);
			} catch {
				// Ignore storage errors
			}
		}
	}

	function handleAdminTabKeydown(event: KeyboardEvent): void {
		const idx = ADMIN_TABS.indexOf(activeTab);
		if (idx === -1) return;
		let nextIdx = idx;
		if (event.key === 'ArrowRight') nextIdx = (idx + 1) % ADMIN_TABS.length;
		else if (event.key === 'ArrowLeft') nextIdx = (idx - 1 + ADMIN_TABS.length) % ADMIN_TABS.length;
		else if (event.key === 'Home') nextIdx = 0;
		else if (event.key === 'End') nextIdx = ADMIN_TABS.length - 1;
		else return;
		event.preventDefault();
		const nextTab = ADMIN_TABS[nextIdx];
		setActiveTab(nextTab);
		document.getElementById(`admin-tab-${nextTab}`)?.focus();
	}

	onMount(() => {
		if (typeof localStorage !== 'undefined') {
			try {
				const saved = localStorage.getItem(ADMIN_TAB_STORAGE_KEY) as AdminTab | null;
				if (saved && ADMIN_TABS.includes(saved)) {
					activeTab = saved;
				}
			} catch {
				// Ignore storage errors
			}
		}
		if (canAccessAdmin && !loadedOnce) {
			loadedOnce = true;
			loadAllAdminData($formatStore);
		}
	});
</script>

<svelte:head>
	<title>Admin Console | Lattice</title>
</svelte:head>

<div class="page-wide">
	{#if !$authCheckedStore}
		<div class="surface-card gate-card">
			<p>Loading admin console…</p>
		</div>
	{:else if !$isAuthenticatedStore}
		<div class="surface-card gate-card">
			<p>Sign in with an administrator account to access the Lattice Admin Console.</p>
			<a href={getLoginUrl('/admin')} class="btn-pri">Continue with Discord</a>
		</div>
	{:else if !$userStore?.is_admin}
		<div class="surface-card gate-card">
			<p>
				<Icon name="lock" /> Administrator privileges are required to view system stats, manage canonical
				archetypes, or publish site banners.
			</p>
			<a href="/" class="btn-sec">Return to Lattice</a>
		</div>
	{:else}
		<div class="workspace-toolbar">
			<div class="toolbar-left">
				<h1 class="admin-badge">
					<Icon name="shield-halved" />
					<span>Admin Console</span>
				</h1>
				{#if $userStore}
					<span class="user-pill" title="Logged in as {$userStore.display_name}">
						<Icon name="user" />
						<span>{$userStore.display_name}</span>
					</span>
				{/if}
			</div>

			<div class="toolbar-right">
				{#if overview}
					<div
						class="status-indicator-pill"
						class:degraded={isSystemDegraded}
						title="System Status: {isSystemDegraded ? 'Degraded' : 'Healthy'}"
					>
						<span class="status-dot" class:degraded={isSystemDegraded}></span>
						<span>{isSystemDegraded ? 'System Degraded' : 'System Healthy'}</span>
					</div>
					<div class="card-counter" title="Total registered pilots">
						<Icon name="users" />
						<span><strong>{overview.stats.total_users}</strong> pilots</span>
					</div>
				{/if}
				<button
					type="button"
					class="toolbar-icon-btn"
					disabled={loading}
					on:click={() => loadAllAdminData($formatStore)}
					title="Refresh All Admin Data"
					aria-label="Refresh All Admin Data"
				>
					<Icon name="rotate" spin={loading} />
				</button>
			</div>
		</div>

		<div
			class="admin-tabs"
			role="tablist"
			tabindex="-1"
			aria-label="Admin Console Sections"
			on:keydown={handleAdminTabKeydown}
		>
			<button
				id="admin-tab-overview"
				type="button"
				role="tab"
				aria-selected={activeTab === 'overview'}
				aria-controls="admin-panel-overview"
				tabindex={activeTab === 'overview' ? 0 : -1}
				class="tab-btn"
				class:active={activeTab === 'overview'}
				on:click={() => setActiveTab('overview')}
			>
				<Icon name="chart-line" />
				<span>Overview</span>
			</button>
			<button
				id="admin-tab-health"
				type="button"
				role="tab"
				aria-selected={activeTab === 'health'}
				aria-controls="admin-panel-health"
				tabindex={activeTab === 'health' ? 0 : -1}
				class="tab-btn"
				class:active={activeTab === 'health'}
				on:click={() => setActiveTab('health')}
			>
				<Icon name="activity" />
				<span>System Health</span>
				{#if poisonDepth > 0}
					<span class="tab-badge alert mono">{poisonDepth}</span>
				{:else if unmappedPending > 0}
					<span class="tab-badge warn">!</span>
				{/if}
			</button>
			<button
				id="admin-tab-users"
				type="button"
				role="tab"
				aria-selected={activeTab === 'users'}
				aria-controls="admin-panel-users"
				tabindex={activeTab === 'users' ? 0 : -1}
				class="tab-btn"
				class:active={activeTab === 'users'}
				on:click={() => setActiveTab('users')}
			>
				<Icon name="users" />
				<span>Users</span>
				{#if overview}
					<span class="tab-badge mono">{overview.stats.total_users}</span>
				{/if}
			</button>
			<button
				id="admin-tab-archetypes"
				type="button"
				role="tab"
				aria-selected={activeTab === 'archetypes'}
				aria-controls="admin-panel-archetypes"
				tabindex={activeTab === 'archetypes' ? 0 : -1}
				class="tab-btn"
				class:active={activeTab === 'archetypes'}
				on:click={() => setActiveTab('archetypes')}
			>
				<Icon name="sitemap" />
				<span>Archetypes</span>
				{#if unmapped.length > 0}
					<span class="tab-badge warn mono">{unmapped.length}</span>
				{/if}
			</button>
			<button
				id="admin-tab-major_events"
				type="button"
				role="tab"
				aria-selected={activeTab === 'major_events'}
				aria-controls="admin-panel-major_events"
				tabindex={activeTab === 'major_events' ? 0 : -1}
				class="tab-btn"
				class:active={activeTab === 'major_events'}
				on:click={() => setActiveTab('major_events')}
			>
				<Icon name="trophy" />
				<span>Major Events</span>
				{#if majorEvents.length > 0}
					<span class="tab-badge mono">{majorEvents.length}</span>
				{/if}
			</button>
			<button
				id="admin-tab-banner"
				type="button"
				role="tab"
				aria-selected={activeTab === 'banner'}
				aria-controls="admin-panel-banner"
				tabindex={activeTab === 'banner' ? 0 : -1}
				class="tab-btn"
				class:active={activeTab === 'banner'}
				on:click={() => setActiveTab('banner')}
			>
				<Icon name="bullhorn" />
				<span>Banner</span>
				{#if bannerEnabled}
					<span class="tab-live-dot" title="Banner is currently live"></span>
				{/if}
			</button>
		</div>

		<div
			class="admin-content"
			role="tabpanel"
			id="admin-panel-{activeTab}"
			aria-labelledby="admin-tab-{activeTab}"
		>
			{#if activeTab === 'overview'}
				<AdminOverviewTab {overview} {loading} {syncing} {formatUtc} onSync={handleSync} />
			{:else if activeTab === 'health'}
				<AdminHealthTab
					{overview}
					{loading}
					{syncing}
					{lastCheckedUtc}
					{formatUtc}
					onRefresh={() => loadAllAdminData($formatStore)}
					onSync={handleSync}
					onOpenArchetypes={() => setActiveTab('archetypes')}
				/>
			{:else if activeTab === 'users'}
				<AdminUsersTab users={overview?.users ?? []} {formatUtc} />
			{:else if activeTab === 'archetypes'}
				<AdminArchetypesTab
					currentFormat={$formatStore}
					{unmapped}
					{canonical}
					bind:targetSelection
					onRefresh={refreshArchetypes}
					onMap={handleMap}
				/>
			{:else if activeTab === 'major_events'}
				<AdminMajorEventsTab
					currentFormat={$formatStore}
					{majorEvents}
					bind:meName
					bind:meDate
					bind:meLocation
					bind:meNotes
					{savingMajorEvent}
					{deletingMajorId}
					onCreate={handleCreateMajorEvent}
					onDelete={handleDeleteMajorEvent}
				/>
			{:else if activeTab === 'banner'}
				<AdminBannerTab
					bind:bannerMessage
					bind:bannerType
					bind:bannerEnabled
					{savingBanner}
					onSave={handleSaveBanner}
					onClear={handleClearBanner}
				/>
			{/if}
		</div>
	{/if}
</div>

<style>
	.page-wide {
		max-width: 1540px;
		margin: 0 auto;
		padding: 1.35rem 1.25rem;
		display: flex;
		flex-direction: column;
		gap: 1.15rem;
	}
	.workspace-toolbar {
		padding: 0.7rem 1rem;
		background: var(--color-bg-elevated);
		border: 1px solid var(--color-border);
		border-radius: var(--radius-md);
		box-shadow: var(--shadow-sm);
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 1rem;
		flex-wrap: wrap;
	}
	.toolbar-left,
	.toolbar-right {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		flex-wrap: wrap;
	}
	.admin-badge {
		margin: 0;
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0 0.85rem;
		height: 36px;
		border-radius: var(--radius-sm);
		background: var(--color-primary-alpha);
		border: 1px solid var(--color-primary-border);
		color: var(--color-primary);
		font-size: 0.875rem;
		font-weight: 700;
		letter-spacing: 0.02em;
	}
	.user-pill {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		background: var(--color-bg-secondary);
		border: 1px solid var(--color-border);
		padding: 0 0.85rem;
		height: 36px;
		border-radius: var(--radius-sm);
		font-size: 0.85rem;
		font-weight: 600;
		color: var(--color-text-primary);
	}
	.status-indicator-pill {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		background: var(--color-success-bg);
		border: 1px solid var(--color-success-border);
		color: var(--color-success);
		padding: 0 0.85rem;
		height: 36px;
		border-radius: var(--radius-sm);
		font-size: 0.825rem;
		font-weight: 600;
	}
	.status-indicator-pill.degraded {
		color: var(--color-warning);
		border-color: var(--color-warning-border);
		background: var(--color-warning-bg);
	}
	.status-dot {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background-color: var(--color-success);
	}
	.status-dot.degraded {
		background-color: var(--color-warning);
	}
	.card-counter {
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
		font-size: 0.825rem;
		color: var(--color-text-secondary);
		background: var(--color-bg-secondary);
		border: 1px solid var(--color-border);
		padding: 0 0.85rem;
		height: 36px;
		border-radius: var(--radius-sm);
		font-weight: 500;
	}
	.card-counter strong {
		font-family: var(--font-mono);
		font-variant-numeric: tabular-nums;
		color: var(--color-text-primary);
		font-weight: 700;
	}
	.toolbar-icon-btn {
		width: 36px;
		height: 36px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		background: var(--color-bg-secondary);
		border: 1px solid var(--color-border);
		border-radius: var(--radius-sm);
		color: var(--color-text-secondary);
		cursor: pointer;
		font-size: 0.9rem;
		transition: all var(--transition-fast);
	}
	.toolbar-icon-btn:hover:not(:disabled) {
		border-color: var(--color-primary);
		color: var(--color-primary);
		background: var(--color-bg-hover);
	}
	.toolbar-icon-btn:disabled {
		opacity: 0.6;
		cursor: not-allowed;
	}
	.gate-card {
		padding: 1.5rem;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.85rem;
	}
	.gate-card p {
		margin: 0;
		color: var(--color-text-secondary);
	}
	.admin-tabs {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.25rem 0.35rem;
		border-bottom: 1px solid var(--color-border);
	}
	.tab-btn {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.65rem 1rem;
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
		background: var(--color-bg-secondary);
		border: 1px solid var(--color-border);
		font-size: 0.72rem;
		font-weight: 600;
	}
	.tab-btn.active .tab-badge {
		background: var(--color-primary-alpha);
		border-color: var(--color-primary-border);
		color: var(--color-primary);
	}
	.tab-badge.alert {
		background: var(--color-error-bg);
		border-color: var(--color-error-border);
		color: var(--color-error);
	}
	.tab-badge.warn {
		background: var(--color-warning-bg);
		border-color: var(--color-warning-border);
		color: var(--color-warning);
	}
	.tab-live-dot {
		width: 7px;
		height: 7px;
		border-radius: 50%;
		background: var(--color-success);
	}
	.admin-content {
		display: flex;
		flex-direction: column;
		gap: 1.15rem;
	}
	@media (max-width: 768px) {
		.workspace-toolbar {
			flex-direction: column;
			align-items: stretch;
			gap: 0.85rem;
		}
		.toolbar-left,
		.toolbar-right {
			justify-content: space-between;
			width: 100%;
		}
	}
	@media (max-width: 640px) {
		.page-wide {
			padding: 1rem 0.85rem;
		}
		.admin-tabs {
			gap: 0.15rem 0.25rem;
		}
		.tab-btn {
			padding: 0.55rem 0.65rem;
			font-size: 0.82rem;
		}
	}
</style>
