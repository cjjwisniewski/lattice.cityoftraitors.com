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
	import { formatLabel, formatStore, pushToast } from '$lib/stores/app';
	import { authCheckedStore, isAuthenticatedStore, userStore } from '$lib/stores/auth';
	import type {
		AdminOverviewResponse,
		BannerData,
		BannerType,
		CanonicalArchetype,
		FormatId,
		MajorEventRecord,
		UnmappedArchetype
	} from '$lib/types/lattice';
	import { sanitizeAvatarUrl } from '$lib/utils/metrics';

	type AdminTab = 'overview' | 'users' | 'archetypes' | 'major_events' | 'banner';

	let activeTab: AdminTab = 'overview';
	let loading = false;
	let loadedOnce = false;
	let lastLoadedFormat: FormatId | null = null;
	let archSeq = 0;
	let meSeq = 0;
	let overviewSeq = 0;

	// Overview & users
	let overview: AdminOverviewResponse | null = null;
	let userSearch = '';
	let userSort: 'last_login' | 'matches' | 'decklists' | 'name' = 'last_login';

	// Archetypes
	let canonical: CanonicalArchetype[] = [];
	let unmapped: UnmappedArchetype[] = [];
	let targetSelection: Record<string, string> = {};
	let syncing = false;

	// Banner
	let bannerMessage = '';
	let bannerType: BannerType = 'info';
	let bannerEnabled = false;
	let savingBanner = false;
	let bannerLoaded = false;

	// Major Events
	let majorEvents: MajorEventRecord[] = [];
	let meName = '';
	let meDate = new Date().toISOString().slice(0, 10);
	let meLocation = '';
	let meNotes = '';
	let savingMajorEvent = false;
	let deletingMajorId: string | null = null;

	$: if (canAccessAdmin && (!loadedOnce || lastLoadedFormat !== $formatStore)) {
		const isFirst = !loadedOnce;
		loadedOnce = true;
		lastLoadedFormat = $formatStore;
		if (isFirst) {
			loadAllAdminData($formatStore);
		} else {
			Promise.all([loadArchetypesData($formatStore), loadMajorEventsData($formatStore)]).catch(
				() => {}
			);
		}
	}

	$: canAccessAdmin = $isAuthenticatedStore && Boolean($userStore?.is_admin);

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
	}

	async function loadBannerConfig(): Promise<void> {
		if (bannerLoaded) return;
		try {
			const data = await fetchBanner();
			bannerMessage = data.message ?? '';
			bannerType = data.type ?? 'info';
			bannerEnabled = Boolean(data.enabled);
		} catch {
			// Ignore initial banner load error
		} finally {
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
				loadMajorEventsData(fmt),
				loadBannerConfig()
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

	$: filteredUsers = (overview?.users ?? [])
		.filter((u) => {
			const q = userSearch.trim().toLowerCase();
			if (!q) return true;
			return (
				u.display_name.toLowerCase().includes(q) ||
				u.user_id.toLowerCase().includes(q) ||
				u.role.toLowerCase().includes(q)
			);
		})
		.slice()
		.sort((a, b) => {
			if (userSort === 'matches') return b.match_count - a.match_count;
			if (userSort === 'decklists') return b.decklist_count - a.decklist_count;
			if (userSort === 'name') return a.display_name.localeCompare(b.display_name);
			return String(b.last_login_utc || b.created_utc || '').localeCompare(
				String(a.last_login_utc || a.created_utc || '')
			);
		});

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
			<div class="tab-panel">
				{#if overview}
					<div class="stats-grid">
						<div class="surface-card stat-card">
							<span class="stat-label">Registered Pilots</span>
							<span class="stat-value mono">{overview.stats.total_users}</span>
							<span class="stat-sub">Discord OAuth profiles</span>
						</div>
						<div class="surface-card stat-card">
							<span class="stat-label">Logged Matches</span>
							<span class="stat-value mono">{overview.stats.total_matches}</span>
							<span class="stat-sub">
								Premodern: {overview.stats.matches_by_format.premodern ?? 0} · Legacy: {overview
									.stats.matches_by_format.legacy ?? 0}
							</span>
						</div>
						<div class="surface-card stat-card">
							<span class="stat-label">Pilot Decklists</span>
							<span class="stat-value mono">{overview.stats.total_decklists}</span>
							<span class="stat-sub">Versioned 75-card builds</span>
						</div>
						<div class="surface-card stat-card">
							<span class="stat-label">Active MCP Tokens</span>
							<span class="stat-value mono">{overview.stats.active_tokens}</span>
							<span class="stat-sub">Non-revoked API credentials</span>
						</div>
						<div class="surface-card stat-card">
							<span class="stat-label">Scraped MTGTop8 Decks</span>
							<span class="stat-value mono">{overview.stats.scraped_decklists}</span>
							<span class="stat-sub">Inclusion rate training corpus</span>
						</div>
						<div class="surface-card stat-card">
							<span class="stat-label">Queue / Unmapped</span>
							<span class="stat-value mono">
								{overview.stats.queue_depth} / {overview.stats.unmapped_pending}
							</span>
							<span class="stat-sub">
								Poison queue: {overview.stats.poison_depth} · Last sync: {formatUtc(
									overview.stats.last_meta_sync_utc
								)}
							</span>
						</div>
					</div>
				{:else}
					<div class="surface-card panel-box">
						<p class="muted">{loading ? 'Loading system telemetry...' : 'No telemetry yet.'}</p>
					</div>
				{/if}

				<section class="surface-card panel-box">
					<div class="panel-header">
						<div>
							<h2>MTGTop8 Metagame Sync</h2>
							<p class="muted">
								Trigger an immediate scrape of MTGTop8 events and archetype field shares.
							</p>
						</div>
						<div class="sync-actions">
							<button
								type="button"
								class="btn-sec"
								disabled={syncing}
								on:click={() => handleSync(['premodern'])}
							>
								<i class="fa-solid fa-rotate" aria-hidden="true"></i>
								Sync Premodern
							</button>
							<button
								type="button"
								class="btn-sec"
								disabled={syncing}
								on:click={() => handleSync(['legacy'])}
							>
								<i class="fa-solid fa-rotate" aria-hidden="true"></i>
								Sync Legacy
							</button>
							<button
								type="button"
								class="btn-pri"
								disabled={syncing}
								on:click={() => handleSync(['premodern', 'legacy'])}
							>
								<i class="fa-solid fa-arrows-rotate" aria-hidden="true"></i>
								Sync Both Formats
							</button>
						</div>
					</div>
				</section>
			</div>
		{:else if activeTab === 'users'}
			<div class="tab-panel">
				<section class="surface-card panel-box">
					<div class="panel-header">
						<div>
							<h2>Pilot Directory</h2>
							<p class="muted">
								All authenticated City of Traitors users on Lattice and their telemetry volume.
							</p>
						</div>
						<div class="filter-bar">
							<div class="search-wrap">
								<i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
								<input
									type="search"
									bind:value={userSearch}
									placeholder="Search name or Discord ID..."
									aria-label="Filter users"
								/>
							</div>
							<select bind:value={userSort} aria-label="Sort users">
								<option value="last_login">Sort: Last Login</option>
								<option value="matches">Sort: Matches</option>
								<option value="decklists">Sort: Decklists</option>
								<option value="name">Sort: Display Name</option>
							</select>
						</div>
					</div>

					{#if filteredUsers.length === 0}
						<p class="muted">No matching users found.</p>
					{:else}
						<div class="table-wrap">
							<table>
								<thead>
									<tr>
										<th>Pilot</th>
										<th>Role</th>
										<th>Default Format</th>
										<th>Matches</th>
										<th>Decklists</th>
										<th>MCP Tokens</th>
										<th>Last Login</th>
									</tr>
								</thead>
								<tbody>
									{#each filteredUsers as u (u.user_id)}
										{@const safeUserAvatar = sanitizeAvatarUrl(u.avatar_url)}
										<tr>
											<td>
												<div class="user-cell">
													{#if safeUserAvatar}
														<img src={safeUserAvatar} alt={u.display_name} class="row-avatar" />
													{:else}
														<span class="row-avatar-fallback">
															{u.display_name.charAt(0).toUpperCase()}
														</span>
													{/if}
													<div>
														<div class="row-name">{u.display_name}</div>
														<div class="row-id mono">{u.user_id}</div>
													</div>
												</div>
											</td>
											<td>
												<span class="role-badge" class:admin={u.is_admin}>
													{u.is_admin ? 'Admin' : 'Pilot'}
												</span>
											</td>
											<td>{formatLabel(u.default_format)}</td>
											<td class="mono">{u.match_count}</td>
											<td class="mono">{u.decklist_count}</td>
											<td class="mono">{u.active_token_count}</td>
											<td class="mono muted-cell">{formatUtc(u.last_login_utc)}</td>
										</tr>
									{/each}
								</tbody>
							</table>
						</div>
					{/if}
				</section>
			</div>
		{:else if activeTab === 'archetypes'}
			<div class="tab-panel">
				<section class="surface-card panel-box">
					<div class="panel-header">
						<div>
							<h2>Unmapped MTGTop8 Archetypes ({formatLabel($formatStore)})</h2>
							<p class="muted">
								Map newly seen MTGTop8 archetype labels to existing canonical Lattice slugs.
							</p>
						</div>
						<button type="button" class="btn-sec" on:click={refreshArchetypes}>
							Refresh {formatLabel($formatStore)}
						</button>
					</div>

					{#if unmapped.length === 0}
						<p class="muted">
							No unmapped archetypes awaiting review for {formatLabel($formatStore)}.
						</p>
					{:else}
						<div class="table-wrap">
							<table>
								<thead>
									<tr>
										<th>Raw MTGTop8 Name</th>
										<th>Meta Share</th>
										<th>Macro</th>
										<th>Map to Canonical</th>
										<th></th>
									</tr>
								</thead>
								<tbody>
									{#each unmapped as u (u.row_key)}
										<tr>
											<td><strong>{u.raw_name}</strong></td>
											<td class="mono">{u.meta_share_pct}%</td>
											<td>{u.macro_archetype}</td>
											<td>
												<select
													bind:value={targetSelection[u.row_key]}
													aria-label={`Canonical archetype for ${u.raw_name}`}
												>
													{#each canonical as a (a.slug)}
														<option value={a.slug}>{a.canonical_name}</option>
													{/each}
												</select>
											</td>
											<td>
												<button type="button" class="btn-pri sm" on:click={() => handleMap(u)}>
													Map →
												</button>
											</td>
										</tr>
									{/each}
								</tbody>
							</table>
						</div>
					{/if}
				</section>

				<section class="surface-card panel-box">
					<h2>Canonical Archetypes ({canonical.length})</h2>
					<div class="canon-grid">
						{#each canonical as c (c.slug)}
							<div class="canon-pill">
								<span class="c-name">{c.canonical_name}</span>
								<span class="c-meta mono">{c.macro_archetype} · {c.aliases.length} aliases</span>
							</div>
						{/each}
					</div>
				</section>
			</div>
		{:else if activeTab === 'major_events'}
			<div class="tab-panel">
				<section class="surface-card panel-box">
					<div class="panel-header">
						<div>
							<h2>Canonical Major Events ({formatLabel($formatStore)})</h2>
							<p class="muted">
								Define shared tournament tags so crew members can link personal runs into one
								Combined Room Lattice.
							</p>
						</div>
					</div>

					<form class="me-form" on:submit|preventDefault={handleCreateMajorEvent}>
						<div class="me-row">
							<label class="field-group me-grow">
								<span class="ctrl-label">Event Name</span>
								<input
									type="text"
									class="me-inp"
									bind:value={meName}
									placeholder="e.g. LobsterCon 2027"
									required
								/>
							</label>
							<label class="field-group">
								<span class="ctrl-label">Date</span>
								<input type="date" class="me-inp mono" bind:value={meDate} />
							</label>
							<label class="field-group">
								<span class="ctrl-label">Location</span>
								<input
									type="text"
									class="me-inp"
									bind:value={meLocation}
									placeholder="e.g. Boston, MA"
								/>
							</label>
						</div>
						<label class="field-group">
							<span class="ctrl-label">Notes (optional)</span>
							<input
								type="text"
								class="me-inp"
								bind:value={meNotes}
								placeholder="Format notes, venue, or round cap"
							/>
						</label>
						<div>
							<button type="submit" class="btn-pri" disabled={savingMajorEvent || !meName.trim()}>
								<i class="fa-solid fa-plus" aria-hidden="true"></i>
								{savingMajorEvent ? 'Saving…' : `Create ${formatLabel($formatStore)} Major Event`}
							</button>
						</div>
					</form>
				</section>

				<section class="surface-card panel-box">
					<h2>Active {formatLabel($formatStore)} Major Events ({majorEvents.length})</h2>
					{#if majorEvents.length === 0}
						<p class="muted">No Major Events defined for {formatLabel($formatStore)} yet.</p>
					{:else}
						<div class="table-wrap">
							<table>
								<thead>
									<tr>
										<th>Name</th>
										<th>Tag ID</th>
										<th>Date</th>
										<th>Location</th>
										<th>Notes</th>
										<th>Action</th>
									</tr>
								</thead>
								<tbody>
									{#each majorEvents as me (me.major_event_id)}
										<tr>
											<td class="row-name">{me.name}</td>
											<td class="mono muted-cell">{me.major_event_id}</td>
											<td class="mono muted-cell">{me.event_date || '—'}</td>
											<td class="muted-cell">{me.location || '—'}</td>
											<td class="muted-cell">{me.notes || '—'}</td>
											<td>
												<button
													type="button"
													class="btn-sec sm"
													disabled={deletingMajorId === me.major_event_id}
													on:click={() => handleDeleteMajorEvent(me)}
													title="Delete tag (keeps pilot events and matches intact)"
												>
													{deletingMajorId === me.major_event_id ? 'Removing…' : 'Delete'}
												</button>
											</td>
										</tr>
									{/each}
								</tbody>
							</table>
						</div>
					{/if}
				</section>
			</div>
		{:else if activeTab === 'banner'}
			<div class="tab-panel">
				<section class="surface-card panel-box banner-editor">
					<div class="panel-header">
						<div>
							<h2>Site Announcement Banner</h2>
							<p class="muted">
								Display a dismissible site-wide notice above Lattice content for scheduled
								maintenance, metagame updates, or release notes.
							</p>
						</div>
					</div>

					<div class="oauth-note" role="note">
						<i class="fa-solid fa-circle-info" aria-hidden="true"></i>
						<span>
							Lattice shares the OAuth-only <strong>City of Traitors</strong> Discord application (without
							a Discord bot token), so announcements appear as web banners rather than Discord DM broadcasts.
						</span>
					</div>

					<div class="field-group">
						<label for="banner-message">Announcement Message (max 500 characters)</label>
						<textarea
							id="banner-message"
							rows="3"
							maxlength="500"
							bind:value={bannerMessage}
							placeholder="e.g., Premodern & Legacy metagame snapshots refreshed from latest MTGTop8 events."
						></textarea>
						<div class="char-count mono">{bannerMessage.length} / 500</div>
					</div>

					<div class="editor-controls">
						<div class="type-picker" role="group" aria-label="Banner severity">
							<span class="ctrl-label">Banner Style</span>
							<div class="type-pills">
								<button
									type="button"
									class="type-pill info"
									class:active={bannerType === 'info'}
									aria-pressed={bannerType === 'info'}
									on:click={() => (bannerType = 'info')}
								>
									<i class="fa-solid fa-circle-info" aria-hidden="true"></i> Info
								</button>
								<button
									type="button"
									class="type-pill warning"
									class:active={bannerType === 'warning'}
									aria-pressed={bannerType === 'warning'}
									on:click={() => (bannerType = 'warning')}
								>
									<i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i> Warning
								</button>
								<button
									type="button"
									class="type-pill error"
									class:active={bannerType === 'error'}
									aria-pressed={bannerType === 'error'}
									on:click={() => (bannerType = 'error')}
								>
									<i class="fa-solid fa-circle-exclamation" aria-hidden="true"></i> Alert
								</button>
							</div>
						</div>

						<label class="enable-toggle">
							<input type="checkbox" bind:checked={bannerEnabled} />
							<span>Banner Enabled ({bannerEnabled ? 'Visible on site' : 'Hidden'})</span>
						</label>
					</div>

					{#if bannerMessage.trim()}
						<div class="preview-block">
							<span class="ctrl-label">Live Preview</span>
							<div class="preview-banner preview-{bannerType}">
								<i
									class={`fa-solid ${
										bannerType === 'error'
											? 'fa-circle-exclamation'
											: bannerType === 'warning'
												? 'fa-triangle-exclamation'
												: 'fa-circle-info'
									}`}
									aria-hidden="true"
								></i>
								<span>{bannerMessage}</span>
							</div>
						</div>
					{/if}

					<div class="editor-actions">
						<button
							type="button"
							class="btn-pri"
							disabled={savingBanner}
							on:click={handleSaveBanner}
						>
							<i class="fa-solid fa-floppy-disk" aria-hidden="true"></i>
							{savingBanner ? 'Saving...' : 'Save Banner'}
						</button>
						<button
							type="button"
							class="btn-sec"
							disabled={savingBanner}
							on:click={handleClearBanner}
						>
							Disable &amp; Clear
						</button>
					</div>
				</section>
			</div>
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

	.tab-panel {
		display: flex;
		flex-direction: column;
		gap: 1.1rem;
	}

	.stats-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
		gap: 0.85rem;
	}

	.stat-card {
		padding: 1rem 1.1rem;
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}

	.stat-label {
		font-size: 0.76rem;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		color: var(--color-text-muted);
	}

	.stat-value {
		font-size: 1.5rem;
		font-weight: 700;
		color: var(--color-text-primary);
	}

	.stat-sub {
		font-size: 0.76rem;
		color: var(--color-text-secondary);
	}

	.panel-box {
		padding: 1.15rem;
		display: flex;
		flex-direction: column;
		gap: 0.9rem;
	}

	.panel-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.9rem;
		flex-wrap: wrap;
	}

	.panel-box h2 {
		margin: 0;
		font-size: 1.05rem;
	}

	.muted {
		margin: 0.15rem 0 0;
		font-size: 0.84rem;
		color: var(--color-text-secondary);
	}

	.sync-actions {
		display: flex;
		gap: 0.5rem;
		flex-wrap: wrap;
	}

	.filter-bar {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		flex-wrap: wrap;
	}

	.search-wrap {
		display: flex;
		align-items: center;
		gap: 0.45rem;
		padding: 0 0.7rem;
		height: 36px;
		border-radius: var(--radius-sm);
		border: 1px solid var(--color-border);
		background: var(--color-bg-secondary);
		color: var(--color-text-muted);
	}

	.search-wrap:focus-within {
		border-color: var(--color-primary);
		box-shadow: 0 0 0 2px var(--color-primary-alpha);
	}

	.search-wrap input {
		border: none;
		background: transparent;
		color: var(--color-text-primary);
		font-size: 0.85rem;
		outline: none;
		width: 210px;
	}

	.filter-bar select,
	td select {
		height: 36px;
		padding: 0 0.6rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--color-border);
		background: var(--color-bg-secondary);
		color: var(--color-text-primary);
		font-size: 0.84rem;
	}

	.table-wrap {
		overflow-x: auto;
	}

	table {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.85rem;
	}

	th {
		text-align: left;
		padding: 0.55rem 0.6rem;
		color: var(--color-text-muted);
		font-size: 0.74rem;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		border-bottom: 1px solid var(--color-border);
	}

	td {
		padding: 0.6rem;
		border-bottom: 1px solid var(--color-border-light);
		vertical-align: middle;
	}

	.user-cell {
		display: flex;
		align-items: center;
		gap: 0.6rem;
	}

	.row-avatar,
	.row-avatar-fallback {
		width: 30px;
		height: 30px;
		border-radius: var(--radius-xs);
		flex-shrink: 0;
	}

	.row-avatar {
		object-fit: cover;
		border: 1px solid var(--color-border);
	}

	.row-avatar-fallback {
		background: var(--color-primary);
		color: var(--color-text-on-primary);
		display: flex;
		align-items: center;
		justify-content: center;
		font-weight: 700;
		font-size: 0.8rem;
	}

	.row-name {
		font-weight: 600;
		color: var(--color-text-primary);
	}

	.row-id {
		font-size: 0.72rem;
		color: var(--color-text-muted);
	}

	.role-badge {
		display: inline-block;
		padding: 0.14rem 0.5rem;
		border-radius: var(--radius-xs);
		background: var(--color-bg-secondary);
		border: 1px solid var(--color-border);
		font-size: 0.74rem;
		font-weight: 600;
	}

	.role-badge.admin {
		background: var(--color-etherium-bg);
		border-color: var(--color-etherium-border);
		color: var(--color-etherium);
	}

	.muted-cell {
		color: var(--color-text-secondary);
		font-size: 0.78rem;
	}

	.canon-grid {
		display: flex;
		flex-wrap: wrap;
		gap: 0.45rem;
	}

	.canon-pill {
		padding: 0.35rem 0.65rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--color-border);
		background: var(--color-bg-secondary);
		display: flex;
		align-items: center;
		gap: 0.5rem;
		font-size: 0.8rem;
	}

	.c-name {
		font-weight: 600;
	}

	.c-meta {
		font-size: 0.72rem;
		color: var(--color-text-muted);
	}

	.oauth-note {
		display: flex;
		align-items: flex-start;
		gap: 0.65rem;
		padding: 0.75rem 0.9rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--color-etherium-border);
		background: var(--color-etherium-bg);
		font-size: 0.84rem;
		color: var(--color-text-primary);
	}

	.oauth-note i {
		color: var(--color-etherium);
		margin-top: 0.15rem;
	}

	.field-group {
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
	}

	.field-group label,
	.ctrl-label {
		font-size: 0.82rem;
		font-weight: 600;
		color: var(--color-text-secondary);
	}

	.field-group textarea {
		width: 100%;
		padding: 0.65rem 0.75rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--color-border);
		background: var(--color-bg-secondary);
		color: var(--color-text-primary);
		font: inherit;
		resize: vertical;
	}

	.char-count {
		font-size: 0.72rem;
		color: var(--color-text-muted);
		text-align: right;
	}

	.editor-controls {
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		gap: 1rem;
		flex-wrap: wrap;
	}

	.type-picker {
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
	}

	.type-pills {
		display: flex;
		gap: 0.4rem;
	}

	.type-pill {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		padding: 0.4rem 0.75rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--color-border);
		background: var(--color-bg-secondary);
		color: var(--color-text-secondary);
		font-size: 0.82rem;
		font-weight: 600;
		cursor: pointer;
	}

	.type-pill.info.active {
		background: var(--color-primary-alpha);
		border-color: var(--color-primary);
		color: var(--color-primary);
	}

	.type-pill.warning.active {
		background: var(--color-warning-bg);
		border-color: var(--color-warning);
		color: var(--color-warning);
	}

	.type-pill.error.active {
		background: var(--color-error-bg);
		border-color: var(--color-error);
		color: var(--color-error);
	}

	.enable-toggle {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		font-size: 0.86rem;
		font-weight: 600;
		cursor: pointer;
	}

	.preview-block {
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
	}

	.preview-banner {
		padding: 0.7rem 0.9rem;
		border-radius: var(--radius-sm);
		border: 1px solid;
		display: flex;
		align-items: center;
		gap: 0.65rem;
		font-size: 0.86rem;
		font-weight: 500;
	}

	.preview-info {
		background: var(--color-primary);
		border-color: var(--color-primary);
		color: var(--color-text-on-primary);
	}

	.preview-warning {
		background: var(--color-warning);
		border-color: var(--color-warning);
		color: var(--color-text-on-warning);
	}

	.preview-error {
		background: var(--color-error);
		border-color: var(--color-error);
		color: var(--color-text-on-error);
	}

	.editor-actions {
		display: flex;
		gap: 0.6rem;
		flex-wrap: wrap;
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

	.btn-pri.sm {
		height: 30px;
		padding: 0 0.65rem;
		font-size: 0.78rem;
	}

	.btn-pri {
		border: 1px solid var(--color-primary);
		background: var(--color-primary);
		color: var(--color-text-on-primary);
	}

	.btn-pri:hover:not(:disabled) {
		background: var(--color-primary-dark);
	}

	.btn-sec {
		border: 1px solid var(--color-border);
		background: var(--color-bg-secondary);
		color: var(--color-text-primary);
	}

	.btn-sec:hover:not(:disabled) {
		background: var(--color-bg-hover);
		border-color: var(--color-border-hover);
	}

	.btn-pri:disabled,
	.btn-sec:disabled {
		opacity: 0.6;
		cursor: not-allowed;
	}

	.me-form {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}

	.me-row {
		display: grid;
		grid-template-columns: minmax(220px, 1.4fr) 160px minmax(160px, 1fr);
		gap: 0.65rem;
	}

	.me-inp {
		height: 36px;
		padding: 0 0.7rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--color-border);
		background: var(--color-bg-secondary);
		color: var(--color-text-primary);
		font-size: 0.85rem;
	}

	@media (max-width: 768px) {
		.me-row {
			grid-template-columns: 1fr;
		}
	}

	@media (max-width: 640px) {
		.page-wide {
			padding: 1rem 0.85rem;
		}
		.tab-btn {
			padding: 0.6rem 0.75rem;
			font-size: 0.84rem;
		}
		.search-wrap {
			flex: 1 1 100%;
		}
		.search-wrap input {
			width: 100%;
			font-size: 16px;
		}
		.me-inp,
		.filter-bar select,
		td select {
			font-size: 16px;
		}
	}
</style>
