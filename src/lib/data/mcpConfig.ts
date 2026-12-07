export type ClientTab = 'gemini' | 'claude' | 'cursor';

export interface McpToolDoc {
	name: string;
	params: string;
	description: string;
}

export const MCP_TOOLS: McpToolDoc[] = [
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

export function getMcpConfigHeader(client: ClientTab): string {
	if (client === 'gemini') return 'Gemini CLI / Antigravity (~/.gemini/settings.json)';
	if (client === 'claude') return 'Claude Desktop (claude_desktop_config.json)';
	return 'Cursor / OpenCode (.cursor/mcp.json)';
}

export function buildMcpConfigSnippet(
	client: ClientTab,
	endpointUrl: string,
	tokenPlaceholder: string
): string {
	if (client === 'gemini') {
		return JSON.stringify(
			{
				mcpServers: {
					lattice: {
						httpUrl: endpointUrl,
						headers: { Authorization: `Bearer ${tokenPlaceholder}` }
					}
				}
			},
			null,
			2
		);
	}
	if (client === 'claude') {
		return JSON.stringify(
			{
				mcpServers: {
					lattice: {
						command: 'npx',
						args: [
							'mcp-remote',
							endpointUrl,
							'--header',
							`Authorization: Bearer ${tokenPlaceholder}`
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
					url: endpointUrl,
					headers: { Authorization: `Bearer ${tokenPlaceholder}` }
				}
			}
		},
		null,
		2
	);
}
