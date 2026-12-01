import type {
	CompactCard,
	MatchupDiagnosis,
	MatrixResponse,
	MetagameSnapshot,
	PilotDecklist
} from '$lib/types/lattice';

export const DEMO_METAGAME: MetagameSnapshot = {
	format: 'premodern',
	timeframe: 'last_2_months',
	source: 'mtgtop8',
	total_decks_sampled: 312,
	scraped_utc: '2026-11-30T06:02:00Z',
	macro_breakdown: { aggro: 38.4, control: 31.2, combo: 30.4 },
	entries: [
		{
			archetype_slug: 'replenish',
			canonical_name: 'Replenish',
			macro_archetype: 'combo',
			meta_share_pct: 12.4,
			deck_count: 39,
			card_inclusions: [
				{
					card: 'Replenish',
					inclusion_pct: 100,
					avg_copies: 4,
					main_avg: 4,
					side_avg: 0,
					sample_size: 39
				},
				{
					card: 'Parallax Wave',
					inclusion_pct: 100,
					avg_copies: 4,
					main_avg: 4,
					side_avg: 0,
					sample_size: 39
				},
				{
					card: 'Attunement',
					inclusion_pct: 94.9,
					avg_copies: 4,
					main_avg: 3.8,
					side_avg: 0,
					sample_size: 39
				},
				{
					card: 'City of Solitude',
					inclusion_pct: 61.5,
					avg_copies: 2.1,
					main_avg: 0,
					side_avg: 1.3,
					sample_size: 39
				}
			]
		},
		{
			archetype_slug: 'stiflenought',
			canonical_name: 'Stiflenought',
			macro_archetype: 'combo',
			meta_share_pct: 10.8,
			deck_count: 34,
			card_inclusions: [
				{
					card: 'Phyrexian Dreadnought',
					inclusion_pct: 100,
					avg_copies: 4,
					main_avg: 4,
					side_avg: 0,
					sample_size: 34
				},
				{
					card: 'Stifle',
					inclusion_pct: 100,
					avg_copies: 4,
					main_avg: 4,
					side_avg: 0,
					sample_size: 34
				},
				{
					card: 'Vision Charm',
					inclusion_pct: 82.4,
					avg_copies: 3.2,
					main_avg: 2.6,
					side_avg: 0,
					sample_size: 34
				}
			]
		},
		{
			archetype_slug: 'sligh',
			canonical_name: 'Sligh / Burn',
			macro_archetype: 'aggro',
			meta_share_pct: 9.1,
			deck_count: 28,
			card_inclusions: [
				{
					card: 'Lightning Bolt',
					inclusion_pct: 100,
					avg_copies: 4,
					main_avg: 4,
					side_avg: 0,
					sample_size: 28
				},
				{
					card: 'Sulfuric Vortex',
					inclusion_pct: 78.6,
					avg_copies: 2.5,
					main_avg: 1.2,
					side_avg: 0.8,
					sample_size: 28
				},
				{
					card: 'Pyroblast',
					inclusion_pct: 85.7,
					avg_copies: 2.8,
					main_avg: 0,
					side_avg: 2.4,
					sample_size: 28
				}
			]
		},
		{
			archetype_slug: 'elves',
			canonical_name: 'Elves',
			macro_archetype: 'combo',
			meta_share_pct: 8.2,
			deck_count: 26,
			card_inclusions: [
				{
					card: 'Llanowar Elves',
					inclusion_pct: 100,
					avg_copies: 4,
					main_avg: 4,
					side_avg: 0,
					sample_size: 26
				},
				{
					card: "Gaea's Cradle",
					inclusion_pct: 96.2,
					avg_copies: 3.8,
					main_avg: 3.7,
					side_avg: 0,
					sample_size: 26
				}
			]
		},
		{
			archetype_slug: 'terrageddon',
			canonical_name: 'Terrageddon',
			macro_archetype: 'aggro',
			meta_share_pct: 7.6,
			deck_count: 24,
			card_inclusions: [
				{
					card: 'Terravore',
					inclusion_pct: 100,
					avg_copies: 4,
					main_avg: 4,
					side_avg: 0,
					sample_size: 24
				},
				{
					card: 'Armageddon',
					inclusion_pct: 95.8,
					avg_copies: 3.6,
					main_avg: 3.5,
					side_avg: 0,
					sample_size: 24
				}
			]
		},
		{
			archetype_slug: 'the-rock',
			canonical_name: 'The Rock',
			macro_archetype: 'control',
			meta_share_pct: 6.5,
			deck_count: 20,
			card_inclusions: [
				{
					card: 'Pernicious Deed',
					inclusion_pct: 100,
					avg_copies: 3.8,
					main_avg: 3.8,
					side_avg: 0,
					sample_size: 20
				},
				{
					card: 'Cabal Therapy',
					inclusion_pct: 95.0,
					avg_copies: 3.9,
					main_avg: 3.7,
					side_avg: 0,
					sample_size: 20
				}
			]
		},
		{
			archetype_slug: 'landstill',
			canonical_name: 'Landstill',
			macro_archetype: 'control',
			meta_share_pct: 6.2,
			deck_count: 19,
			card_inclusions: [
				{
					card: 'Standstill',
					inclusion_pct: 100,
					avg_copies: 4,
					main_avg: 4,
					side_avg: 0,
					sample_size: 19
				},
				{
					card: 'Swords to Plowshares',
					inclusion_pct: 94.7,
					avg_copies: 4,
					main_avg: 3.8,
					side_avg: 0,
					sample_size: 19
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
		p_field: 0.584,
		raw_win_rate: 0.569,
		field_coverage_pct: 60.8,
		uncovered_field_pct: 39.2,
		execution_spread: 0.015,
		total_matches: 58,
		record: { wins: 33, losses: 24, draws: 1 }
	},
	columns: [
		{
			archetype_slug: 'replenish',
			canonical_name: 'Replenish',
			macro_archetype: 'combo',
			meta_share_pct: 12.4
		},
		{
			archetype_slug: 'stiflenought',
			canonical_name: 'Stiflenought',
			macro_archetype: 'combo',
			meta_share_pct: 10.8
		},
		{
			archetype_slug: 'sligh',
			canonical_name: 'Sligh / Burn',
			macro_archetype: 'aggro',
			meta_share_pct: 9.1
		},
		{
			archetype_slug: 'elves',
			canonical_name: 'Elves',
			macro_archetype: 'combo',
			meta_share_pct: 8.2
		},
		{
			archetype_slug: 'terrageddon',
			canonical_name: 'Terrageddon',
			macro_archetype: 'aggro',
			meta_share_pct: 7.6
		},
		{
			archetype_slug: 'the-rock',
			canonical_name: 'The Rock',
			macro_archetype: 'control',
			meta_share_pct: 6.5
		},
		{
			archetype_slug: 'landstill',
			canonical_name: 'Landstill',
			macro_archetype: 'control',
			meta_share_pct: 6.2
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
				p_field: 0.584,
				raw_win_rate: 0.569,
				field_coverage_pct: 60.8,
				uncovered_field_pct: 39.2,
				execution_spread: 0.015,
				total_matches: 58,
				record: { wins: 33, losses: 24, draws: 1 }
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
					community_wins: 42,
					community_losses: 46,
					community_total: 88,
					community_wr: 0.4773,
					delta_pilot: -0.0606,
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
					community_wins: 56,
					community_losses: 44,
					community_total: 100,
					community_wr: 0.56,
					delta_pilot: 0.1275,
					delta_status: 'edge'
				},
				sligh: {
					wins: 9,
					losses: 5,
					draws: 0,
					total: 14,
					raw_wr: 0.6429,
					smoothed_wr: 0.6111,
					display_wr: 0.6429,
					confidence_tier: 'medium',
					community_wins: 48,
					community_losses: 32,
					community_total: 80,
					community_wr: 0.6,
					delta_pilot: 0.0429,
					delta_status: 'neutral'
				},
				elves: {
					wins: 2,
					losses: 2,
					draws: 0,
					total: 4,
					raw_wr: 0.5,
					smoothed_wr: 0.5,
					display_wr: 0.5,
					confidence_tier: 'low',
					community_wins: 30,
					community_losses: 34,
					community_total: 64,
					community_wr: 0.4688,
					delta_pilot: 0.0312,
					delta_status: 'neutral'
				},
				terrageddon: {
					wins: 2,
					losses: 2,
					draws: 0,
					total: 4,
					raw_wr: 0.5,
					smoothed_wr: 0.5,
					display_wr: 0.5,
					confidence_tier: 'low',
					community_wins: 22,
					community_losses: 34,
					community_total: 56,
					community_wr: 0.3929,
					delta_pilot: 0.1071,
					delta_status: 'edge'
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
					community_wins: 39,
					community_losses: 26,
					community_total: 65,
					community_wr: 0.6,
					delta_pilot: 0.15,
					delta_status: 'edge'
				},
				landstill: {
					wins: 1,
					losses: 2,
					draws: 1,
					total: 4,
					raw_wr: 0.25,
					smoothed_wr: 0.375,
					display_wr: 0.25,
					confidence_tier: 'low',
					community_wins: 25,
					community_losses: 25,
					community_total: 50,
					community_wr: 0.5,
					delta_pilot: -0.25,
					delta_status: 'leak'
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
		maindeck: {
			'Swords to Plowshares': 4,
			Standstill: 4,
			Counterspell: 4,
			'Fact or Fiction': 3,
			Humility: 2,
			'Decree of Justice': 2,
			"Mishra's Factory": 4,
			'Faerie Conclave': 3,
			Flooded: 4,
			Island: 8,
			Plains: 6
		},
		sideboard: {
			Hydroblast: 3,
			'Blue Elemental Blast': 2,
			'Seal of Cleansing': 2,
			"Tormod's Crypt": 2,
			Annul: 2,
			Warmth: 2,
			'Powder Keg': 2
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
		sideboard_plans: {},
		is_active: true,
		created_utc: '2026-11-21T12:00:00Z'
	},
	{
		decklist_id: 'demo_dl_landstill_v13',
		user_id: 'demo_user',
		format_id: 'premodern',
		archetype_slug: 'uw-landstill',
		version_label: 'v1.3',
		parent_decklist_id: null,
		maindeck: {
			'Flooded Strand': 4,
			"Mishra's Factory": 4,
			'Faerie Conclave': 3,
			'Dust Bowl': 2,
			Wasteland: 2,
			Island: 6,
			Plains: 5,
			Counterspell: 4,
			'Mana Leak': 2,
			Impulse: 3,
			'Fact or Fiction': 2,
			Standstill: 4,
			'Swords to Plowshares': 4,
			'Wrath of God': 4,
			'Decree of Justice': 2,
			'Powder Keg': 3,
			"Nevinyrral's Disk": 2,
			'Phyrexian Furnace': 2,
			'Enlightened Tutor': 2
		},
		sideboard: {
			'Blue Elemental Blast': 3,
			Disenchant: 3,
			Annul: 2,
			'Circle of Protection: Red': 2,
			"Tormod's Crypt": 2,
			'Meddling Mage': 3
		},
		package_diff: null,
		sideboard_plans: {},
		is_active: false,
		created_utc: '2026-11-10T12:00:00Z'
	},
	{
		decklist_id: 'demo_dl_reanimator_v10',
		user_id: 'demo_user',
		format_id: 'legacy',
		archetype_slug: 'ub-reanimator',
		version_label: 'v1.0',
		parent_decklist_id: null,
		maindeck: {
			'Polluted Delta': 4,
			'Misty Rainforest': 4,
			'Underground Sea': 3,
			Swamp: 2,
			Island: 1,
			'Lotus Petal': 4,
			'Dark Ritual': 4,
			Entomb: 4,
			Reanimate: 4,
			'Animate Dead': 3,
			Exhume: 2,
			Brainstorm: 4,
			Ponder: 4,
			'Force of Will': 4,
			Daze: 3,
			Thoughtseize: 4,
			'Atraxa, Grand Unifier': 3,
			'Archon of Cruelty': 2,
			Griselbrand: 1
		},
		sideboard: {
			'Force of Negation': 2,
			'Show and Tell': 3,
			'Dauthi Voidwalker': 3,
			'Brazen Borrower': 2,
			Massacre: 2,
			'Fatal Push': 3
		},
		package_diff: null,
		sideboard_plans: {},
		is_active: true,
		created_utc: '2026-11-18T12:00:00Z'
	}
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
	}
];

export function buildDemoDiagnosis(pilotSlug: string, oppSlug: string): MatchupDiagnosis {
	const cell = DEMO_MATRIX.rows[0]?.cells[oppSlug];
	const oppMeta = DEMO_METAGAME.entries.find((e) => e.archetype_slug === oppSlug);
	const wins = cell?.wins ?? 0;
	const losses = cell?.losses ?? 0;
	const draws = cell?.draws ?? 0;
	const total = cell?.total ?? 0;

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
			game_win_rate: 0.56,
			conversion_ratio: 1.04,
			two_zero_wins: Math.max(0, Math.floor(wins / 2)),
			two_one_wins: Math.max(0, wins - Math.floor(wins / 2)),
			on_play: { wins: Math.ceil(wins * 0.6), total: Math.ceil(total * 0.5), win_rate: 0.6 },
			on_draw: { wins: Math.floor(wins * 0.4), total: Math.floor(total * 0.5), win_rate: 0.4 },
			delta_play_draw: 0.2
		},
		inclusion_deltas:
			oppSlug === 'replenish'
				? [
						{
							type: 'package',
							cards: ['Seal of Cleansing', 'Disenchant'],
							label: 'Package: +2 Seal of Cleansing (SB), -2 Disenchant (SB)',
							confounded: true,
							with_cohort: { wins: 4, total: 6, win_rate: 0.6667 },
							without_cohort: { wins: 1, total: 6, win_rate: 0.1667 },
							delta_inclusion: 0.5
						}
					]
				: [],
		nemesis_deltas:
			oppSlug === 'replenish'
				? [
						{
							card_name: 'City of Solitude',
							seen_cohort: { wins: 1, total: 5, win_rate: 0.2 },
							unseen_cohort: { wins: 4, total: 7, win_rate: 0.5714 },
							delta_nemesis: -0.3714
						}
					]
				: [],
		match_history: [
			{
				match_id: 'demo-m-1',
				client_id: 'demo-c-1',
				format_id: 'premodern',
				pilot_archetype_slug: pilotSlug,
				pilot_decklist_id: 'demo_dl_landstill_v14',
				opponent_archetype_slug: oppSlug,
				games_won: 2,
				games_lost: 1,
				draws: 0,
				on_play_g1: true,
				event_type: 'paper_major',
				event_name: 'LobsterCon Testing',
				observed_opponent_cards:
					oppSlug === 'replenish' ? [{ name: 'City of Solitude', game_seen: 'postboard' }] : [],
				pilot_notable_cards: [],
				notes: 'Held Annul for turn 4 Replenish after landing Seal of Cleansing.',
				played_utc: '2026-11-28T18:30:00Z'
			}
		]
	};
}
