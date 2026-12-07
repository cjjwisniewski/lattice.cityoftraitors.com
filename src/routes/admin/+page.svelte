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
	import AdminMajorEventsTab from '$lib/components/admin/AdminMajorEventsTab.svelte';
	import AdminOverviewTab from '$lib/components/admin/AdminOverviewTab.svelte';
	import AdminUsersTab from '$lib/components/admin/AdminUsersTab.svelte';
	import { formatLabel, formatStore, pushToast } from '$lib/stores/app';
	import { authCheckedStore, isAuthenticatedStore, userStore } from '$lib/stores/auth';
	import type {
		AdminOverviewResponse,
		BannerType,
		CanonicalArchetype,
		FormatId,
		MajorEventRecord,
		UnmappedArchetype
	} from '$lib/types/lattice';

	type AdminTab = 'overview' | 'users' | 'archetypes' | 'major_events' | 'banner';

	let activeTab: AdminTab = 'overview';
	let loading = false;
	let loadedOnce = false;
	let lastLoadedFormat: FormatId | null = null;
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
			const res = await triggerAdminMetaSync(formats);
			pushToast(`Meta sync queued/completed (${JSON.stringify(res).slice(0, 80)})`, 'success');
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

	onMount(() => {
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
	<header class="page-header">
		<div class="header-copy">
			<h1>Admin Console</h1>
			<p class="page-sub">
				System telemetry, pilot directory, MTGTop8 canonical taxonomy ({formatLabel($formatStore)}),
				and site announcements
			</p>
		</div>
		{#if canAccessAdmin}
			<button
				type="button"
				class="btn-sec"
				disabled={loading}
				on:click={() => loadAllAdminData($formatStore)}
			>
				<i class="fa-solid fa-rotate" class:fa-spin={loading} aria-hidden="true"></i>
				Refresh
			</button>
		{/if}
	</header>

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
				<i class="fa-solid fa-lock" aria-hidden="true"></i> Administrator privileges are required to view
				system telemetry, manage canonical archetypes, or publish site banners.
			</p>
			<a href="/" class="btn-sec">Return to Lattice</a>
		</div>
	{:else}
		<div class="admin-tabs" role="tablist" aria-label="Admin sections">
			<button
				type="button"
				role="tab"
				aria-selected={activeTab === 'overview'}
				class="tab-btn"
				class:active={activeTab === 'overview'}
				on:click={() => (activeTab = 'overview')}
			>
				<i class="fa-solid fa-chart-line" aria-hidden="true"></i>
				Overview
			</button>
			<button
				type="button"
				role="tab"
				aria-selected={activeTab === 'users'}
				class="tab-btn"
				class:active={activeTab === 'users'}
				on:click={() => (activeTab = 'users')}
			>
				<i class="fa-solid fa-users" aria-hidden="true"></i>
				Users
				{#if overview}
					<span class="tab-badge mono">{overview.stats.total_users}</span>
				{/if}
			</button>
			<button
				type="button"
				role="tab"
				aria-selected={activeTab === 'archetypes'}
				class="tab-btn"
				class:active={activeTab === 'archetypes'}
				on:click={() => (activeTab = 'archetypes')}
			>
				<i class="fa-solid fa-sitemap" aria-hidden="true"></i>
				Archetypes
				{#if unmapped.length > 0}
					<span class="tab-badge warn mono">{unmapped.length}</span>
				{/if}
			</button>
			<button
				type="button"
				role="tab"
				aria-selected={activeTab === 'major_events'}
				class="tab-btn"
				class:active={activeTab === 'major_events'}
				on:click={() => (activeTab = 'major_events')}
			>
				<i class="fa-solid fa-trophy" aria-hidden="true"></i>
				Major Events
				{#if majorEvents.length > 0}
					<span class="tab-badge mono">{majorEvents.length}</span>
				{/if}
			</button>
			<button
				type="button"
				role="tab"
				aria-selected={activeTab === 'banner'}
				class="tab-btn"
				class:active={activeTab === 'banner'}
				on:click={() => (activeTab = 'banner')}
			>
				<i class="fa-solid fa-bullhorn" aria-hidden="true"></i>
				Banner
				{#if bannerEnabled}
					<span class="tab-badge ok">ON</span>
				{/if}
			</button>
		</div>

		{#if activeTab === 'overview'}
			<AdminOverviewTab {overview} {loading} {syncing} {formatUtc} onSync={handleSync} />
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
	.page-header {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 1rem;
		flex-wrap: wrap;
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
		gap: 0.35rem;
		border-bottom: 1px solid var(--color-border);
		overflow-x: auto;
		scrollbar-width: none;
	}
	.admin-tabs::-webkit-scrollbar {
		display: none;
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
		padding: 0.1rem 0.45rem;
		border-radius: var(--radius-xs);
		background: var(--color-bg-secondary);
		border: 1px solid var(--color-border);
		font-size: 0.72rem;
	}
	.tab-badge.warn {
		background: var(--color-warning-bg);
		border-color: var(--color-warning);
		color: var(--color-warning);
	}
	.tab-badge.ok {
		background: var(--color-success-bg);
		border-color: var(--color-success-border);
		color: var(--color-success);
	}
	.btn-pri,
	.btn-sec {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		height: 36px;
		padding: 0 0.9rem;
		border-radius: var(--radius-sm);
		font-size: 0.85rem;
		font-weight: 600;
		cursor: pointer;
		text-decoration: none;
	}
	.btn-pri {
		border: 1px solid var(--color-primary);
		background: var(--color-primary);
		color: var(--color-text-on-primary);
	}
	.btn-sec {
		border: 1px solid var(--color-border);
		background: var(--color-bg-secondary);
		color: var(--color-text-primary);
	}
	.btn-sec:disabled {
		opacity: 0.6;
		cursor: not-allowed;
	}
	@media (max-width: 640px) {
		.page-wide {
			padding: 1rem 0.85rem;
		}
		.tab-btn {
			padding: 0.6rem 0.75rem;
			font-size: 0.84rem;
		}
	}
</style>
