<script lang="ts">
	import { onMount } from 'svelte';
	import { API_BASE_URL, createApiToken, fetchApiTokens, revokeApiToken } from '$lib/api';
	import { pushToast } from '$lib/stores/app';
	import type { ApiTokenItem } from '$lib/types/lattice';

	export let tokenCount = 0;

	type ClientTab = 'gemini' | 'claude' | 'cursor';

	const mcpEndpointUrl = `${API_BASE_URL}/mcp`;

	let tokens: ApiTokenItem[] = [];
	let label = 'Gemini CLI';
	let loading = false;
	let creating = false;
	let newlyMintedToken: string | null = null;
	let newlyMintedTokenId: string | null = null;
	let confirmRevokeId: string | null = null;
	let copiedUrl = false;
	let copiedConfig = false;
	let activeClient: ClientTab = 'gemini';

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

	$: activeTokenPlaceholder = newlyMintedToken || '<YOUR_LATTICE_TOKEN>';

	$: configHeaderLabel =
		activeClient === 'gemini'
			? 'Gemini CLI / Antigravity (~/.gemini/settings.json)'
			: activeClient === 'claude'
				? 'Claude Desktop (claude_desktop_config.json)'
				: 'Cursor / OpenCode (.cursor/mcp.json)';

	$: activeConfigSnippet = (() => {
		if (activeClient === 'gemini') {
			return JSON.stringify(
				{
					mcpServers: {
						lattice: {
							httpUrl: mcpEndpointUrl,
							headers: {
								Authorization: `Bearer ${activeTokenPlaceholder}`
							}
						}
					}
				},
				null,
				2
			);
		}
		if (activeClient === 'claude') {
			return JSON.stringify(
				{
					mcpServers: {
						lattice: {
							command: 'npx',
							args: [
								'mcp-remote',
								mcpEndpointUrl,
								'--header',
								`Authorization: Bearer ${activeTokenPlaceholder}`
							]
						}
					}
				},
				null,
				2
			);
		}
		return JSON.stringify(
			{
				mcpServers: {
					lattice: {
						url: mcpEndpointUrl,
						headers: {
							Authorization: `Bearer ${activeTokenPlaceholder}`
						}
					}
				}
			},
			null,
			2
		);
	})();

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
			newlyMintedTokenId = res.token_id;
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
			if (tokenId === newlyMintedTokenId) {
				newlyMintedToken = null;
				newlyMintedTokenId = null;
			}
			confirmRevokeId = null;
			pushToast('MCP token revoked', 'info');
			await loadTokens();
		} catch (e) {
			pushToast(e instanceof Error ? e.message : 'Revocation failed', 'error');
		}
	}

	async function copyText(text: string, labelText: string): Promise<boolean> {
		try {
			await navigator.clipboard.writeText(text);
			pushToast(`${labelText} copied to clipboard`, 'success');
			return true;
		} catch {
			pushToast('Clipboard unavailable', 'error');
			return false;
		}
	}

	async function handleCopyEndpoint(): Promise<void> {
		if (await copyText(mcpEndpointUrl, 'MCP endpoint URL')) {
			copiedUrl = true;
			setTimeout(() => (copiedUrl = false), 2000);
		}
	}

	async function handleCopyConfig(): Promise<void> {
		if (await copyText(activeConfigSnippet, 'MCP config JSON')) {
			copiedConfig = true;
			setTimeout(() => (copiedConfig = false), 2000);
		}
	}

	onMount(loadTokens);
</script>

<section class="surface-card mcp-panel">
	<div class="section-title-row">
		<div class="section-title-icon">
			<i class="fa-solid fa-key" aria-hidden="true"></i>
		</div>
		<div class="head">
			<h2>MCP API Integration</h2>
			<p class="sub">
				Connect Gemini CLI, Antigravity, Claude Desktop, Cursor, or OpenCode to your live Lattice
				ledger via Model Context Protocol.
			</p>
		</div>
	</div>

	<div class="endpoint-box">
		<div class="endpoint-meta">
			<span class="endpoint-lbl mono">MCP Server Endpoint</span>
			<span class="endpoint-tag mono">Streamable HTTP · Bearer Auth</span>
		</div>
		<div class="endpoint-row">
			<code class="endpoint-url mono">{mcpEndpointUrl}</code>
			<button type="button" class="btn-sm copy-url-btn" on:click={handleCopyEndpoint}>
				<i class={`fa-solid ${copiedUrl ? 'fa-check' : 'fa-copy'}`} aria-hidden="true"></i>
				{copiedUrl ? 'Copied' : 'Copy URL'}
			</button>
		</div>
	</div>

	<div class="create-row">
		<input
			type="text"
			bind:value={label}
			placeholder="Token label (e.g. Gemini CLI)"
			aria-label="MCP token label"
		/>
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
								{#if confirmRevokeId === tok.token_id}
									<span class="rev-confirm">
										<button
											type="button"
											class="rev-btn"
											on:click={() => handleRevoke(tok.token_id)}
										>
											Confirm?
										</button>
										<button type="button" class="btn-sm" on:click={() => (confirmRevokeId = null)}>
											Cancel
										</button>
									</span>
								{:else}
									<button
										type="button"
										class="rev-btn"
										on:click={() => (confirmRevokeId = tok.token_id)}
									>
										Revoke
									</button>
								{/if}
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{/if}

	<div class="snippet-box">
		<div class="client-tabs" role="tablist" aria-label="MCP client presets">
			<button
				type="button"
				role="tab"
				aria-selected={activeClient === 'gemini'}
				class="client-tab"
				class:active={activeClient === 'gemini'}
				on:click={() => (activeClient = 'gemini')}
			>
				Gemini CLI / Antigravity
			</button>
			<button
				type="button"
				role="tab"
				aria-selected={activeClient === 'claude'}
				class="client-tab"
				class:active={activeClient === 'claude'}
				on:click={() => (activeClient = 'claude')}
			>
				Claude Desktop
			</button>
			<button
				type="button"
				role="tab"
				aria-selected={activeClient === 'cursor'}
				class="client-tab"
				class:active={activeClient === 'cursor'}
				on:click={() => (activeClient = 'cursor')}
			>
				Cursor / OpenCode
			</button>
		</div>

		<div class="snippet-head">
			<div class="snippet-lbl mono">{configHeaderLabel}</div>
			<button type="button" class="btn-sm" on:click={handleCopyConfig}>
				<i class={`fa-solid ${copiedConfig ? 'fa-check' : 'fa-copy'}`} aria-hidden="true"></i>
				{copiedConfig ? 'Copied' : 'Copy JSON'}
			</button>
		</div>
		<pre class="mono">{activeConfigSnippet}</pre>
		<p class="auth-note">
			Auth header: <code class="mono">Authorization: Bearer &lt;token&gt;</code>. Clients that
			require OAuth 2.1 dynamic registration without a Bearer header option (such as consumer web
			connectors without a token field) require a client that accepts Bearer headers.
		</p>
	</div>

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
</section>

<style>
	.mcp-panel {
		padding: 1.35rem;
		display: flex;
		flex-direction: column;
		gap: 1rem;
		min-width: 0;
		max-width: 100%;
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

	.endpoint-box {
		display: flex;
		flex-direction: column;
		gap: 0.45rem;
		padding: 0.75rem 0.9rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--color-border);
		background: var(--color-bg-secondary);
	}

	.endpoint-meta {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		flex-wrap: wrap;
	}

	.endpoint-lbl {
		font-size: 0.72rem;
		font-weight: 600;
		text-transform: uppercase;
		color: var(--color-text-muted);
	}

	.endpoint-tag {
		font-size: 0.72rem;
		color: var(--color-primary);
		background: var(--color-primary-alpha);
		border: 1px solid var(--color-primary-alpha);
		padding: 0.1rem 0.42rem;
		border-radius: var(--radius-xs);
	}

	.endpoint-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.65rem;
	}

	.endpoint-url {
		font-size: 0.82rem;
		color: var(--color-text-primary);
		word-break: break-all;
		min-width: 0;
	}

	.copy-url-btn {
		flex-shrink: 0;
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
		justify-content: center;
		gap: 0.35rem;
		border: 1px solid var(--color-border);
		background: var(--color-bg-elevated);
		color: var(--color-text-primary);
		border-radius: var(--radius-xs);
		padding: 0.25rem 0.58rem;
		font-size: 0.76rem;
		font-weight: 500;
		cursor: pointer;
		white-space: nowrap;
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

	.rev-confirm {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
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

	.client-tabs {
		display: flex;
		flex-wrap: wrap;
		gap: 0.35rem;
		margin-bottom: 0.25rem;
	}

	.client-tab {
		height: 30px;
		padding: 0 0.7rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--color-border);
		background: var(--color-bg-secondary);
		color: var(--color-text-secondary);
		font-size: 0.78rem;
		font-weight: 500;
		cursor: pointer;
	}

	.client-tab:hover {
		color: var(--color-text-primary);
		background: var(--color-bg-hover);
	}

	.client-tab.active {
		border-color: var(--color-primary);
		background: var(--color-primary-alpha);
		color: var(--color-primary);
		font-weight: 600;
	}

	.auth-note {
		margin: 0.2rem 0 0;
		font-size: 0.78rem;
		color: var(--color-text-muted);
		line-height: 1.45;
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
		gap: 0.4rem;
		padding-top: 0.45rem;
		border-top: 1px solid var(--color-border-light);
		min-width: 0;
		max-width: 100%;
	}

	.snippet-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		flex-wrap: wrap;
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
		.endpoint-row {
			flex-direction: column;
			align-items: stretch;
		}
		.copy-url-btn {
			min-height: 36px;
			width: 100%;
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
		.client-tab,
		.rev-btn {
			min-height: 36px;
		}
	}
</style>
