import type {
	MajorEventRecord,
	MatchRecord,
	MatchupDiagnosis,
	MatrixResponse,
	MetagameSnapshot,
	PilotDecklist,
	TournamentRecord
} from '$lib/types/lattice';
import { bayesianWinRate, sampleConfidenceTier } from '$lib/utils/metrics';

export const DEMO_METAGAME_LEGACY: MetagameSnapshot = {
	format: 'legacy',
	timeframe: 'last_2_months',
	source: 'mtgtop8',
	total_decks_sampled: 412,
	scraped_utc: '2026-11-30T06:02:00Z',
	macro_breakdown: { aggro: 32.8, control: 27.6, combo: 39.6 },
	entries: [
		{
			archetype_slug: 'ub-reanimator',
			canonical_name: 'UB Reanimator',
			macro_archetype: 'combo',
			meta_share_pct: 14.8,
			deck_count: 61,
			card_inclusions: [
				{
					card: 'Entomb',
					inclusion_pct: 100,
					avg_copies: 4,
					main_avg: 4,
					side_avg: 0,
					sample_size: 61
				},
				{
					card: 'Reanimate',
					inclusion_pct: 100,
					avg_copies: 4,
					main_avg: 4,
					side_avg: 0,
					sample_size: 61
				},
				{
					card: 'Force of Will',
					inclusion_pct: 100,
					avg_copies: 4,
					main_avg: 4,
					side_avg: 0,
					sample_size: 61
				},
				{
					card: 'Psychic Frog',
					inclusion_pct: 91.8,
					avg_copies: 3.7,
					main_avg: 3.7,
					side_avg: 0,
					sample_size: 61
				}
			]
		},
		{
			archetype_slug: 'red-stompy',
			canonical_name: 'Red Stompy',
			macro_archetype: 'aggro',
			meta_share_pct: 11.4,
			deck_count: 47,
			card_inclusions: [
				{
					card: 'City of Traitors',
					inclusion_pct: 100,
					avg_copies: 4,
					main_avg: 4,
					side_avg: 0,
					sample_size: 47
				},
				{
					card: 'Ancient Tomb',
					inclusion_pct: 100,
					avg_copies: 4,
					main_avg: 4,
					side_avg: 0,
					sample_size: 47
				},
				{
					card: 'Chalice of the Void',
					inclusion_pct: 97.9,
					avg_copies: 3.9,
					main_avg: 3.9,
					side_avg: 0,
					sample_size: 47
				},
				{
					card: 'Blood Moon',
					inclusion_pct: 93.6,
					avg_copies: 3.6,
					main_avg: 3.6,
					side_avg: 0,
					sample_size: 47
				}
			]
		},
		{
			archetype_slug: 'eldrazi-aggro',
			canonical_name: 'Eldrazi Aggro',
			macro_archetype: 'aggro',
			meta_share_pct: 9.7,
			deck_count: 40,
			card_inclusions: [
				{
					card: 'Ancient Tomb',
					inclusion_pct: 100,
					avg_copies: 4,
					main_avg: 4,
					side_avg: 0,
					sample_size: 40
				},
				{
					card: 'Eldrazi Temple',
					inclusion_pct: 100,
					avg_copies: 4,
					main_avg: 4,
					side_avg: 0,
					sample_size: 40
				},
				{
					card: 'Sowing Mycospawn',
					inclusion_pct: 95.0,
					avg_copies: 3.8,
					main_avg: 3.8,
					side_avg: 0,
					sample_size: 40
				}
			]
		},
		{
			archetype_slug: 'rug-delver',
			canonical_name: 'RUG Delver',
			macro_archetype: 'aggro',
			meta_share_pct: 8.5,
			deck_count: 35,
			card_inclusions: [
				{
					card: 'Daze',
					inclusion_pct: 100,
					avg_copies: 4,
					main_avg: 4,
					side_avg: 0,
					sample_size: 35
				},
				{
					card: 'Wasteland',
					inclusion_pct: 100,
					avg_copies: 4,
					main_avg: 4,
					side_avg: 0,
					sample_size: 35
				},
				{
					card: 'Lightning Bolt',
					inclusion_pct: 94.3,
					avg_copies: 3.8,
					main_avg: 3.8,
					side_avg: 0,
					sample_size: 35
				}
			]
		},
		{
			archetype_slug: 'painter',
			canonical_name: 'Red Painter',
			macro_archetype: 'combo',
			meta_share_pct: 7.5,
			deck_count: 31,
			card_inclusions: [
				{
					card: "Painter's Servant",
					inclusion_pct: 100,
					avg_copies: 4,
					main_avg: 4,
					side_avg: 0,
					sample_size: 31
				},
				{
					card: 'Grindstone',
					inclusion_pct: 100,
					avg_copies: 3.2,
					main_avg: 3.2,
					side_avg: 0,
					sample_size: 31
				},
				{
					card: 'Pyroblast',
					inclusion_pct: 96.8,
					avg_copies: 3.8,
					main_avg: 3.8,
					side_avg: 0,
					sample_size: 31
				}
			]
		},
		{
			archetype_slug: 'lands',
			canonical_name: 'RG Lands',
			macro_archetype: 'control',
			meta_share_pct: 6.3,
			deck_count: 26,
			card_inclusions: [
				{
					card: 'Life from the Loam',
					inclusion_pct: 100,
					avg_copies: 4,
					main_avg: 4,
					side_avg: 0,
					sample_size: 26
				},
				{
					card: 'Dark Depths',
					inclusion_pct: 100,
					avg_copies: 3.8,
					main_avg: 3.8,
					side_avg: 0,
					sample_size: 26
				},
				{
					card: "Thespian's Stage",
					inclusion_pct: 100,
					avg_copies: 4,
					main_avg: 4,
					side_avg: 0,
					sample_size: 26
				}
			]
		},
		{
			archetype_slug: 'uwx-control',
			canonical_name: 'UWx Control',
			macro_archetype: 'control',
			meta_share_pct: 5.8,
			deck_count: 24,
			card_inclusions: [
				{
					card: 'Swords to Plowshares',
					inclusion_pct: 100,
					avg_copies: 4,
					main_avg: 4,
					side_avg: 0,
					sample_size: 24
				},
				{
					card: 'Force of Will',
					inclusion_pct: 100,
					avg_copies: 4,
					main_avg: 4,
					side_avg: 0,
					sample_size: 24
				},
				{
					card: 'Prismatic Ending',
					inclusion_pct: 87.5,
					avg_copies: 3.1,
					main_avg: 3.1,
					side_avg: 0,
					sample_size: 24
				}
			]
		}
	]
};

function makeCell(
	wins: number,
	losses: number,
	draws: number,
	commWins: number,
	commLosses: number
) {
	const total = wins + losses + draws;
	const commTotal = commWins + commLosses;
	const rawWr = total > 0 ? Number((wins / total).toFixed(4)) : null;
	const smoothedWr = total > 0 ? Number(bayesianWinRate(wins, total).toFixed(4)) : null;
	const commWr = commTotal > 0 ? Number((commWins / commTotal).toFixed(4)) : null;
	const deltaPilot = rawWr !== null && commWr !== null ? Number((rawWr - commWr).toFixed(4)) : null;
	return {
		wins,
		losses,
		draws,
		total,
		raw_wr: rawWr,
		smoothed_wr: smoothedWr,
		display_wr: rawWr,
		confidence_tier: sampleConfidenceTier(total),
		community_wins: commWins,
		community_losses: commLosses,
		community_total: commTotal,
		community_wr: commWr,
		delta_pilot: deltaPilot,
		delta_status:
			total === 0 || deltaPilot === null
				? ('insufficient_data' as const)
				: deltaPilot <= -0.05
					? ('leak' as const)
					: deltaPilot >= 0.05
						? ('edge' as const)
						: ('neutral' as const)
	};
}

export const DEMO_MATRIX_LEGACY: MatrixResponse = {
	format: 'legacy',
	scope: 'personal',
	smoothed: false,
	meta_scraped_utc: '2026-11-30T06:02:00Z',
	kpis: {
		p_field: 0.5624,
		raw_win_rate: 0.5686,
		field_coverage_pct: 64.0,
		uncovered_field_pct: 36.0,
		execution_spread: -0.0062,
		total_matches: 51,
		record: { wins: 29, losses: 22, draws: 0 }
	},
	columns: DEMO_METAGAME_LEGACY.entries.map((e) => ({
		archetype_slug: e.archetype_slug,
		canonical_name: e.canonical_name,
		macro_archetype: e.macro_archetype,
		meta_share_pct: e.meta_share_pct
	})),
	rows: [
		{
			pilot_archetype_slug: 'red-stompy',
			canonical_name: 'Red Stompy',
			macro_archetype: 'aggro',
			active_decklist_id: 'demo_dl_red_stompy_v21',
			active_version_label: 'Red Stompy v2.1',
			summary: {
				p_field: 0.5624,
				raw_win_rate: 0.5686,
				field_coverage_pct: 64.0,
				uncovered_field_pct: 36.0,
				execution_spread: -0.0062,
				total_matches: 51,
				record: { wins: 29, losses: 22, draws: 0 }
			},
			cells: {
				'ub-reanimator': makeCell(5, 6, 0, 26, 34),
				'red-stompy': makeCell(4, 3, 0, 18, 18),
				'eldrazi-aggro': makeCell(6, 3, 0, 21, 15),
				'rug-delver': makeCell(6, 2, 0, 24, 16),
				painter: makeCell(2, 4, 0, 12, 16),
				lands: makeCell(4, 1, 0, 17, 8),
				'uwx-control': makeCell(2, 3, 0, 11, 14)
			}
		},
		{
			pilot_archetype_slug: 'ub-reanimator',
			canonical_name: 'UB Reanimator',
			macro_archetype: 'combo',
			active_decklist_id: 'demo_dl_ub_reanimator_v13',
			active_version_label: 'UB Reanimator v1.3',
			summary: {
				p_field: 0.5881,
				raw_win_rate: 0.5789,
				field_coverage_pct: 57.7,
				uncovered_field_pct: 42.3,
				execution_spread: 0.0092,
				total_matches: 19,
				record: { wins: 11, losses: 8, draws: 0 }
			},
			cells: {
				'ub-reanimator': makeCell(2, 2, 0, 20, 20),
				'red-stompy': makeCell(3, 1, 0, 34, 26),
				'eldrazi-aggro': makeCell(2, 1, 0, 16, 12),
				'rug-delver': makeCell(2, 1, 0, 18, 14),
				painter: makeCell(1, 2, 0, 10, 12),
				lands: makeCell(0, 0, 0, 14, 10),
				'uwx-control': makeCell(1, 1, 0, 15, 13)
			}
		}
	]
};

export const DEMO_DECKLISTS_LEGACY: PilotDecklist[] = [
	{
		decklist_id: 'demo_dl_red_stompy_v21',
		user_id: 'demo_user',
		format_id: 'legacy',
		archetype_slug: 'red-stompy',
		version_label: 'Red Stompy v2.1',
		is_active: true,
		created_utc: '2026-11-24T19:00:00Z',
		parent_decklist_id: 'demo_dl_red_stompy_v20',
		moxfield_url: null,
		maindeck: {
			'Ancient Tomb': 4,
			'City of Traitors': 4,
			Mountain: 10,
			'Sokenzan, Crucible of Defiance': 1,
			'Simian Spirit Guide': 4,
			'Chrome Mox': 4,
			'Chalice of the Void': 4,
			'Blood Moon': 4,
			'Magus of the Moon': 2,
			'Fable of the Mirror-Breaker': 4,
			'Broadside Bombardiers': 4,
			Pyrogoyf: 4,
			Fury: 4,
			'The One Ring': 4,
			'Chandra, Torch of Defiance': 3
		},
		sideboard: {
			'Leyline of the Void': 4,
			'Faerie Macabre': 2,
			Pyroblast: 3,
			Abrade: 2,
			'Disruptor Flute': 2,
			'Shattering Spree': 2
		},
		package_diff: {
			package_id: 'pkg-l04c19',
			is_package: true,
			computed_utc: '2026-11-24T19:00:00Z',
			summary:
				"+2 Magus of the Moon, +2 Faerie Macabre / -2 Goblin Rabblemaster, -2 Tormod's Crypt",
			changed_cards: [
				'Magus of the Moon',
				'Faerie Macabre',
				'Goblin Rabblemaster',
				"Tormod's Crypt"
			],
			added: {
				main: { 'Magus of the Moon': 2 },
				side: { 'Faerie Macabre': 2 }
			},
			removed: {
				main: { 'Goblin Rabblemaster': 2 },
				side: { "Tormod's Crypt": 2 }
			}
		},
		sideboard_plans: {}
	},
	{
		decklist_id: 'demo_dl_red_stompy_v20',
		user_id: 'demo_user',
		format_id: 'legacy',
		archetype_slug: 'red-stompy',
		version_label: 'Red Stompy v2.0',
		is_active: false,
		created_utc: '2026-11-08T15:30:00Z',
		parent_decklist_id: null,
		moxfield_url: null,
		maindeck: {
			'Ancient Tomb': 4,
			'City of Traitors': 4,
			Mountain: 10,
			'Sokenzan, Crucible of Defiance': 1,
			'Simian Spirit Guide': 4,
			'Chrome Mox': 4,
			'Chalice of the Void': 4,
			'Blood Moon': 4,
			'Goblin Rabblemaster': 2,
			'Fable of the Mirror-Breaker': 4,
			'Broadside Bombardiers': 4,
			Pyrogoyf: 4,
			Fury: 4,
			'The One Ring': 4,
			'Chandra, Torch of Defiance': 3
		},
		sideboard: {
			'Leyline of the Void': 4,
			"Tormod's Crypt": 2,
			Pyroblast: 3,
			Abrade: 2,
			'Disruptor Flute': 2,
			'Shattering Spree': 2
		},
		package_diff: null,
		sideboard_plans: {}
	}
];

export const DEMO_MAJOR_EVENTS_LEGACY: MajorEventRecord[] = [
	{
		major_event_id: 'legacy_ew-pittsburgh-2026',
		format_id: 'legacy',
		name: 'Eternal Weekend Pittsburgh',
		event_date: '2026-11-15',
		location: 'Pittsburgh, PA',
		notes: 'Crew-wide Eternal Weekend Legacy Swiss rounds.'
	}
];

export const DEMO_TOURNAMENTS_LEGACY: TournamentRecord[] = [
	{
		tournament_id: 'demo-trn-ew-legacy',
		user_id: 'demo_user',
		format_id: 'legacy',
		name: 'Eternal Weekend Main Event',
		event_date: '2026-11-15',
		event_type: 'paper_major',
		status: 'completed',
		major_event_id: 'legacy_ew-pittsburgh-2026',
		pilot_archetype_slug: 'red-stompy',
		pilot_decklist_id: 'demo_dl_red_stompy_v21',
		location: 'Pittsburgh, PA',
		notes: 'T16 finish with 4x City of Traitors + Faerie Macabre package',
		started_utc: '2026-11-15T14:00:00Z',
		ended_utc: '2026-11-15T23:30:00Z',
		stats: { wins: 4, losses: 2, draws: 0, total_matches: 6, win_rate: 0.6667 }
	}
];

export const DEMO_MATCHES_LEGACY: MatchRecord[] = [
	{
		match_id: 'demo-lm-1',
		client_id: 'demo-lc-1',
		format_id: 'legacy',
		pilot_archetype_slug: 'red-stompy',
		pilot_decklist_id: 'demo_dl_red_stompy_v21',
		opponent_archetype_slug: 'ub-reanimator',
		games_won: 2,
		games_lost: 1,
		draws: 0,
		on_play_g1: true,
		event_type: 'paper_major',
		tournament_id: 'demo-trn-ew-legacy',
		major_event_id: 'legacy_ew-pittsburgh-2026',
		round_number: 1,
		event_name: 'Eternal Weekend Main Event',
		observed_opponent_cards: [
			{ name: 'Psychic Frog', game_seen: 'both' },
			{ name: 'Entomb', game_seen: 'g1' }
		],
		pilot_notable_cards: [],
		notes: 'Turn 1 Chalice on 1 + Faerie Macabre sniped Atraxa in G3.',
		played_utc: '2026-11-15T14:30:00Z'
	},
	{
		match_id: 'demo-lm-2',
		client_id: 'demo-lc-2',
		format_id: 'legacy',
		pilot_archetype_slug: 'red-stompy',
		pilot_decklist_id: 'demo_dl_red_stompy_v21',
		opponent_archetype_slug: 'eldrazi-aggro',
		games_won: 2,
		games_lost: 0,
		draws: 0,
		on_play_g1: true,
		event_type: 'paper_major',
		tournament_id: 'demo-trn-ew-legacy',
		major_event_id: 'legacy_ew-pittsburgh-2026',
		round_number: 2,
		event_name: 'Eternal Weekend Main Event',
		observed_opponent_cards: [
			{ name: 'Sowing Mycospawn', game_seen: 'g1' },
			{ name: 'Eldrazi Temple', game_seen: 'both' }
		],
		pilot_notable_cards: [],
		notes: 'Turn 1 Blood Moon off City of Traitors locked out both games.',
		played_utc: '2026-11-15T15:40:00Z'
	},
	{
		match_id: 'demo-lm-3',
		client_id: 'demo-lc-3',
		format_id: 'legacy',
		pilot_archetype_slug: 'red-stompy',
		pilot_decklist_id: 'demo_dl_red_stompy_v21',
		opponent_archetype_slug: 'rug-delver',
		games_won: 2,
		games_lost: 1,
		draws: 0,
		on_play_g1: false,
		event_type: 'paper_major',
		tournament_id: 'demo-trn-ew-legacy',
		major_event_id: 'legacy_ew-pittsburgh-2026',
		round_number: 3,
		event_name: 'Eternal Weekend Main Event',
		observed_opponent_cards: [
			{ name: 'Daze', game_seen: 'g1' },
			{ name: 'Wasteland', game_seen: 'both' }
		],
		pilot_notable_cards: [],
		notes: 'Broadside Bombardiers + Fury stabilized on 6 life.',
		played_utc: '2026-11-15T16:50:00Z'
	},
	{
		match_id: 'demo-lm-4',
		client_id: 'demo-lc-4',
		format_id: 'legacy',
		pilot_archetype_slug: 'red-stompy',
		pilot_decklist_id: 'demo_dl_red_stompy_v21',
		opponent_archetype_slug: 'painter',
		games_won: 0,
		games_lost: 2,
		draws: 0,
		on_play_g1: false,
		event_type: 'paper_major',
		tournament_id: 'demo-trn-ew-legacy',
		major_event_id: 'legacy_ew-pittsburgh-2026',
		round_number: 4,
		event_name: 'Eternal Weekend Main Event',
		observed_opponent_cards: [
			{ name: "Painter's Servant", game_seen: 'both' },
			{ name: 'Grindstone', game_seen: 'both' }
		],
		pilot_notable_cards: [],
		notes: 'Blood Moon is blank here; needed Abrade + Disruptor Flute earlier.',
		played_utc: '2026-11-15T18:00:00Z'
	},
	{
		match_id: 'demo-lm-5',
		client_id: 'demo-lc-5',
		format_id: 'legacy',
		pilot_archetype_slug: 'red-stompy',
		pilot_decklist_id: 'demo_dl_red_stompy_v21',
		opponent_archetype_slug: 'lands',
		games_won: 2,
		games_lost: 0,
		draws: 0,
		on_play_g1: true,
		event_type: 'paper_major',
		tournament_id: 'demo-trn-ew-legacy',
		major_event_id: 'legacy_ew-pittsburgh-2026',
		round_number: 5,
		event_name: 'Eternal Weekend Main Event',
		observed_opponent_cards: [
			{ name: 'Dark Depths', game_seen: 'g1' },
			{ name: 'Life from the Loam', game_seen: 'both' }
		],
		pilot_notable_cards: [],
		notes: 'Magus of the Moon + Blood Moon shut down Stage/Depths cleanly.',
		played_utc: '2026-11-15T19:15:00Z'
	},
	{
		match_id: 'demo-lm-6',
		client_id: 'demo-lc-6',
		format_id: 'legacy',
		pilot_archetype_slug: 'red-stompy',
		pilot_decklist_id: 'demo_dl_red_stompy_v21',
		opponent_archetype_slug: 'uwx-control',
		games_won: 1,
		games_lost: 2,
		draws: 0,
		on_play_g1: false,
		event_type: 'paper_major',
		tournament_id: 'demo-trn-ew-legacy',
		major_event_id: 'legacy_ew-pittsburgh-2026',
		round_number: 6,
		event_name: 'Eternal Weekend Main Event',
		observed_opponent_cards: [
			{ name: 'Swords to Plowshares', game_seen: 'both' },
			{ name: 'Prismatic Ending', game_seen: 'postboard' }
		],
		pilot_notable_cards: [],
		notes: 'Basic Plains + Prismatic Ending answered early Chalice & Ring.',
		played_utc: '2026-11-15T20:25:00Z'
	}
];

export function buildLegacyDemoDiagnosis(pilotSlug: string, oppSlug: string): MatchupDiagnosis {
	const row =
		DEMO_MATRIX_LEGACY.rows.find((r) => r.pilot_archetype_slug === pilotSlug) ??
		DEMO_MATRIX_LEGACY.rows[0];
	const cell = row?.cells[oppSlug];
	const oppMeta = DEMO_METAGAME_LEGACY.entries.find((e) => e.archetype_slug === oppSlug);
	const wins = cell?.wins ?? 0;
	const losses = cell?.losses ?? 0;
	const draws = cell?.draws ?? 0;
	const total = cell?.total ?? 0;
	const onPlayTotal = Math.ceil(total / 2);
	const onDrawTotal = Math.max(0, total - onPlayTotal);
	const onPlayWins = Math.min(onPlayTotal, Math.round(wins * 0.6));
	const onDrawWins = Math.min(onDrawTotal, Math.max(0, wins - onPlayWins));
	const onPlayWr = onPlayTotal > 0 ? Number((onPlayWins / onPlayTotal).toFixed(4)) : null;
	const onDrawWr = onDrawTotal > 0 ? Number((onDrawWins / onDrawTotal).toFixed(4)) : null;
	const twoZero = Math.floor(wins / 2);
	const twoOne = Math.max(0, wins - twoZero);
	const gameWinRate = cell?.raw_wr ?? 0.5;
	const conversionRatio =
		cell?.raw_wr && gameWinRate > 0 ? Number((cell.raw_wr / gameWinRate).toFixed(2)) : null;

	const history = DEMO_MATCHES_LEGACY.filter(
		(m) =>
			m.pilot_archetype_slug === row.pilot_archetype_slug && m.opponent_archetype_slug === oppSlug
	);

	return {
		format: 'legacy',
		pilot_archetype: {
			slug: row.pilot_archetype_slug,
			canonical_name: row.canonical_name,
			macro_archetype: row.macro_archetype
		},
		opponent_archetype: {
			slug: oppSlug,
			canonical_name: oppMeta?.canonical_name ?? oppSlug,
			macro_archetype: oppMeta?.macro_archetype ?? 'aggro'
		},
		summary: {
			wins,
			losses,
			draws,
			total,
			raw_win_rate: cell?.raw_wr ?? null,
			smoothed_win_rate: cell?.smoothed_wr ?? null,
			confidence_tier: cell?.confidence_tier ?? 'low',
			community_win_rate: cell?.community_wr ?? null,
			community_total: cell?.community_total ?? 0,
			delta_pilot: cell?.delta_pilot ?? null,
			delta_status: cell?.delta_status ?? 'insufficient_data'
		},
		play_draw_and_conversion: {
			match_win_rate: cell?.raw_wr ?? null,
			game_win_rate: gameWinRate,
			conversion_ratio: conversionRatio,
			two_zero_wins: twoZero,
			two_one_wins: twoOne,
			on_play: { wins: onPlayWins, total: onPlayTotal, win_rate: onPlayWr },
			on_draw: { wins: onDrawWins, total: onDrawTotal, win_rate: onDrawWr },
			delta_play_draw:
				onPlayWr !== null && onDrawWr !== null ? Number((onPlayWr - onDrawWr).toFixed(4)) : null
		},
		inclusion_deltas:
			oppSlug === 'ub-reanimator' && row.pilot_archetype_slug === 'red-stompy'
				? [
						{
							type: 'package',
							cards: ['Magus of the Moon', 'Faerie Macabre'],
							label: 'PKG-L04 (+2 Magus of the Moon, +2 Faerie Macabre)',
							confounded: true,
							with_cohort: { wins: 4, total: 6, win_rate: 0.6667 },
							without_cohort: { wins: 1, total: 5, win_rate: 0.2 },
							delta_inclusion: 0.4667
						}
					]
				: [],
		nemesis_deltas:
			oppSlug === 'ub-reanimator'
				? [
						{
							card_name: 'Psychic Frog',
							seen_cohort: { wins: 2, total: 6, win_rate: 0.3333 },
							unseen_cohort: { wins: 3, total: 5, win_rate: 0.6 },
							delta_nemesis: -0.2667
						}
					]
				: oppSlug === 'painter'
					? [
							{
								card_name: 'Grindstone',
								seen_cohort: { wins: 1, total: 5, win_rate: 0.2 },
								unseen_cohort: { wins: 1, total: 2, win_rate: 0.5 },
								delta_nemesis: -0.3
							}
						]
					: [],
		match_history: history
	};
}
