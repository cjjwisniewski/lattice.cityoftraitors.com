import type {
	ActiveFormatId,
	CompactCard,
	MajorEventRecord,
	MatchRecord,
	MatchupDiagnosis,
	MatrixResponse,
	MetagameSnapshot,
	PilotDecklist,
	TournamentRecord
} from '$lib/types/lattice';
import { bayesianWinRate, matchOutcome, sampleConfidenceTier } from '$lib/utils/metrics';
import {
	DEMO_DECKLISTS_LEGACY,
	DEMO_MAJOR_EVENTS_LEGACY,
	DEMO_MATCHES_LEGACY,
	DEMO_MATRIX_LEGACY,
	DEMO_METAGAME_LEGACY,
	DEMO_TOURNAMENTS_LEGACY,
	buildLegacyDemoDiagnosis
} from './demoLegacyData';

export { DEMO_MATRIX_LEGACY, DEMO_METAGAME_LEGACY };

export function getDemoMetagame(format: ActiveFormatId | string): MetagameSnapshot {
	return format === 'legacy' ? DEMO_METAGAME_LEGACY : DEMO_METAGAME;
}

export function getDemoMatrix(format: ActiveFormatId | string): MatrixResponse {
	return format === 'legacy' ? DEMO_MATRIX_LEGACY : DEMO_MATRIX;
}

export const DEMO_METAGAME: MetagameSnapshot = {
	format: 'premodern',
	timeframe: 'last_2_months',
	source: 'mtgtop8',
	total_decks_sampled: 384,
	scraped_utc: '2026-11-30T06:02:00Z',
	macro_breakdown: { aggro: 38.4, control: 31.2, combo: 30.4 },
	entries: [
		{
			archetype_slug: 'replenish',
			canonical_name: 'Replenish',
			macro_archetype: 'combo',
			meta_share_pct: 12.5,
			deck_count: 48,
			card_inclusions: [
				{
					card: 'Replenish',
					inclusion_pct: 100,
					avg_copies: 4,
					main_avg: 4,
					side_avg: 0,
					sample_size: 48
				},
				{
					card: 'Parallax Wave',
					inclusion_pct: 100,
					avg_copies: 4,
					main_avg: 4,
					side_avg: 0,
					sample_size: 48
				},
				{
					card: 'Attunement',
					inclusion_pct: 95.8,
					avg_copies: 4,
					main_avg: 3.8,
					side_avg: 0,
					sample_size: 48
				},
				{
					card: 'City of Solitude',
					inclusion_pct: 64.6,
					avg_copies: 2.1,
					main_avg: 0,
					side_avg: 1.4,
					sample_size: 48
				}
			]
		},
		{
			archetype_slug: 'stiflenought',
			canonical_name: 'Stiflenought',
			macro_archetype: 'combo',
			meta_share_pct: 11.2,
			deck_count: 43,
			card_inclusions: [
				{
					card: 'Phyrexian Dreadnought',
					inclusion_pct: 100,
					avg_copies: 4,
					main_avg: 4,
					side_avg: 0,
					sample_size: 43
				},
				{
					card: 'Stifle',
					inclusion_pct: 100,
					avg_copies: 4,
					main_avg: 4,
					side_avg: 0,
					sample_size: 43
				},
				{
					card: 'Vision Charm',
					inclusion_pct: 83.7,
					avg_copies: 3.1,
					main_avg: 2.6,
					side_avg: 0,
					sample_size: 43
				}
			]
		},
		{
			archetype_slug: 'sligh',
			canonical_name: 'Sligh / Burn',
			macro_archetype: 'aggro',
			meta_share_pct: 10.4,
			deck_count: 40,
			card_inclusions: [
				{
					card: 'Lightning Bolt',
					inclusion_pct: 100,
					avg_copies: 4,
					main_avg: 4,
					side_avg: 0,
					sample_size: 40
				},
				{
					card: 'Sulfuric Vortex',
					inclusion_pct: 80.0,
					avg_copies: 2.4,
					main_avg: 1.4,
					side_avg: 0.7,
					sample_size: 40
				},
				{
					card: 'Pyroblast',
					inclusion_pct: 87.5,
					avg_copies: 2.9,
					main_avg: 0,
					side_avg: 2.5,
					sample_size: 40
				}
			]
		},
		{
			archetype_slug: 'elves',
			canonical_name: 'Elves',
			macro_archetype: 'combo',
			meta_share_pct: 8.3,
			deck_count: 32,
			card_inclusions: [
				{
					card: 'Llanowar Elves',
					inclusion_pct: 100,
					avg_copies: 4,
					main_avg: 4,
					side_avg: 0,
					sample_size: 32
				},
				{
					card: "Gaea's Cradle",
					inclusion_pct: 96.9,
					avg_copies: 3.8,
					main_avg: 3.7,
					side_avg: 0,
					sample_size: 32
				},
				{
					card: 'Naturalize',
					inclusion_pct: 71.9,
					avg_copies: 2.4,
					main_avg: 0.3,
					side_avg: 2.1,
					sample_size: 32
				}
			]
		},
		{
			archetype_slug: 'terrageddon',
			canonical_name: 'Terrageddon',
			macro_archetype: 'aggro',
			meta_share_pct: 7.8,
			deck_count: 30,
			card_inclusions: [
				{
					card: 'Terravore',
					inclusion_pct: 100,
					avg_copies: 4,
					main_avg: 4,
					side_avg: 0,
					sample_size: 30
				},
				{
					card: 'Armageddon',
					inclusion_pct: 96.7,
					avg_copies: 3.6,
					main_avg: 3.5,
					side_avg: 0,
					sample_size: 30
				},
				{
					card: 'Mox Diamond',
					inclusion_pct: 100,
					avg_copies: 4,
					main_avg: 4,
					side_avg: 0,
					sample_size: 30
				}
			]
		},
		{
			archetype_slug: 'the-rock',
			canonical_name: 'The Rock',
			macro_archetype: 'control',
			meta_share_pct: 7.0,
			deck_count: 27,
			card_inclusions: [
				{
					card: 'Pernicious Deed',
					inclusion_pct: 100,
					avg_copies: 3.9,
					main_avg: 3.9,
					side_avg: 0,
					sample_size: 27
				},
				{
					card: 'Cabal Therapy',
					inclusion_pct: 96.3,
					avg_copies: 3.9,
					main_avg: 3.7,
					side_avg: 0,
					sample_size: 27
				},
				{
					card: 'Ravenous Baloth',
					inclusion_pct: 88.9,
					avg_copies: 3.4,
					main_avg: 3.2,
					side_avg: 0,
					sample_size: 27
				}
			]
		},
		{
			archetype_slug: 'landstill',
			canonical_name: 'Landstill',
			macro_archetype: 'control',
			meta_share_pct: 6.3,
			deck_count: 24,
			card_inclusions: [
				{
					card: 'Standstill',
					inclusion_pct: 100,
					avg_copies: 4,
					main_avg: 4,
					side_avg: 0,
					sample_size: 24
				},
				{
					card: 'Swords to Plowshares',
					inclusion_pct: 95.8,
					avg_copies: 4,
					main_avg: 3.8,
					side_avg: 0,
					sample_size: 24
				},
				{
					card: 'Humility',
					inclusion_pct: 75.0,
					avg_copies: 2.1,
					main_avg: 1.9,
					side_avg: 0.2,
					sample_size: 24
				}
			]
		}
	]
};

export const DEMO_MATRIX: MatrixResponse = {
	format: 'premodern',
	scope: 'personal',
	smoothed: false,
	meta_scraped_utc: '2026-11-30T06:02:00Z',
	kpis: {
		p_field: 0.5296,
		raw_win_rate: 0.5385,
		field_coverage_pct: 63.5,
		uncovered_field_pct: 36.5,
		execution_spread: -0.0089,
		total_matches: 65,
		record: { wins: 35, losses: 29, draws: 1 }
	},
	columns: [
		{
			archetype_slug: 'replenish',
			canonical_name: 'Replenish',
			macro_archetype: 'combo',
			meta_share_pct: 12.5
		},
		{
			archetype_slug: 'stiflenought',
			canonical_name: 'Stiflenought',
			macro_archetype: 'combo',
			meta_share_pct: 11.2
		},
		{
			archetype_slug: 'sligh',
			canonical_name: 'Sligh / Burn',
			macro_archetype: 'aggro',
			meta_share_pct: 10.4
		},
		{
			archetype_slug: 'elves',
			canonical_name: 'Elves',
			macro_archetype: 'combo',
			meta_share_pct: 8.3
		},
		{
			archetype_slug: 'terrageddon',
			canonical_name: 'Terrageddon',
			macro_archetype: 'aggro',
			meta_share_pct: 7.8
		},
		{
			archetype_slug: 'the-rock',
			canonical_name: 'The Rock',
			macro_archetype: 'control',
			meta_share_pct: 7.0
		},
		{
			archetype_slug: 'landstill',
			canonical_name: 'Landstill',
			macro_archetype: 'control',
			meta_share_pct: 6.3
		}
	],
	rows: [
		{
			pilot_archetype_slug: 'landstill',
			canonical_name: 'Landstill',
			macro_archetype: 'control',
			active_decklist_id: 'demo_dl_landstill_v14',
			active_version_label: 'UW Landstill v1.4',
			summary: {
				p_field: 0.5296,
				raw_win_rate: 0.5385,
				field_coverage_pct: 63.5,
				uncovered_field_pct: 36.5,
				execution_spread: -0.0089,
				total_matches: 65,
				record: { wins: 35, losses: 29, draws: 1 }
			},
			cells: {
				replenish: {
					wins: 5,
					losses: 7,
					draws: 0,
					total: 12,
					raw_wr: 0.4167,
					smoothed_wr: 0.4375,
					display_wr: 0.4167,
					confidence_tier: 'medium',
					community_wins: 44,
					community_losses: 52,
					community_total: 96,
					community_wr: 0.4583,
					delta_pilot: -0.0416,
					delta_status: 'neutral'
				},
				stiflenought: {
					wins: 11,
					losses: 5,
					draws: 0,
					total: 16,
					raw_wr: 0.6875,
					smoothed_wr: 0.65,
					display_wr: 0.6875,
					confidence_tier: 'high',
					community_wins: 57,
					community_losses: 43,
					community_total: 100,
					community_wr: 0.57,
					delta_pilot: 0.1175,
					delta_status: 'edge'
				},
				sligh: {
					wins: 8,
					losses: 6,
					draws: 0,
					total: 14,
					raw_wr: 0.5714,
					smoothed_wr: 0.5556,
					display_wr: 0.5714,
					confidence_tier: 'medium',
					community_wins: 49,
					community_losses: 35,
					community_total: 84,
					community_wr: 0.5833,
					delta_pilot: -0.0119,
					delta_status: 'neutral'
				},
				elves: {
					wins: 3,
					losses: 3,
					draws: 0,
					total: 6,
					raw_wr: 0.5,
					smoothed_wr: 0.5,
					display_wr: 0.5,
					confidence_tier: 'medium',
					community_wins: 33,
					community_losses: 37,
					community_total: 70,
					community_wr: 0.4714,
					delta_pilot: 0.0286,
					delta_status: 'neutral'
				},
				terrageddon: {
					wins: 2,
					losses: 5,
					draws: 0,
					total: 7,
					raw_wr: 0.2857,
					smoothed_wr: 0.3636,
					display_wr: 0.2857,
					confidence_tier: 'medium',
					community_wins: 25,
					community_losses: 39,
					community_total: 64,
					community_wr: 0.3906,
					delta_pilot: -0.1049,
					delta_status: 'leak'
				},
				'the-rock': {
					wins: 3,
					losses: 1,
					draws: 0,
					total: 4,
					raw_wr: 0.75,
					smoothed_wr: 0.625,
					display_wr: 0.75,
					confidence_tier: 'low',
					community_wins: 42,
					community_losses: 28,
					community_total: 70,
					community_wr: 0.6,
					delta_pilot: 0.15,
					delta_status: 'edge'
				},
				landstill: {
					wins: 3,
					losses: 2,
					draws: 1,
					total: 6,
					raw_wr: 0.5,
					smoothed_wr: 0.5,
					display_wr: 0.5,
					confidence_tier: 'medium',
					community_wins: 28,
					community_losses: 28,
					community_total: 56,
					community_wr: 0.5,
					delta_pilot: 0,
					delta_status: 'neutral'
				}
			}
		}
	]
};

export const DEMO_DECKLISTS: PilotDecklist[] = [
	{
		decklist_id: 'demo_dl_landstill_v14',
		user_id: 'demo_user',
		format_id: 'premodern',
		archetype_slug: 'landstill',
		version_label: 'UW Landstill v1.4',
		parent_decklist_id: 'demo_dl_landstill_v13',
		moxfield_url: 'https://www.moxfield.com/decks/demo-uw-landstill-v14',
		maindeck: {
			'Flooded Strand': 4,
			"Mishra's Factory": 4,
			'Faerie Conclave': 3,
			'Dust Bowl': 2,
			Wasteland: 2,
			'Adarkar Wastes': 4,
			Island: 5,
			Plains: 3,
			'Swords to Plowshares': 4,
			Standstill: 4,
			Counterspell: 4,
			'Mana Leak': 2,
			Impulse: 2,
			'Fact or Fiction': 3,
			Humility: 2,
			'Wrath of God': 2,
			'Decree of Justice': 2,
			'Powder Keg': 2,
			'Phyrexian Furnace': 2,
			'Enlightened Tutor': 2,
			"Nevinyrral's Disk": 1,
			Disenchant: 1
		},
		sideboard: {
			Hydroblast: 3,
			'Blue Elemental Blast': 2,
			'Seal of Cleansing': 2,
			"Tormod's Crypt": 2,
			Annul: 2,
			Warmth: 2,
			'Circle of Protection: Red': 2
		},
		package_diff: {
			added: { main: { Humility: 2 }, side: { 'Seal of Cleansing': 2 } },
			removed: { main: { 'Wrath of God': 2 }, side: { Disenchant: 2 } },
			changed_cards: ['Disenchant', 'Humility', 'Seal of Cleansing', 'Wrath of God'],
			is_package: true,
			package_id: 'pkg-04a9b2',
			summary: '+2 Humility, -2 Wrath of God, +2 Seal of Cleansing (SB), -2 Disenchant (SB)',
			computed_utc: '2026-11-21T12:00:00Z'
		},
		sideboard_plans: {
			sligh: {
				in: {
					Hydroblast: 3,
					'Blue Elemental Blast': 2,
					Warmth: 2,
					'Circle of Protection: Red': 2,
					'Seal of Cleansing': 1
				},
				out: {
					Standstill: 4,
					Humility: 2,
					'Phyrexian Furnace': 2,
					"Nevinyrral's Disk": 1,
					'Fact or Fiction': 1
				},
				notes:
					'Fetch basic Island and Plains early to dodge Price of Progress and Wasteland. Save Hydroblast/BEB and Seal of Cleansing for Sulfuric Vortex (which shuts off Warmth) and Cursed Scroll; on the draw, trim a second Fact or Fiction for the second Seal of Cleansing.'
			},
			replenish: {
				in: {
					'Seal of Cleansing': 2,
					Annul: 2,
					"Tormod's Crypt": 2
				},
				out: {
					'Wrath of God': 2,
					Humility: 2,
					'Powder Keg': 2
				},
				notes:
					"Never tap out past turn 3. Hold Annul for Attunement or City of Solitude, keep Counterspell strictly for Replenish, and pre-stage Seal of Cleansing and Tormod's Crypt so you can interact even if City of Solitude resolves. Trim Swords to Plowshares only if they show no Meddling Mages."
			},
			stiflenought: {
				in: {
					Annul: 2,
					'Seal of Cleansing': 2
				},
				out: {
					'Wrath of God': 2,
					'Phyrexian Furnace': 2
				},
				notes:
					'Hold 1-mana interaction (Swords to Plowshares, Annul) from turn 2 onward and avoid cracking Flooded Strand into open U until you can play around Stifle. Pre-staging Seal of Cleansing or ticking Powder Keg to 1 taxes their counters, though remember Stifle can counter Seal or Keg activations.'
			},
			elves: {
				in: {
					'Seal of Cleansing': 2,
					Annul: 2
				},
				out: {
					'Phyrexian Furnace': 2,
					Standstill: 2
				},
				notes:
					"Prioritize Swords to Plowshares on Priest of Titania and Wasteland on Gaea's Cradle. Seal of Cleansing and Annul answer Survival of the Fittest and postboard Choke; keep Counterspell up to protect Humility from Naturalize, and trim a third Standstill on the draw."
			},
			terrageddon: {
				in: {
					"Tormod's Crypt": 2,
					'Seal of Cleansing': 2
				},
				out: {
					'Decree of Justice': 2,
					'Fact or Fiction': 1,
					"Nevinyrral's Disk": 1
				},
				notes:
					"Keep 2-mana countermagic up for turn-3 Armageddon or Cataclysm off Mox Diamond. Tormod's Crypt and Phyrexian Furnace shrink Terravore for 0–1 mana even after lands are gone; pre-stage Seal of Cleansing for Sylvan Library or postboard Choke, and avoid cracking Flooded Strand unnecessarily so you don't grow Terravore."
			},
			'the-rock': {
				in: {
					'Seal of Cleansing': 2,
					Annul: 2
				},
				out: {
					'Powder Keg': 2,
					'Mana Leak': 2
				},
				notes:
					'Annul and Seal of Cleansing are strictly for Pernicious Deed, Recurring Nightmare, and postboard Choke. Keep Phyrexian Furnace to exile Genesis and Cabal Therapy flashback; hold Decree of Justice to cycle only once Pernicious Deed is off the board, since Deed for X=0 wipes all Soldier tokens.'
			},
			landstill: {
				in: {
					Annul: 2,
					'Seal of Cleansing': 2
				},
				out: {
					'Wrath of God': 2,
					'Phyrexian Furnace': 2
				},
				notes:
					"Never break Standstill on your own turn; force them to act on your end step with Mishra's Factory or Faerie Conclave. Save Annul for Standstill, Humility, and Nevinyrral's Disk, use Seal of Cleansing on animated Mishra's Factory or Humility, and prioritize Dust Bowl to win the manland war."
			}
		},
		is_active: true,
		created_utc: '2026-11-21T12:00:00Z'
	},
	{
		decklist_id: 'demo_dl_landstill_v13',
		user_id: 'demo_user',
		format_id: 'premodern',
		archetype_slug: 'landstill',
		version_label: 'v1.3',
		parent_decklist_id: null,
		maindeck: {
			'Flooded Strand': 4,
			"Mishra's Factory": 4,
			'Faerie Conclave': 3,
			'Dust Bowl': 2,
			Wasteland: 2,
			'Adarkar Wastes': 4,
			Island: 5,
			Plains: 3,
			'Swords to Plowshares': 4,
			Standstill: 4,
			Counterspell: 4,
			'Mana Leak': 2,
			Impulse: 2,
			'Fact or Fiction': 3,
			'Wrath of God': 4,
			'Decree of Justice': 2,
			'Powder Keg': 2,
			'Phyrexian Furnace': 2,
			'Enlightened Tutor': 2,
			"Nevinyrral's Disk": 1,
			Disenchant: 1
		},
		sideboard: {
			Hydroblast: 3,
			'Blue Elemental Blast': 2,
			Disenchant: 2,
			"Tormod's Crypt": 2,
			Annul: 2,
			Warmth: 2,
			'Circle of Protection: Red': 2
		},
		package_diff: null,
		sideboard_plans: {},
		is_active: false,
		created_utc: '2026-11-10T12:00:00Z'
	},
	...DEMO_DECKLISTS_LEGACY
];

export const DEMO_MAJOR_EVENTS: MajorEventRecord[] = [
	{
		major_event_id: 'premodern_lobstercon-2026',
		format_id: 'premodern',
		name: 'LobsterCon 2026',
		event_date: '2026-11-29',
		location: 'Boston, MA',
		notes: 'Crew-wide LobsterCon 2026 Swiss rounds across Premodern archetypes.'
	},
	...DEMO_MAJOR_EVENTS_LEGACY
];

export const DEMO_TOURNAMENTS: TournamentRecord[] = [
	{
		tournament_id: 'demo-trn-lobstercon',
		user_id: 'demo_user',
		format_id: 'premodern',
		name: 'LobsterCon 2026 Main Event',
		event_type: 'paper_major',
		status: 'active',
		pilot_archetype_slug: 'landstill',
		pilot_decklist_id: 'demo_dl_landstill_v14',
		major_event_id: 'premodern_lobstercon-2026',
		event_date: '2026-11-29',
		location: 'Boston, MA',
		notes: 'Testing +2 Humility main / +2 Seal of Cleansing SB over Wrath and Disenchant.',
		started_utc: '2026-11-29T09:00:00Z',
		ended_utc: null,
		stats: { wins: 3, losses: 1, draws: 0, total_matches: 4, win_rate: 0.75 }
	},
	{
		tournament_id: 'demo-trn-monthly',
		user_id: 'demo_user',
		format_id: 'premodern',
		name: 'New England Premodern Monthly',
		event_type: 'paper_local',
		status: 'completed',
		pilot_archetype_slug: 'landstill',
		pilot_decklist_id: 'demo_dl_landstill_v14',
		event_date: '2026-11-22',
		location: 'Cambridge, MA',
		notes: 'Top 4 finish; dropped semifinal to Terrageddon.',
		started_utc: '2026-11-22T11:00:00Z',
		ended_utc: '2026-11-22T18:30:00Z',
		stats: { wins: 3, losses: 1, draws: 1, total_matches: 5, win_rate: 0.6 }
	},
	...DEMO_TOURNAMENTS_LEGACY
];

export const DEMO_MATCHES: MatchRecord[] = [
	{
		match_id: 'demo-m-lc-r4',
		client_id: 'demo-c-lc-r4',
		format_id: 'premodern',
		pilot_archetype_slug: 'landstill',
		pilot_decklist_id: 'demo_dl_landstill_v14',
		opponent_archetype_slug: 'replenish',
		games_won: 2,
		games_lost: 1,
		draws: 0,
		on_play_g1: true,
		won_g1: false,
		event_type: 'paper_major',
		event_name: 'LobsterCon 2026 Main Event',
		tournament_id: 'demo-trn-lobstercon',
		round_number: 4,
		observed_opponent_cards: [
			{ name: 'City of Solitude', game_seen: 'postboard' },
			{ name: 'Parallax Wave', game_seen: 'both' }
		],
		pilot_notable_cards: [{ name: 'Seal of Cleansing', game_seen: 'postboard' }],
		notes:
			'Pre-staged Seal of Cleansing for Parallax Wave and held Counterspell up strictly for Replenish.',
		played_utc: '2026-11-29T14:40:00Z'
	},
	{
		match_id: 'demo-m-lc-r3',
		client_id: 'demo-c-lc-r3',
		format_id: 'premodern',
		pilot_archetype_slug: 'landstill',
		pilot_decklist_id: 'demo_dl_landstill_v14',
		opponent_archetype_slug: 'terrageddon',
		games_won: 0,
		games_lost: 2,
		draws: 0,
		on_play_g1: false,
		won_g1: false,
		event_type: 'paper_major',
		event_name: 'LobsterCon 2026 Main Event',
		tournament_id: 'demo-trn-lobstercon',
		round_number: 3,
		observed_opponent_cards: [
			{ name: 'Armageddon', game_seen: 'both' },
			{ name: 'Terravore', game_seen: 'both' }
		],
		pilot_notable_cards: [],
		notes:
			'Mox Diamond into turn-3 Armageddon choked white sources before Wrath or Humility resolved.',
		played_utc: '2026-11-29T13:15:00Z'
	},
	{
		match_id: 'demo-m-lc-r2',
		client_id: 'demo-c-lc-r2',
		format_id: 'premodern',
		pilot_archetype_slug: 'landstill',
		pilot_decklist_id: 'demo_dl_landstill_v14',
		opponent_archetype_slug: 'sligh',
		games_won: 2,
		games_lost: 1,
		draws: 0,
		on_play_g1: true,
		won_g1: false,
		event_type: 'paper_major',
		event_name: 'LobsterCon 2026 Main Event',
		tournament_id: 'demo-trn-lobstercon',
		round_number: 2,
		observed_opponent_cards: [
			{ name: 'Sulfuric Vortex', game_seen: 'both' },
			{ name: 'Pyroblast', game_seen: 'postboard' }
		],
		pilot_notable_cards: [
			{ name: 'Warmth', game_seen: 'postboard' },
			{ name: 'Hydroblast', game_seen: 'postboard' }
		],
		notes: 'Turn-2 Warmth gained 10 life before Hydroblast answered Sulfuric Vortex cleanly.',
		played_utc: '2026-11-29T11:50:00Z'
	},
	{
		match_id: 'demo-m-lc-r1',
		client_id: 'demo-c-lc-r1',
		format_id: 'premodern',
		pilot_archetype_slug: 'landstill',
		pilot_decklist_id: 'demo_dl_landstill_v14',
		opponent_archetype_slug: 'stiflenought',
		games_won: 2,
		games_lost: 0,
		draws: 0,
		on_play_g1: false,
		won_g1: true,
		event_type: 'paper_major',
		event_name: 'LobsterCon 2026 Main Event',
		tournament_id: 'demo-trn-lobstercon',
		round_number: 1,
		observed_opponent_cards: [
			{ name: 'Phyrexian Dreadnought', game_seen: 'both' },
			{ name: 'Stifle', game_seen: 'both' }
		],
		pilot_notable_cards: [
			{ name: 'Swords to Plowshares', game_seen: 'both' },
			{ name: 'Humility', game_seen: 'postboard' }
		],
		notes:
			'Kept open mana for Swords to Plowshares and Powder Keg; Humility blanked G2 Dreadnought.',
		played_utc: '2026-11-29T10:15:00Z'
	},
	{
		match_id: 'demo-m-ne-r5',
		client_id: 'demo-c-ne-r5',
		format_id: 'premodern',
		pilot_archetype_slug: 'landstill',
		pilot_decklist_id: 'demo_dl_landstill_v14',
		opponent_archetype_slug: 'terrageddon',
		games_won: 1,
		games_lost: 2,
		draws: 0,
		on_play_g1: false,
		won_g1: false,
		event_type: 'paper_local',
		event_name: 'New England Premodern Monthly',
		tournament_id: 'demo-trn-monthly',
		round_number: 5,
		observed_opponent_cards: [{ name: 'Armageddon', game_seen: 'both' }],
		pilot_notable_cards: [{ name: 'Humility', game_seen: 'postboard' }],
		notes:
			'Semifinal: won G2 off Humility + Factory, lost G3 to Cataclysm after fetchlands left bin stocked.',
		played_utc: '2026-11-22T17:45:00Z'
	},
	{
		match_id: 'demo-m-ne-r4',
		client_id: 'demo-c-ne-r4',
		format_id: 'premodern',
		pilot_archetype_slug: 'landstill',
		pilot_decklist_id: 'demo_dl_landstill_v14',
		opponent_archetype_slug: 'landstill',
		games_won: 1,
		games_lost: 1,
		draws: 1,
		on_play_g1: true,
		won_g1: true,
		event_type: 'paper_local',
		event_name: 'New England Premodern Monthly',
		tournament_id: 'demo-trn-monthly',
		round_number: 4,
		observed_opponent_cards: [{ name: 'Decree of Justice', game_seen: 'both' }],
		pilot_notable_cards: [{ name: 'Dust Bowl', game_seen: 'both' }],
		notes:
			'Unintentional draw in turns after splitting two 25-minute manland-and-Dust-Bowl grinds; Annul stopped G2 Standstill.',
		played_utc: '2026-11-22T16:10:00Z'
	},
	{
		match_id: 'demo-m-ne-r3',
		client_id: 'demo-c-ne-r3',
		format_id: 'premodern',
		pilot_archetype_slug: 'landstill',
		pilot_decklist_id: 'demo_dl_landstill_v14',
		opponent_archetype_slug: 'the-rock',
		games_won: 2,
		games_lost: 0,
		draws: 0,
		on_play_g1: true,
		won_g1: true,
		event_type: 'paper_local',
		event_name: 'New England Premodern Monthly',
		tournament_id: 'demo-trn-monthly',
		round_number: 3,
		observed_opponent_cards: [{ name: 'Pernicious Deed', game_seen: 'both' }],
		pilot_notable_cards: [
			{ name: 'Seal of Cleansing', game_seen: 'postboard' },
			{ name: 'Decree of Justice', game_seen: 'both' }
		],
		notes:
			'Annul and Seal of Cleansing kept Pernicious Deed off the board, then EOT cycled Decree of Justice closed cleanly.',
		played_utc: '2026-11-22T14:45:00Z'
	},
	{
		match_id: 'demo-m-ne-r2',
		client_id: 'demo-c-ne-r2',
		format_id: 'premodern',
		pilot_archetype_slug: 'landstill',
		pilot_decklist_id: 'demo_dl_landstill_v14',
		opponent_archetype_slug: 'elves',
		games_won: 2,
		games_lost: 1,
		draws: 0,
		on_play_g1: true,
		won_g1: true,
		event_type: 'paper_local',
		event_name: 'New England Premodern Monthly',
		tournament_id: 'demo-trn-monthly',
		round_number: 2,
		observed_opponent_cards: [
			{ name: "Gaea's Cradle", game_seen: 'both' },
			{ name: 'Naturalize', game_seen: 'postboard' }
		],
		pilot_notable_cards: [{ name: 'Humility', game_seen: 'both' }],
		notes:
			'Counterspell protected Humility from postboard Naturalize, turning off Priest of Titania and Deranged Hermit.',
		played_utc: '2026-11-22T13:15:00Z'
	},
	{
		match_id: 'demo-m-ne-r1',
		client_id: 'demo-c-ne-r1',
		format_id: 'premodern',
		pilot_archetype_slug: 'landstill',
		pilot_decklist_id: 'demo_dl_landstill_v14',
		opponent_archetype_slug: 'stiflenought',
		games_won: 2,
		games_lost: 1,
		draws: 0,
		on_play_g1: false,
		won_g1: false,
		event_type: 'paper_local',
		event_name: 'New England Premodern Monthly',
		tournament_id: 'demo-trn-monthly',
		round_number: 1,
		observed_opponent_cards: [{ name: 'Vision Charm', game_seen: 'both' }],
		pilot_notable_cards: [{ name: 'Seal of Cleansing', game_seen: 'postboard' }],
		notes:
			'Seal of Cleansing + Swords to Plowshares overwhelmed counter backup; never cracked Flooded Strand into open U.',
		played_utc: '2026-11-22T11:30:00Z'
	},
	{
		match_id: 'demo-m-unassigned-1',
		client_id: 'demo-c-unassigned-1',
		format_id: 'premodern',
		pilot_archetype_slug: 'landstill',
		pilot_decklist_id: 'demo_dl_landstill_v14',
		opponent_archetype_slug: 'replenish',
		games_won: 1,
		games_lost: 2,
		draws: 0,
		on_play_g1: false,
		won_g1: false,
		event_type: 'league',
		event_name: 'MTGO Premodern Testing',
		tournament_id: null,
		round_number: null,
		observed_opponent_cards: [{ name: 'City of Solitude', game_seen: 'postboard' }],
		pilot_notable_cards: [{ name: 'Annul', game_seen: 'postboard' }],
		notes:
			'Annul stopped turn-3 Attunement in G2; tapped too low for Fact or Fiction in G3 and let City of Solitude resolve.',
		played_utc: '2026-11-25T20:10:00Z'
	},
	{
		match_id: 'demo-m-unassigned-2',
		client_id: 'demo-c-unassigned-2',
		format_id: 'premodern',
		pilot_archetype_slug: 'landstill',
		pilot_decklist_id: 'demo_dl_landstill_v14',
		opponent_archetype_slug: 'sligh',
		games_won: 2,
		games_lost: 0,
		draws: 0,
		on_play_g1: true,
		won_g1: true,
		event_type: 'testing',
		event_name: 'MTGO Premodern Testing',
		tournament_id: null,
		round_number: null,
		observed_opponent_cards: [{ name: 'Lightning Bolt', game_seen: 'both' }],
		pilot_notable_cards: [{ name: 'Warmth', game_seen: 'postboard' }],
		notes:
			'Fetched basic Island and Plains to blank Price of Progress; turn-2 Warmth plus Hydroblast on Sulfuric Vortex locked up G2.',
		played_utc: '2026-11-24T19:00:00Z'
	},
	...DEMO_MATCHES_LEGACY
];

export const DEMO_CARDS: CompactCard[] = [
	{
		o: '1',
		n: 'Swords to Plowshares',
		norm: 'swordstoplowshares',
		m: '{W}',
		t: 'Instant',
		f: ['premodern', 'legacy']
	},
	{
		o: '2',
		n: 'Standstill',
		norm: 'standstill',
		m: '{1}{U}',
		t: 'Enchantment',
		f: ['premodern', 'legacy']
	},
	{
		o: '3',
		n: 'Humility',
		norm: 'humility',
		m: '{2}{W}{W}',
		t: 'Enchantment',
		f: ['premodern', 'legacy']
	},
	{
		o: '4',
		n: 'Wrath of God',
		norm: 'wrathofgod',
		m: '{2}{W}{W}',
		t: 'Sorcery',
		f: ['premodern', 'legacy']
	},
	{
		o: '5',
		n: 'Sulfuric Vortex',
		norm: 'sulfuricvortex',
		m: '{1}{R}{R}',
		t: 'Enchantment',
		f: ['premodern', 'legacy']
	},
	{
		o: '6',
		n: 'City of Solitude',
		norm: 'cityofsolitude',
		m: '{2}{G}',
		t: 'Enchantment',
		f: ['premodern', 'legacy']
	},
	{
		o: '7',
		n: 'Warmth',
		norm: 'warmth',
		m: '{1}{W}',
		t: 'Enchantment',
		f: ['premodern', 'legacy']
	},
	{
		o: '8',
		n: 'Hydroblast',
		norm: 'hydroblast',
		m: '{U}',
		t: 'Instant',
		f: ['premodern', 'legacy']
	},
	{
		o: '9',
		n: "Tormod's Crypt",
		norm: 'tormodscrypt',
		m: '{0}',
		t: 'Artifact',
		f: ['premodern', 'legacy']
	},
	{
		o: '10',
		n: 'Seal of Cleansing',
		norm: 'sealofcleansing',
		m: '{1}{W}',
		t: 'Enchantment',
		f: ['premodern', 'legacy']
	},
	{
		o: '11',
		n: 'Parallax Wave',
		norm: 'parallaxwave',
		m: '{2}{W}{W}',
		t: 'Enchantment',
		f: ['premodern', 'legacy']
	},
	{
		o: '12',
		n: 'Armageddon',
		norm: 'armageddon',
		m: '{3}{W}',
		t: 'Sorcery',
		f: ['premodern', 'legacy']
	},
	{
		o: '13',
		n: 'Pernicious Deed',
		norm: 'perniciousdeed',
		m: '{1}{B}{G}',
		t: 'Enchantment',
		f: ['premodern', 'legacy']
	}
];

interface MatchupScenario {
	gameWinRate: number;
	onPlayRatio: number;
	inclusionDeltas: MatchupDiagnosis['inclusion_deltas'];
	nemesisDeltas: MatchupDiagnosis['nemesis_deltas'];
	history: MatchRecord[];
}

function buildScenarioMap(pilotSlug: string): Record<string, MatchupScenario> {
	return {
		replenish: {
			gameWinRate: 0.45,
			onPlayRatio: 0.6,
			inclusionDeltas: [
				{
					type: 'package',
					cards: ['Humility', 'Seal of Cleansing', 'Wrath of God', 'Disenchant'],
					label: 'Package: +2 Seal of Cleansing (SB), -2 Disenchant (SB)',
					confounded: true,
					with_cohort: { wins: 3, total: 5, win_rate: 0.6 },
					without_cohort: { wins: 2, total: 7, win_rate: 0.2857 },
					delta_inclusion: 0.3143
				}
			],
			nemesisDeltas: [
				{
					card_name: 'City of Solitude',
					seen_cohort: { wins: 1, total: 6, win_rate: 0.1667 },
					unseen_cohort: { wins: 4, total: 6, win_rate: 0.6667 },
					delta_nemesis: -0.5
				}
			],
			history: [
				{
					match_id: 'demo-m-rep-1',
					client_id: 'demo-c-rep-1',
					format_id: 'premodern',
					pilot_archetype_slug: pilotSlug,
					pilot_decklist_id: 'demo_dl_landstill_v14',
					opponent_archetype_slug: 'replenish',
					games_won: 2,
					games_lost: 1,
					draws: 0,
					on_play_g1: true,
					event_type: 'paper_major',
					event_name: 'LobsterCon 2026 Main Event',
					tournament_id: 'demo-trn-lobstercon',
					round_number: 4,
					observed_opponent_cards: [
						{ name: 'Parallax Wave', game_seen: 'both' },
						{ name: 'City of Solitude', game_seen: 'postboard' }
					],
					pilot_notable_cards: [],
					notes:
						'Staged Seal of Cleansing for Parallax Wave and kept Counterspell strictly for Replenish.',
					played_utc: '2026-11-29T14:40:00Z'
				},
				{
					match_id: 'demo-m-rep-2',
					client_id: 'demo-c-rep-2',
					format_id: 'premodern',
					pilot_archetype_slug: pilotSlug,
					pilot_decklist_id: 'demo_dl_landstill_v14',
					opponent_archetype_slug: 'replenish',
					games_won: 1,
					games_lost: 2,
					draws: 0,
					on_play_g1: false,
					event_type: 'league',
					event_name: 'MTGO Premodern Testing',
					tournament_id: null,
					observed_opponent_cards: [
						{ name: 'Attunement', game_seen: 'g1' },
						{ name: 'City of Solitude', game_seen: 'postboard' }
					],
					pilot_notable_cards: [{ name: 'Annul', game_seen: 'postboard' }],
					notes:
						'Annul stopped turn-3 Attunement in G2; tapped too low for Fact or Fiction in G3 and let City of Solitude resolve.',
					played_utc: '2026-11-25T20:10:00Z'
				}
			]
		},
		stiflenought: {
			gameWinRate: 0.641,
			onPlayRatio: 0.545,
			inclusionDeltas: [
				{
					type: 'package',
					cards: ['Humility', 'Seal of Cleansing'],
					label: 'Package: +2 Humility, -2 Wrath of God',
					confounded: true,
					with_cohort: { wins: 7, total: 9, win_rate: 0.7778 },
					without_cohort: { wins: 4, total: 7, win_rate: 0.5714 },
					delta_inclusion: 0.2064
				}
			],
			nemesisDeltas: [
				{
					card_name: 'Stifle',
					seen_cohort: { wins: 8, total: 13, win_rate: 0.6154 },
					unseen_cohort: { wins: 3, total: 3, win_rate: 1.0 },
					delta_nemesis: -0.3846
				}
			],
			history: [
				{
					match_id: 'demo-m-sn-1',
					client_id: 'demo-c-sn-1',
					format_id: 'premodern',
					pilot_archetype_slug: pilotSlug,
					pilot_decklist_id: 'demo_dl_landstill_v14',
					opponent_archetype_slug: 'stiflenought',
					games_won: 2,
					games_lost: 0,
					draws: 0,
					on_play_g1: false,
					event_type: 'paper_major',
					event_name: 'LobsterCon 2026 Main Event',
					tournament_id: 'demo-trn-lobstercon',
					round_number: 1,
					observed_opponent_cards: [
						{ name: 'Phyrexian Dreadnought', game_seen: 'both' },
						{ name: 'Stifle', game_seen: 'both' }
					],
					pilot_notable_cards: [],
					notes:
						'Held Swords to Plowshares and Annul for turn-2 Dreadnought; Humility locked G2 board completely.',
					played_utc: '2026-11-29T10:15:00Z'
				},
				{
					match_id: 'demo-m-sn-2',
					client_id: 'demo-c-sn-2',
					format_id: 'premodern',
					pilot_archetype_slug: pilotSlug,
					pilot_decklist_id: 'demo_dl_landstill_v14',
					opponent_archetype_slug: 'stiflenought',
					games_won: 2,
					games_lost: 1,
					draws: 0,
					on_play_g1: true,
					event_type: 'paper_local',
					event_name: 'New England Premodern Monthly',
					tournament_id: 'demo-trn-monthly',
					round_number: 1,
					observed_opponent_cards: [{ name: 'Vision Charm', game_seen: 'both' }],
					pilot_notable_cards: [{ name: 'Powder Keg', game_seen: 'both' }],
					notes:
						'Played around Stifle on Flooded Strand in G2; Powder Keg on 1 cleared phased-in 12/12 in G3.',
					played_utc: '2026-11-22T11:30:00Z'
				}
			]
		},
		sligh: {
			gameWinRate: 0.5588,
			onPlayRatio: 0.625,
			inclusionDeltas: [],
			nemesisDeltas: [
				{
					card_name: 'Sulfuric Vortex',
					seen_cohort: { wins: 3, total: 7, win_rate: 0.4286 },
					unseen_cohort: { wins: 5, total: 7, win_rate: 0.7143 },
					delta_nemesis: -0.2857
				}
			],
			history: [
				{
					match_id: 'demo-m-sl-1',
					client_id: 'demo-c-sl-1',
					format_id: 'premodern',
					pilot_archetype_slug: pilotSlug,
					pilot_decklist_id: 'demo_dl_landstill_v14',
					opponent_archetype_slug: 'sligh',
					games_won: 2,
					games_lost: 1,
					draws: 0,
					on_play_g1: true,
					event_type: 'paper_major',
					event_name: 'LobsterCon 2026 Main Event',
					tournament_id: 'demo-trn-lobstercon',
					round_number: 2,
					observed_opponent_cards: [
						{ name: 'Sulfuric Vortex', game_seen: 'both' },
						{ name: 'Pyroblast', game_seen: 'postboard' }
					],
					pilot_notable_cards: [],
					notes:
						'Turn-2 Warmth stabilized at 14 life; saved Seal of Cleansing exclusively for Sulfuric Vortex.',
					played_utc: '2026-11-29T11:50:00Z'
				}
			]
		},
		elves: {
			gameWinRate: 0.5,
			onPlayRatio: 0.667,
			inclusionDeltas: [],
			nemesisDeltas: [
				{
					card_name: "Gaea's Cradle",
					seen_cohort: { wins: 1, total: 4, win_rate: 0.25 },
					unseen_cohort: { wins: 2, total: 2, win_rate: 1.0 },
					delta_nemesis: -0.75
				}
			],
			history: [
				{
					match_id: 'demo-m-el-1',
					client_id: 'demo-c-el-1',
					format_id: 'premodern',
					pilot_archetype_slug: pilotSlug,
					pilot_decklist_id: 'demo_dl_landstill_v14',
					opponent_archetype_slug: 'elves',
					games_won: 2,
					games_lost: 1,
					draws: 0,
					on_play_g1: true,
					event_type: 'paper_local',
					event_name: 'New England Premodern Monthly',
					tournament_id: 'demo-trn-monthly',
					round_number: 2,
					observed_opponent_cards: [
						{ name: "Gaea's Cradle", game_seen: 'both' },
						{ name: 'Naturalize', game_seen: 'postboard' }
					],
					pilot_notable_cards: [],
					notes:
						'Wasteland hit turn-3 Gaea’s Cradle, then Wrath cleared Priest of Titania + Llanowar Elves before Humility closed.',
					played_utc: '2026-11-22T13:15:00Z'
				}
			]
		},
		terrageddon: {
			gameWinRate: 0.3529,
			onPlayRatio: 0.5,
			inclusionDeltas: [],
			nemesisDeltas: [
				{
					card_name: 'Armageddon',
					seen_cohort: { wins: 1, total: 6, win_rate: 0.1667 },
					unseen_cohort: { wins: 1, total: 1, win_rate: 1.0 },
					delta_nemesis: -0.8333
				}
			],
			history: [
				{
					match_id: 'demo-m-tg-1',
					client_id: 'demo-c-tg-1',
					format_id: 'premodern',
					pilot_archetype_slug: pilotSlug,
					pilot_decklist_id: 'demo_dl_landstill_v14',
					opponent_archetype_slug: 'terrageddon',
					games_won: 0,
					games_lost: 2,
					draws: 0,
					on_play_g1: false,
					event_type: 'paper_major',
					event_name: 'LobsterCon 2026 Main Event',
					tournament_id: 'demo-trn-lobstercon',
					round_number: 3,
					observed_opponent_cards: [
						{ name: 'Armageddon', game_seen: 'both' },
						{ name: 'Terravore', game_seen: 'both' }
					],
					pilot_notable_cards: [],
					notes:
						'Mox Diamond + Wasteland kept me off 4 mana; couldn’t hold Counterspell up for turn-3 Armageddon.',
					played_utc: '2026-11-29T13:15:00Z'
				}
			]
		},
		'the-rock': {
			gameWinRate: 0.6667,
			onPlayRatio: 0.667,
			inclusionDeltas: [],
			nemesisDeltas: [],
			history: [
				{
					match_id: 'demo-m-rk-1',
					client_id: 'demo-c-rk-1',
					format_id: 'premodern',
					pilot_archetype_slug: pilotSlug,
					pilot_decklist_id: 'demo_dl_landstill_v14',
					opponent_archetype_slug: 'the-rock',
					games_won: 2,
					games_lost: 0,
					draws: 0,
					on_play_g1: true,
					event_type: 'paper_local',
					event_name: 'New England Premodern Monthly',
					tournament_id: 'demo-trn-monthly',
					round_number: 3,
					observed_opponent_cards: [
						{ name: 'Pernicious Deed', game_seen: 'both' },
						{ name: 'Ravenous Baloth', game_seen: 'g1' }
					],
					pilot_notable_cards: [
						{ name: 'Seal of Cleansing', game_seen: 'postboard' },
						{ name: 'Decree of Justice', game_seen: 'both' }
					],
					notes:
						'Annul and Seal of Cleansing kept Pernicious Deed off the board, then EOT cycled Decree of Justice closed cleanly.',
					played_utc: '2026-11-22T14:45:00Z'
				}
			]
		},
		landstill: {
			gameWinRate: 0.5294,
			onPlayRatio: 0.667,
			inclusionDeltas: [],
			nemesisDeltas: [],
			history: [
				{
					match_id: 'demo-m-ls-1',
					client_id: 'demo-c-ls-1',
					format_id: 'premodern',
					pilot_archetype_slug: pilotSlug,
					pilot_decklist_id: 'demo_dl_landstill_v14',
					opponent_archetype_slug: 'landstill',
					games_won: 1,
					games_lost: 1,
					draws: 1,
					on_play_g1: true,
					event_type: 'paper_local',
					event_name: 'New England Premodern Monthly',
					tournament_id: 'demo-trn-monthly',
					round_number: 4,
					observed_opponent_cards: [{ name: 'Decree of Justice', game_seen: 'both' }],
					pilot_notable_cards: [{ name: 'Dust Bowl', game_seen: 'both' }],
					notes:
						'Patient Dust Bowl sequencing won G1; G3 went to turns after Annul and Seal of Cleansing traded over Mishra’s Factory.',
					played_utc: '2026-11-22T16:10:00Z'
				}
			]
		}
	};
}

export function buildDemoMatrixForTournament(
	tournamentId: string | null,
	matches: MatchRecord[],
	smoothed = false,
	format: ActiveFormatId | string = 'premodern'
): MatrixResponse {
	const baseMatrix = getDemoMatrix(format);
	if (!tournamentId) {
		if (!smoothed) {
			return { ...baseMatrix, smoothed: false };
		}
		const colBySlug = new Map(baseMatrix.columns.map((c) => [c.archetype_slug, c]));
		const nextRows = baseMatrix.rows.map((row) => {
			const nextCells: MatrixResponse['rows'][number]['cells'] = {};
			let covered = 0;
			let weighted = 0;
			for (const [slug, cell] of Object.entries(row.cells)) {
				const displayWr = cell.smoothed_wr ?? cell.display_wr;
				const deltaPilot =
					displayWr !== null && cell.community_wr !== null
						? Number((displayWr - cell.community_wr).toFixed(4))
						: cell.delta_pilot;
				const deltaStatus =
					cell.total === 0 || deltaPilot === null
						? 'insufficient_data'
						: deltaPilot <= -0.05
							? 'leak'
							: deltaPilot >= 0.05
								? 'edge'
								: 'neutral';
				nextCells[slug] = {
					...cell,
					display_wr: displayWr,
					delta_pilot: deltaPilot,
					delta_status: deltaStatus
				};
				if (cell.total > 0 && displayWr !== null) {
					const share = colBySlug.get(slug)?.meta_share_pct ?? 0;
					covered += share;
					weighted += share * displayWr;
				}
			}
			const pField = covered > 0 ? Number((weighted / covered).toFixed(4)) : row.summary.p_field;
			const rawWr = row.summary.raw_win_rate;
			return {
				...row,
				summary: {
					...row.summary,
					p_field: pField,
					execution_spread:
						pField !== null && rawWr !== null ? Number((pField - rawWr).toFixed(4)) : null
				},
				cells: nextCells
			};
		});
		const firstKpis = nextRows[0]?.summary ?? baseMatrix.kpis;
		return {
			...baseMatrix,
			smoothed: true,
			kpis: firstKpis,
			rows: nextRows
		};
	}

	const filtered = matches.filter((m) => m.tournament_id === tournamentId);
	const colBySlug = new Map(baseMatrix.columns.map((c) => [c.archetype_slug, c]));
	const baseRow = baseMatrix.rows[0];
	const newCells: MatrixResponse['rows'][number]['cells'] = {};

	let totalWins = 0;
	let totalLosses = 0;
	let totalDraws = 0;

	for (const col of baseMatrix.columns) {
		const slug = col.archetype_slug;
		const sub = filtered.filter((m) => m.opponent_archetype_slug === slug);
		let wins = 0;
		let losses = 0;
		let draws = 0;
		for (const m of sub) {
			const out = matchOutcome(m.games_won, m.games_lost, m.draws);
			if (out === 'win') wins += 1;
			else if (out === 'loss') losses += 1;
			else draws += 1;
		}
		totalWins += wins;
		totalLosses += losses;
		totalDraws += draws;

		const total = wins + losses + draws;
		const baseCell = baseRow.cells[slug];
		const rawWr = total > 0 ? Number((wins / total).toFixed(4)) : null;
		const smoothedWr = total > 0 ? Number(bayesianWinRate(wins, total).toFixed(4)) : null;
		const displayWr = smoothed ? smoothedWr : rawWr;
		const commWr = baseCell?.community_wr ?? null;
		const deltaPilot =
			displayWr !== null && commWr !== null ? Number((displayWr - commWr).toFixed(4)) : null;

		newCells[slug] = {
			wins,
			losses,
			draws,
			total,
			raw_wr: rawWr,
			smoothed_wr: smoothedWr,
			display_wr: displayWr,
			confidence_tier: sampleConfidenceTier(total),
			community_wins: baseCell?.community_wins ?? 0,
			community_losses: baseCell?.community_losses ?? 0,
			community_total: baseCell?.community_total ?? 0,
			community_wr: commWr,
			delta_pilot: deltaPilot,
			delta_status:
				total === 0 || deltaPilot === null
					? 'insufficient_data'
					: deltaPilot <= -0.05
						? 'leak'
						: deltaPilot >= 0.05
							? 'edge'
							: 'neutral'
		};
	}

	const grandTotal = totalWins + totalLosses + totalDraws;
	const rawWinRate = grandTotal > 0 ? Number((totalWins / grandTotal).toFixed(4)) : null;
	let coveredShare = 0;
	let weightedSum = 0;
	for (const col of baseMatrix.columns) {
		const cell = newCells[col.archetype_slug];
		if (cell && cell.total > 0 && cell.display_wr !== null) {
			const cMeta = colBySlug.get(col.archetype_slug)?.meta_share_pct ?? col.meta_share_pct;
			coveredShare += cMeta;
			weightedSum += cMeta * cell.display_wr;
		}
	}
	const pField = coveredShare > 0 ? Number((weightedSum / coveredShare).toFixed(4)) : null;
	const summary = {
		p_field: pField,
		raw_win_rate: rawWinRate,
		field_coverage_pct: Number(coveredShare.toFixed(1)),
		uncovered_field_pct: Number(Math.max(0, 100 - coveredShare).toFixed(1)),
		execution_spread:
			pField !== null && rawWinRate !== null ? Number((pField - rawWinRate).toFixed(4)) : null,
		total_matches: grandTotal,
		record: { wins: totalWins, losses: totalLosses, draws: totalDraws }
	};

	return {
		...baseMatrix,
		smoothed,
		kpis: summary,
		rows: [
			{
				...baseRow,
				summary,
				cells: newCells
			}
		]
	};
}

export function buildDemoMatrixForMajorEvent(
	majorEventId: string,
	smoothed = false,
	scope: MatrixResponse['scope'] = 'community',
	format: ActiveFormatId | string = 'premodern'
): MatrixResponse {
	const me =
		DEMO_MAJOR_EVENTS.find((e) => e.major_event_id === majorEventId) ??
		DEMO_MAJOR_EVENTS.find((e) => e.format_id === format) ??
		DEMO_MAJOR_EVENTS[0];
	if (me.format_id === 'legacy' || format === 'legacy') {
		const baseLegacy = buildDemoMatrixForTournament(
			'demo-trn-ew-legacy',
			DEMO_MATCHES_LEGACY,
			smoothed,
			'legacy'
		);
		const oppBreakdown = baseLegacy.columns
			.map((col) => {
				const count = baseLegacy.rows[0]?.cells[col.archetype_slug]?.total ?? 0;
				return {
					archetype_slug: col.archetype_slug,
					canonical_name: col.canonical_name,
					macro_archetype: col.macro_archetype,
					count,
					share_pct:
						baseLegacy.kpis.total_matches > 0
							? Number(((count / baseLegacy.kpis.total_matches) * 100).toFixed(1))
							: 0
				};
			})
			.filter((e) => e.count > 0)
			.sort((a, b) => b.count - a.count);
		return {
			...baseLegacy,
			scope,
			major_event_id: me.major_event_id,
			room_meta: {
				major_event_id: me.major_event_id,
				name: me.name,
				event_date: me.event_date,
				location: me.location,
				total_matches: baseLegacy.kpis.total_matches,
				unique_pilots: 3,
				opponent_breakdown: oppBreakdown
			}
		};
	}
	const basePersonal = buildDemoMatrixForTournament('demo-trn-lobstercon', DEMO_MATCHES, smoothed);
	const cols = DEMO_MATRIX.columns;

	type CrewCellSeed = { w: number; l: number; d?: number };
	const crewRowsSeed: Array<{
		slug: string;
		name: string;
		macro: 'aggro' | 'control' | 'combo';
		versionLabel: string | null;
		crew: Record<string, CrewCellSeed>;
	}> = [
		{
			slug: 'landstill',
			name: 'Landstill',
			macro: 'control',
			versionLabel: 'UW Landstill v1.4',
			crew: {
				replenish: { w: 2, l: 2 },
				stiflenought: { w: 4, l: 1 },
				sligh: { w: 2, l: 1 },
				elves: { w: 2, l: 0 },
				terrageddon: { w: 1, l: 2 },
				'the-rock': { w: 1, l: 1 }
			}
		},
		{
			slug: 'stiflenought',
			name: 'Stiflenought',
			macro: 'combo',
			versionLabel: null,
			crew: {
				replenish: { w: 3, l: 1 },
				stiflenought: { w: 1, l: 1 },
				sligh: { w: 2, l: 2 },
				terrageddon: { w: 1, l: 1 },
				landstill: { w: 0, l: 2 }
			}
		},
		{
			slug: 'the-rock',
			name: 'The Rock',
			macro: 'control',
			versionLabel: null,
			crew: {
				replenish: { w: 1, l: 2 },
				sligh: { w: 3, l: 0 },
				elves: { w: 2, l: 1 },
				terrageddon: { w: 2, l: 1 },
				landstill: { w: 1, l: 1 }
			}
		}
	];

	const colShare = new Map(cols.map((c) => [c.archetype_slug, c.meta_share_pct]));
	const personalRow0 = basePersonal.rows[0];
	const oppCounts = new Map<string, number>();

	const builtRows: MatrixResponse['rows'] = crewRowsSeed.map((seed) => {
		const cells: MatrixResponse['rows'][number]['cells'] = {};
		let covered = 0;
		let wSum = 0;
		let totW = 0;
		let totL = 0;
		let totD = 0;

		for (const col of cols) {
			const slug = col.archetype_slug;
			const cs = seed.crew[slug] ?? { w: 0, l: 0, d: 0 };
			const cW = cs.w;
			const cL = cs.l;
			const cD = cs.d ?? 0;
			const cTot = cW + cL + cD;
			if (cTot > 0) {
				oppCounts.set(slug, (oppCounts.get(slug) ?? 0) + cTot);
			}
			const cRaw = cTot > 0 ? Number((cW / cTot).toFixed(4)) : null;
			const cSmooth = cTot > 0 ? Number(bayesianWinRate(cW, cTot).toFixed(4)) : null;
			const cDisplay = smoothed ? cSmooth : cRaw;

			const pCell = seed.slug === 'landstill' ? personalRow0?.cells[slug] : undefined;
			const pW = pCell?.wins ?? 0;
			const pL = pCell?.losses ?? 0;
			const pD = pCell?.draws ?? 0;
			const pTot = pCell?.total ?? 0;
			const pDisplay = pCell?.display_wr ?? null;

			const deltaPilot =
				pDisplay !== null && cDisplay !== null ? Number((pDisplay - cDisplay).toFixed(4)) : null;

			const activeW = scope === 'community' ? cW : pW;
			const activeL = scope === 'community' ? cL : pL;
			const activeD = scope === 'community' ? cD : pD;
			const activeTot = scope === 'community' ? cTot : pTot;
			const activeDisplay = scope === 'community' ? cDisplay : pDisplay;

			totW += activeW;
			totL += activeL;
			totD += activeD;
			if (activeTot > 0 && activeDisplay !== null) {
				const share = colShare.get(slug) ?? col.meta_share_pct;
				covered += share;
				wSum += share * activeDisplay;
			}

			cells[slug] = {
				wins: pW,
				losses: pL,
				draws: pD,
				total: pTot,
				raw_wr: pCell?.raw_wr ?? null,
				smoothed_wr: pCell?.smoothed_wr ?? null,
				display_wr: pDisplay,
				confidence_tier: sampleConfidenceTier(pTot),
				community_wins: cW,
				community_losses: cL,
				community_total: cTot,
				community_wr: cDisplay,
				delta_pilot: deltaPilot,
				delta_status:
					pTot === 0 || deltaPilot === null
						? 'insufficient_data'
						: deltaPilot <= -0.05
							? 'leak'
							: deltaPilot >= 0.05
								? 'edge'
								: 'neutral'
			};
		}

		const grandTot = totW + totL + totD;
		const pField = covered > 0 ? Number((wSum / covered).toFixed(4)) : null;
		const rawWr = grandTot > 0 ? Number((totW / grandTot).toFixed(4)) : null;

		return {
			pilot_archetype_slug: seed.slug,
			canonical_name: seed.name,
			macro_archetype: seed.macro,
			active_decklist_id: seed.slug === 'landstill' ? 'demo_dl_landstill_v14' : null,
			active_version_label: seed.versionLabel,
			summary: {
				p_field: pField,
				raw_win_rate: rawWr,
				field_coverage_pct: Number(covered.toFixed(1)),
				uncovered_field_pct: Number(Math.max(0, 100 - covered).toFixed(1)),
				execution_spread:
					pField !== null && rawWr !== null ? Number((pField - rawWr).toFixed(4)) : null,
				total_matches: grandTot,
				record: { wins: totW, losses: totL, draws: totD }
			},
			cells
		};
	});

	const totalRoomMatches = Array.from(oppCounts.values()).reduce((a, b) => a + b, 0);
	const oppBreakdown = cols
		.map((col) => {
			const count = oppCounts.get(col.archetype_slug) ?? 0;
			return {
				archetype_slug: col.archetype_slug,
				canonical_name: col.canonical_name,
				macro_archetype: col.macro_archetype,
				count,
				share_pct: totalRoomMatches > 0 ? Number(((count / totalRoomMatches) * 100).toFixed(1)) : 0
			};
		})
		.filter((e) => e.count > 0)
		.sort((a, b) => b.count - a.count);

	const aggSummary =
		scope === 'community'
			? (() => {
					const w = builtRows.reduce((s, r) => s + r.summary.record.wins, 0);
					const l = builtRows.reduce((s, r) => s + r.summary.record.losses, 0);
					const d = builtRows.reduce((s, r) => s + r.summary.record.draws, 0);
					const t = w + l + d;
					return {
						...builtRows[0].summary,
						raw_win_rate: t > 0 ? Number((w / t).toFixed(4)) : null,
						total_matches: t,
						record: { wins: w, losses: l, draws: d }
					};
				})()
			: basePersonal.kpis;

	return {
		...DEMO_MATRIX,
		scope,
		smoothed,
		major_event_id: me.major_event_id,
		room_meta: {
			major_event_id: me.major_event_id,
			name: me.name,
			event_date: me.event_date,
			location: me.location,
			total_matches: totalRoomMatches,
			unique_pilots: 5,
			opponent_breakdown: oppBreakdown
		},
		kpis: aggSummary,
		rows: scope === 'community' ? builtRows : builtRows.slice(0, 1)
	};
}

export function buildDemoDiagnosis(
	pilotSlug: string,
	oppSlug: string,
	format: ActiveFormatId | string = 'premodern'
): MatchupDiagnosis {
	if (format === 'legacy') {
		return buildLegacyDemoDiagnosis(pilotSlug, oppSlug);
	}
	const cell = DEMO_MATRIX.rows[0]?.cells[oppSlug];
	const oppMeta = DEMO_METAGAME.entries.find((e) => e.archetype_slug === oppSlug);
	const wins = cell?.wins ?? 0;
	const losses = cell?.losses ?? 0;
	const draws = cell?.draws ?? 0;
	const total = cell?.total ?? 0;

	const scenario = buildScenarioMap(pilotSlug)[oppSlug];
	const onPlayTotal = Math.ceil(total / 2);
	const onDrawTotal = Math.max(0, total - onPlayTotal);
	const onPlayWins = Math.min(onPlayTotal, Math.round(wins * (scenario?.onPlayRatio ?? 0.55)));
	const onDrawWins = Math.min(onDrawTotal, Math.max(0, wins - onPlayWins));
	const onPlayWr = onPlayTotal > 0 ? Number((onPlayWins / onPlayTotal).toFixed(4)) : null;
	const onDrawWr = onDrawTotal > 0 ? Number((onDrawWins / onDrawTotal).toFixed(4)) : null;
	const twoZero = Math.floor(wins / 2);
	const twoOne = Math.max(0, wins - twoZero);
	const gameWinRate = scenario?.gameWinRate ?? cell?.raw_wr ?? 0.5;
	const conversionRatio =
		cell?.raw_wr && gameWinRate > 0 ? Number((cell.raw_wr / gameWinRate).toFixed(2)) : null;

	const activeDemoList = DEMO_DECKLISTS.find(
		(d) => d.format_id === 'premodern' && d.archetype_slug === pilotSlug && d.is_active
	);
	const rawSbPlan = activeDemoList?.sideboard_plans?.[oppSlug];
	const demoSideboardPlan =
		activeDemoList && rawSbPlan
			? {
					decklist_id: activeDemoList.decklist_id,
					version_label: activeDemoList.version_label,
					in: rawSbPlan.in || {},
					out: rawSbPlan.out || {},
					notes: rawSbPlan.notes || ''
				}
			: null;

	return {
		format: 'premodern',
		pilot_archetype: { slug: pilotSlug, canonical_name: 'Landstill', macro_archetype: 'control' },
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
		inclusion_deltas: scenario?.inclusionDeltas ?? [],
		nemesis_deltas: scenario?.nemesisDeltas ?? [],
		sideboard_plan: demoSideboardPlan,
		match_history: scenario?.history ?? []
	};
}
