<script lang="ts">
	import { onMount } from 'svelte';
	import { API_BASE_URL, createApiToken, fetchApiTokens, revokeApiToken } from '$lib/api';
	import { pushToast } from '$lib/stores/app';
	import type { ApiTokenItem } from '$lib/types/lattice';

	export let tokenCount = 0;

	let tokens: ApiTokenItem[] = [];
	let label = 'Claude Desktop';
	let loading = false;
	let creating = false;
	let newlyMintedToken: string | null = null;
	let copiedConfig = false;

	$: tokenCount = tokens.length;

	const MCP_TOOLS = [
		{
			name: 'get_metagame_snapshot',
			params: 'format, timeframe?',
			description:
				'Retrieve scraped MTGTop8 metagame shares, macro-archetype breakdowns, and staple card inclusion rates.'
		},
		{
			name: 'get_performance_matrix',
			params:
				'format, scope?, smoothed?, last_n_matches?, event_name?, tournament_id?, major_event_id?',
			description:
				'Compute matchup win rates, Field-Weighted Performance (P_field), Field Coverage %, and Pilot Execution Deltas.'
		},
		{
			name: 'list_tournaments',
			params: 'format?, status?',
			description:
				'List your active and completed tournaments with computed W-L-D records and shared Major Events.'
		},
		{
			name: 'log_match_result',
			params:
				'format, pilot_deck, opponent_deck, games_won, games_lost, draws?, on_play_g1?, observed_opponent_cards?, decklist_version?, event_type?, event_name?, tournament_id?, round_number?, notes?, client_id?',
			description:
				'Log a competitive MTG match result with canonical archetype/card resolution and idempotent dual-table indexing.'
		},
		{
			name: 'diagnose_matchup',
			params: 'format, pilot_deck, opponent_deck, min_sample?, tournament_id?, major_event_id?',
			description:
				'Retrieve chronological match history, play/draw splits, decklist inclusion deltas, and opponent tech vulnerability.'
		},
		{
			name: 'analyze_card_impact',
			params: 'format, pilot_deck?, opponent_deck?, card_name?, min_sample?',
			description:
				'Evaluate win-rate deltas across pilot decklist revisions (Package Delta guarded) and observed opponent tech cards.'
		}
	];

	$: claudeSnippet = JSON.stringify(
		{
			mcpServers: {
				lattice: {
					command: 'npx',
					args: [
						'mcp-remote',
						`${API_BASE_URL}/api/mcp`,
						'--header',
						`Authorization: Bearer ${newlyMintedToken || '<YOUR_LATTICE_TOKEN>'}`
					]
				}
			}
		},
		null,
		2
	);

	async function loadTokens(): Promise<void> {
		loading = true;
		try {
			const res = await fetchApiTokens();
			tokens = res.tokens || [];
		} catch (e) {
			pushToast(e instanceof Error ? e.message : 'Failed to load MCP tokens', 'error');
		} finally {
			loading = false;
		}
	}

	async function handleCreate(): Promise<void> {
		if (!label.trim()) return;
		creating = true;
		try {
			const res = await createApiToken(label.trim());
			newlyMintedToken = res.token;
			pushToast('MCP token created. Copy it now before leaving this page.', 'success');
			await loadTokens();
		} catch (e) {
			pushToast(e instanceof Error ? e.message : 'Token creation failed', 'error');
		} finally {
			creating = false;
		}
	}

	async function handleRevoke(tokenId: string): Promise<void> {
		try {
			await revokeApiToken(tokenId);
			pushToast('MCP token revoked', 'info');
			await loadTokens();
		} catch (e) {
			pushToast(e instanceof Error ? e.message : 'Revocation failed', 'error');
		}
	}

	async function copyText(text: string, labelText: string): Promise<void> {
		try {
			await navigator.clipboard.writeText(text);
			pushToast(`${labelText} copied to clipboard`, 'success');
		} catch {
			pushToast('Clipboard unavailable', 'error');
		}
	}

	async function handleCopyConfig(): Promise<void> {
		await copyText(claudeSnippet, 'MCP config JSON');
		copiedConfig = true;
		setTimeout(() => (copiedConfig = false), 2000);
	}

	onMount(loadTokens);
</script>

<section class="surface-card mcp-panel">
	<div class="section-title-row">
		<div class="section-title-icon">
			<i class="fa-solid fa-key" aria-hidden="true"></i>
		</div>
		<div class="head">
			<h2>MCP API Tokens</h2>
			<p class="sub">
				Connect Claude Desktop, Cursor, or OpenCode to your live Lattice ledger via Model Context
				Protocol (`{API_BASE_URL}/api/mcp`).
			</p>
		</div>
	</div>

	<div class="create-row">
		<input type="text" bind:value={label} placeholder="Token label (e.g. Claude Desktop)" />
		<button type="button" class="btn-pri" disabled={creating} on:click={handleCreate}>
			{creating ? 'Generating...' : 'Generate Token'}
		</button>
	</div>

	{#if newlyMintedToken}
		<div class="minted-box" role="alert">
			<div class="minted-top">
				<strong>New Token (shown once):</strong>
				<button
					type="button"
					class="btn-sm"
					on:click={() => copyText(newlyMintedToken || '', 'MCP token')}
				>
					<i class="fa-regular fa-copy" aria-hidden="true"></i>
					Copy Token
				</button>
			</div>
			<code class="mono">{newlyMintedToken}</code>
		</div>
	{/if}

	{#if loading}
		<p class="muted">Loading tokens...</p>
	{:else if tokens.length === 0}
		<p class="muted">No active MCP tokens issued yet.</p>
	{:else}
		<div class="table-scroll">
			<table class="tok-table">
				<thead>
					<tr>
						<th>Label</th>
						<th>Prefix</th>
						<th>Created</th>
						<th></th>
					</tr>
				</thead>
				<tbody>
					{#each tokens as tok (tok.token_id)}
						<tr>
							<td>{tok.label}</td>
							<td class="mono">{tok.token_prefix}…</td>
							<td class="mono">{new Date(tok.created_utc).toLocaleDateString()}</td>
							<td class="act-col">
								<button type="button" class="rev-btn" on:click={() => handleRevoke(tok.token_id)}>
									Revoke
								</button>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{/if}

	<div class="tools-section">
		<div class="tools-head">
			<h3>Exposed MCP Tools ({MCP_TOOLS.length})</h3>
			<span class="tools-sub">Authenticated tools exposed over JSON-RPC 2.0</span>
		</div>
		<div class="tools-list">
			{#each MCP_TOOLS as tool (tool.name)}
				<div class="tool-card">
					<div class="tool-top">
						<code class="tool-name mono">{tool.name}</code>
						<span class="tool-params mono">({tool.params})</span>
					</div>
					<p class="tool-desc">{tool.description}</p>
				</div>
			{/each}
		</div>
	</div>

	<div class="snippet-box">
		<div class="snippet-head">
			<div class="snippet-lbl mono">MCP Client Config (Claude / Cursor / OpenCode)</div>
			<button type="button" class="btn-sm" on:click={handleCopyConfig}>
				<i class={`fa-solid ${copiedConfig ? 'fa-check' : 'fa-copy'}`} aria-hidden="true"></i>
				{copiedConfig ? 'Copied' : 'Copy JSON'}
			</button>
		</div>
		<pre class="mono">{claudeSnippet}</pre>
	</div>
</section>

<style>
	.mcp-panel {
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

	.head {
		min-width: 0;
	}

	.head h2 {
		margin: 0;
		font-size: 1.08rem;
	}

	.table-scroll {
		overflow-x: auto;
	}

	.sub {
		margin: 0.2rem 0 0;
		font-size: 0.84rem;
		color: var(--color-text-secondary);
	}

	.create-row {
		display: flex;
		gap: 0.55rem;
	}

	.create-row input {
		flex: 1;
		height: 38px;
		padding: 0 0.7rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--color-border);
		background: var(--color-bg-secondary);
		color: var(--color-text-primary);
		font-size: 0.88rem;
	}

	.btn-pri {
		height: 38px;
		padding: 0 0.95rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--color-primary);
		background: var(--color-primary);
		color: var(--color-text-on-primary);
		font-size: 0.85rem;
		font-weight: 600;
		cursor: pointer;
	}

	.btn-pri:hover:not(:disabled) {
		background: var(--color-primary-dark);
	}

	.minted-box {
		padding: 0.75rem 0.9rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--color-etherium-border);
		background: var(--color-etherium-bg);
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
	}

	.minted-top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		font-size: 0.84rem;
	}

	.minted-box code {
		word-break: break-all;
		font-size: 0.78rem;
	}

	.btn-sm {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		border: 1px solid var(--color-border);
		background: var(--color-bg-elevated);
		color: var(--color-text-primary);
		border-radius: var(--radius-xs);
		padding: 0.25rem 0.58rem;
		font-size: 0.76rem;
		font-weight: 500;
		cursor: pointer;
	}

	.btn-sm:hover {
		background: var(--color-bg-hover);
		border-color: var(--color-border-hover);
	}

	.muted {
		margin: 0;
		font-size: 0.84rem;
		color: var(--color-text-muted);
	}

	.tok-table {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.84rem;
	}

	.tok-table th {
		text-align: left;
		font-size: 0.72rem;
		text-transform: uppercase;
		color: var(--color-text-muted);
		padding: 0.45rem 0.35rem;
		border-bottom: 1px solid var(--color-border);
	}

	.tok-table td {
		padding: 0.5rem 0.35rem;
		border-bottom: 1px solid var(--color-border-light);
	}

	.act-col {
		text-align: right;
	}

	.rev-btn {
		border: 1px solid var(--color-error-border);
		background: var(--color-error-bg);
		color: var(--color-error);
		border-radius: var(--radius-xs);
		padding: 0.22rem 0.55rem;
		font-size: 0.76rem;
		font-weight: 600;
		cursor: pointer;
	}

	.tools-section {
		display: flex;
		flex-direction: column;
		gap: 0.65rem;
		padding-top: 0.45rem;
		border-top: 1px solid var(--color-border-light);
	}

	.tools-head {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 0.5rem;
		flex-wrap: wrap;
	}

	.tools-head h3 {
		margin: 0;
		font-size: 0.94rem;
	}

	.tools-sub {
		font-size: 0.78rem;
		color: var(--color-text-muted);
	}

	.tools-list {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}

	.tool-card {
		padding: 0.65rem 0.8rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--color-border);
		background: var(--color-bg-secondary);
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}

	.tool-top {
		display: flex;
		align-items: baseline;
		flex-wrap: wrap;
		gap: 0.35rem;
	}

	.tool-name {
		font-size: 0.82rem;
		font-weight: 700;
		color: var(--color-primary);
	}

	.tool-params {
		font-size: 0.74rem;
		color: var(--color-text-muted);
		word-break: break-word;
	}

	.tool-desc {
		margin: 0;
		font-size: 0.82rem;
		color: var(--color-text-secondary);
		line-height: 1.45;
	}

	.snippet-box {
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
	}

	.snippet-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
	}

	.snippet-lbl {
		font-size: 0.74rem;
		color: var(--color-text-muted);
		text-transform: uppercase;
	}

	.snippet-box pre {
		margin: 0;
		padding: 0.75rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--color-border);
		background: var(--color-bg-secondary);
		font-size: 0.74rem;
		overflow-x: auto;
	}

	@media (max-width: 640px) {
		.mcp-panel {
			padding: 1rem;
		}
		.create-row {
			flex-direction: column;
		}
		.create-row input {
			width: 100%;
			font-size: 16px;
		}
		.btn-pri {
			width: 100%;
		}
	}
</style>
