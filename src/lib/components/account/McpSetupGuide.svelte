<script lang="ts">
	import Icon from '$lib/components/brand/Icon.svelte';
	import {
		buildMcpConfigSnippet,
		getMcpConfigHeader,
		MCP_TOOLS,
		type ClientTab
	} from '$lib/data/mcpConfig';

	export let mcpEndpointUrl: string;
	export let activeTokenPlaceholder: string;
	export let copiedConfig = false;
	export let onCopyConfig: (snippet: string) => void | Promise<void>;

	let activeClient: ClientTab = 'gemini';

	$: configHeaderLabel = getMcpConfigHeader(activeClient);
	$: activeConfigSnippet = buildMcpConfigSnippet(
		activeClient,
		mcpEndpointUrl,
		activeTokenPlaceholder
	);
</script>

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
		<button type="button" class="btn-sm" on:click={() => onCopyConfig(activeConfigSnippet)}>
			<Icon name={copiedConfig ? 'check' : 'copy'} />
			{copiedConfig ? 'Copied' : 'Copy JSON'}
		</button>
	</div>
	<pre class="mono">{activeConfigSnippet}</pre>
	<p class="auth-note">
		Auth header: <code class="mono">Authorization: Bearer &lt;token&gt;</code>. Clients that require
		OAuth 2.1 dynamic registration without a Bearer header option (such as consumer web connectors
		without a token field) require a client that accepts Bearer headers.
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

<style>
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
	.btn-sm {
		height: 30px;
		padding: 0 0.65rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--color-border);
		background: var(--color-bg-secondary);
		color: var(--color-text-primary);
		font-size: 0.78rem;
		font-weight: 600;
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		cursor: pointer;
	}
	@media (max-width: 640px) {
		.client-tab {
			min-height: 36px;
		}
	}
</style>
