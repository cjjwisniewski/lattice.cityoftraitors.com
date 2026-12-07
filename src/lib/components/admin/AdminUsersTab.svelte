<script lang="ts">
	import Icon from '$lib/components/brand/Icon.svelte';
	import { formatLabel } from '$lib/stores/app';
	import type { AdminOverviewResponse } from '$lib/types/lattice';
	import { sanitizeAvatarUrl } from '$lib/utils/metrics';

	export let users: AdminOverviewResponse['users'];
	export let formatUtc: (iso: string | null | undefined) => string;

	let userSearch = '';
	let userSort: 'last_login' | 'matches' | 'decklists' | 'name' = 'last_login';

	$: filteredUsers = users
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
</script>

<div class="tab-panel">
	<section class="surface-card panel-box">
		<div class="panel-header">
			<div>
				<h2>Pilot Directory</h2>
				<p class="muted">
					All authenticated City of Traitors users on Lattice and their match volume.
				</p>
			</div>
			<div class="filter-bar">
				<div class="search-wrap">
					<Icon name="magnifying-glass" />
					<input
						type="search"
						bind:value={userSearch}
						placeholder="Search name or Discord ID…"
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

<style>
	.tab-panel {
		display: flex;
		flex-direction: column;
		gap: 1.1rem;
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
	.filter-bar select {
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
	@media (max-width: 640px) {
		.search-wrap {
			flex: 1 1 100%;
		}
		.search-wrap input {
			width: 100%;
			font-size: 16px;
		}
		.filter-bar select {
			font-size: 16px;
		}
	}
</style>
