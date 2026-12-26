<script lang="ts">
	import { onMount } from 'svelte';
	import {
		createMajorEvent,
		deleteMajorEvent,
		fetchAdminArchetypes,
		fetchAdminOverview,
		fetchBanner,
		fetchTournaments,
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
	import AuthGateCard from '$lib/components/ui/AuthGateCard.svelte';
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

<div class="page-wide admin-page">
	{#if !$authCheckedStore}
		<AuthGateCard loading={true} loadingText="Loading admin console…" align="left" />
	{:else if !$isAuthenticatedStore}
		<AuthGateCard
			align="left"
			message="Sign in with an administrator account to access the Lattice Admin Console."
			loginRedirect="/admin"
		/>
	{:else if !$userStore?.is_admin}
		<AuthGateCard align="left">
			<p>
				<Icon name="lock" /> Administrator privileges are required to view system stats, manage canonical
				archetypes, or publish site banners.
			</p>
			<a href="/" class="btn-sec">Return to Lattice</a>
		</AuthGateCard>
	{:else}
		<header class="admin-header">
			<h1 class="admin-title">
				<Icon name="shield-halved" />
				<span>Admin Console</span>
			</h1>
			<button
				type="button"
				class="btn-sec btn-sm toolbar-refresh-btn"
				disabled={loading}
				on:click={() => loadAllAdminData($formatStore)}
				title="Refresh All Admin Data"
				aria-label="Refresh All Admin Data"
			>
				<Icon name="rotate" spin={loading} />
				<span>Refresh</span>
			</button>
		</header>

		<div
			class="tab-bar"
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
				<AdminOverviewTab
					{overview}
					{loading}
					{syncing}
					{formatUtc}
					onSync={handleSync}
					onNavigateTab={(tab) => setActiveTab(tab)}
				/>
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
	.admin-page {
		padding: 1.35rem 1.25rem;
		display: flex;
		flex-direction: column;
		gap: 1.15rem;
	}
	.admin-header {
		margin-bottom: 1rem;
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 1rem;
	}
	.admin-title {
		margin: 0;
		display: inline-flex;
		align-items: center;
		gap: 0.55rem;
		color: var(--color-text-primary);
		font-size: 1.4rem;
		font-weight: 700;
		letter-spacing: -0.02em;
	}
	.admin-title :global(.cot-icon) {
		color: var(--color-primary);
		font-size: 1.2rem;
	}
	.toolbar-refresh-btn {
		height: var(--control-height, 34px);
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
		.admin-title {
			font-size: 1.2rem;
		}
	}
	@media (max-width: 640px) {
		.admin-page {
			padding: 1rem 0.85rem;
		}
	}
</style>
