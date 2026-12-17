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
			archetype_slug: 'dimir-tempo',
			canonical_name: 'Dimir Tempo',
			macro_archetype: 'aggro',
			meta_share_pct: 14.8,
			deck_count: 61,
			card_inclusions: [
				{
					card: 'Tamiyo, Inquisitive Student',
					inclusion_pct: 96.7,
					avg_copies: 3.9,
					main_avg: 3.9,
					side_avg: 0,
					sample_size: 61
				},
				{
					card: 'Orcish Bowmasters',
					inclusion_pct: 100,
					avg_copies: 3.9,
					main_avg: 3.9,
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
					card: 'Barrowgoyf',
					inclusion_pct: 88.5,
					avg_copies: 2.9,
					main_avg: 0.9,
					side_avg: 2.0,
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
					card: 'Thought-Knot Seer',
					inclusion_pct: 97.5,
					avg_copies: 3.9,
					main_avg: 3.9,
					side_avg: 0,
					sample_size: 40
				},
				{
					card: "Kozilek's Command",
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
				'dimir-tempo': makeCell(5, 6, 0, 26, 34),
				'red-stompy': makeCell(4, 3, 0, 18, 18),
				'eldrazi-aggro': makeCell(6, 3, 0, 21, 15),
				'rug-delver': makeCell(6, 2, 0, 24, 16),
				painter: makeCell(2, 4, 0, 12, 16),
				lands: makeCell(4, 1, 0, 17, 8),
				'uwx-control': makeCell(2, 3, 0, 11, 14)
			}
		},
		{
			pilot_archetype_slug: 'dimir-tempo',
			canonical_name: 'Dimir Tempo',
			macro_archetype: 'aggro',
			active_decklist_id: 'demo_dl_dimir_tempo_v13',
			active_version_label: 'Dimir Tempo v1.3',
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
				'dimir-tempo': makeCell(2, 2, 0, 20, 20),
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
			'Fiery Confluence': 2,
			Abrade: 2,
			'Disruptor Flute': 2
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
		sideboard_plans: {
			'dimir-tempo': {
				in: { Pyroblast: 3, 'Fiery Confluence': 2 },
				out: { 'Magus of the Moon': 2, 'The One Ring': 2, 'Chandra, Torch of Defiance': 1 },
				notes:
					'Chalice on 1 blanks Brainstorm, Ponder, Thoughtseize, and Fatal Push. Trim The One Ring because Orcish Bowmasters punishes extra draws, and cut Magus of the Moon (dies to Push/Bowmasters) while keeping Blood Moon; hold Pyroblast for Murktide Regent or to force through turn-1 prison pieces.'
			},
			'red-stompy': {
				in: { Abrade: 2, 'Fiery Confluence': 2, 'Disruptor Flute': 2 },
				out: { 'Chalice of the Void': 4, 'Magus of the Moon': 2 },
				notes:
					'Cut all 4 Chalice of the Void (zero 1-drops). Use Disruptor Flute on The One Ring (which is indestructible against Abrade) or Broadside Bombardiers, and save Abrade/Fiery Confluence for Bombardiers, Chrome Mox, and Fable tokens. On the draw, consider swapping 2 Blood Moon back for 2 Magus of the Moon.'
			},
			'eldrazi-aggro': {
				in: { Abrade: 2, 'Fiery Confluence': 2 },
				out: { 'Chalice of the Void': 4 },
				notes:
					'Mulligan aggressively for turn-1 Blood Moon or Magus of the Moon to shut off Eldrazi Temple, Ancient Tomb, and Cavern of Souls. Cut Chalice of the Void since Eldrazi runs virtually no 1-drops; save Abrade and Fury for Glaring Fleshraker before Spawn triggers snowball.'
			},
			'rug-delver': {
				in: { Pyroblast: 3, 'Fiery Confluence': 2 },
				out: { 'Magus of the Moon': 2, 'Chandra, Torch of Defiance': 2, 'The One Ring': 1 },
				notes:
					'Lead with Chalice on 1 or Blood Moon—RUG Delver runs almost no basics and leans heavily on 1-mana cantrips and Bolt. Cut Magus of the Moon since it dies to Lightning Bolt; hold Pyroblast for Murktide Regent or to force Chalice through Force of Will.'
			},
			painter: {
				in: { Abrade: 2, 'Fiery Confluence': 2, 'Disruptor Flute': 2 },
				out: { 'Blood Moon': 4, 'Magus of the Moon': 2 },
				notes:
					'Keep Chalice of the Void—Chalice on 1 stops Grindstone, Goblin Welder, and Pyroblast. Blood Moon is low-impact against Mono-Red Mountains (even though it kills Urza’s Saga); name Grindstone or Goblin Welder with Disruptor Flute and hold Abrade/Fiery Confluence for instant-speed combo disruption.'
			},
			lands: {
				in: { 'Leyline of the Void': 4, 'Disruptor Flute': 2 },
				out: { Fury: 4, 'Chandra, Torch of Defiance': 2 },
				notes:
					"Blood Moon and Magus of the Moon shut down Dark Depths, Thespian's Stage, and immediately kill Urza's Saga. Keep Chalice on 1 for Crop Rotation and Exploration; Leyline locks out Life from the Loam and Punishing Fire, and Disruptor Flute can name Boseiju, Who Endures or Thespian's Stage."
			},
			'uwx-control': {
				in: { Pyroblast: 3, 'Disruptor Flute': 2 },
				out: { Fury: 4, 'Magus of the Moon': 1 },
				notes:
					'Cut Fury since UWx Control presents few creature targets and pitching cards loses the attrition war. Resolve Chalice on 1 to blank Swords to Plowshares and cantrips, protect The One Ring and Chandra with Pyroblast, and name Teferi, Time Raveler or Narset with Disruptor Flute.'
			}
		}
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
			'Fiery Confluence': 2,
			Abrade: 2,
			'Disruptor Flute': 2
		},
		package_diff: null,
		sideboard_plans: {}
	},
	{
		decklist_id: 'demo_dl_dimir_tempo_v13',
		user_id: 'demo_user',
		format_id: 'legacy',
		archetype_slug: 'dimir-tempo',
		version_label: 'Dimir Tempo v1.3',
		is_active: true,
		created_utc: '2026-11-20T16:00:00Z',
		parent_decklist_id: null,
		moxfield_url: null,
		maindeck: {
			'Polluted Delta': 4,
			'Flooded Strand': 2,
			'Misty Rainforest': 2,
			'Underground Sea': 4,
			Wasteland: 4,
			Island: 1,
			Swamp: 1,
			'Undercity Sewers': 1,
			'Tamiyo, Inquisitive Student': 4,
			'Orcish Bowmasters': 4,
			'Murktide Regent': 3,
			'Brazen Borrower': 2,
			Brainstorm: 4,
			Ponder: 4,
			'Force of Will': 4,
			Daze: 4,
			Thoughtseize: 4,
			'Fatal Push': 4,
			'Snuff Out': 2,
			'Spell Pierce': 2
		},
		sideboard: {
			'Consign to Memory': 3,
			'Force of Negation': 2,
			Hydroblast: 3,
			Barrowgoyf: 3,
			'Surgical Extraction': 2,
			'Toxic Deluge': 2
		},
		package_diff: null,
		sideboard_plans: {
			'red-stompy': {
				in: { Hydroblast: 3, 'Force of Negation': 2, Barrowgoyf: 3 },
				out: { 'Fatal Push': 4, 'Spell Pierce': 2, 'Snuff Out': 2 },
				notes:
					'Fetch basic Island and Swamp on turns 1–2 to insulate against Blood Moon. Force of Negation and Hydroblast answer turn-1 Chalice/Moon/Fable while Barrowgoyf stabilizes your life total; keep Orcish Bowmasters to punish The One Ring and Fable Chapter 2. On the draw, trim 2 Daze for 2 Consign to Memory.'
			},
			'eldrazi-aggro': {
				in: { 'Consign to Memory': 3, Barrowgoyf: 2 },
				out: { 'Fatal Push': 3, 'Spell Pierce': 2 },
				notes:
					"Consign to Memory is your MVP—it counters Eldrazi spells as well as cast triggers (Thought-Knot Seer, Devourer of Destiny, Kozilek's Command) even through Cavern of Souls. Trim Fatal Push and Spell Pierce since Sol lands pay {2} easily and most threats exceed 2 CMC."
			},
			'rug-delver': {
				in: { Hydroblast: 3, Barrowgoyf: 2 },
				out: { 'Force of Will': 4, 'Spell Pierce': 1 },
				notes:
					"Cut Force of Will in fair tempo mirrors to avoid 2-for-1 card disadvantage. Barrowgoyf and Murktide Regent take over combat, while Hydroblast answers Lightning Bolt, Dragon's Rage Channeler, and postboard Pyroblast."
			},
			'dimir-tempo': {
				in: { Barrowgoyf: 3, 'Toxic Deluge': 2 },
				out: { 'Force of Will': 4, 'Spell Pierce': 1 },
				notes:
					'Cut Force of Will in the mirror—card advantage decides long games. Barrowgoyf is the primary trump; remember Snuff Out cannot target black creatures (Orcish Bowmasters or Barrowgoyf), so trim it if they cut Murktide Regent.'
			},
			painter: {
				in: { Hydroblast: 3, 'Consign to Memory': 3 },
				out: { 'Snuff Out': 2, 'Spell Pierce': 2, Daze: 2 },
				notes:
					"Consign to Memory answers Painter's Servant, Grindstone, and Urza's Saga Chapter 3 triggers, while Hydroblast handles Goblin Welder, Fable, and Pyroblast. Cut Snuff Out (blanked if Painter names black) and trim Daze/Spell Pierce against Sol lands."
			},
			lands: {
				in: { 'Surgical Extraction': 2, 'Force of Negation': 2, Barrowgoyf: 3 },
				out: { 'Fatal Push': 4, 'Snuff Out': 2, 'Orcish Bowmasters': 1 },
				notes:
					'Hold Surgical Extraction strictly for Life from the Loam and use Force of Negation to exile Loam or Crop Rotation. Keep Brazen Borrower for Marit Lage and Wasteland for Stage/Depths; cut spot removal since Marit Lage is indestructible.'
			},
			'uwx-control': {
				in: { 'Force of Negation': 2, Barrowgoyf: 3 },
				out: { 'Fatal Push': 4, 'Snuff Out': 1 },
				notes:
					'Cut Fatal Push (few creature targets) and bring in Barrowgoyf and Force of Negation for Up the Beanstalk, Teferi, Time Raveler, and Forth Eorlingas!. Keep Orcish Bowmasters to punish cantrips and Beanstalk triggers; on the draw against Jeskai, trim 2 Daze for 2 Hydroblast.'
			}
		}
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
		opponent_archetype_slug: 'dimir-tempo',
		games_won: 2,
		games_lost: 1,
		draws: 0,
		on_play_g1: true,
		won_g1: true,
		event_type: 'paper_major',
		tournament_id: 'demo-trn-ew-legacy',
		major_event_id: 'legacy_ew-pittsburgh-2026',
		round_number: 1,
		event_name: 'Eternal Weekend Main Event',
		observed_opponent_cards: [
			{ name: 'Orcish Bowmasters', game_seen: 'both' },
			{ name: 'Tamiyo, Inquisitive Student', game_seen: 'g1' }
		],
		pilot_notable_cards: [
			{ name: 'Chalice of the Void', game_seen: 'both' },
			{ name: 'Pyroblast', game_seen: 'postboard' }
		],
		notes:
			'Turn-1 Chalice on 1 blanked cantrips and Fatal Push; Pyroblast answered Murktide Regent in G3.',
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
		won_g1: true,
		event_type: 'paper_major',
		tournament_id: 'demo-trn-ew-legacy',
		major_event_id: 'legacy_ew-pittsburgh-2026',
		round_number: 2,
		event_name: 'Eternal Weekend Main Event',
		observed_opponent_cards: [
			{ name: 'Thought-Knot Seer', game_seen: 'g1' },
			{ name: 'Eldrazi Temple', game_seen: 'both' }
		],
		pilot_notable_cards: [{ name: 'Blood Moon', game_seen: 'both' }],
		notes:
			'Turn-1 Blood Moon off City of Traitors shut off Eldrazi Temple and Ancient Tomb in both games.',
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
		won_g1: false,
		event_type: 'paper_major',
		tournament_id: 'demo-trn-ew-legacy',
		major_event_id: 'legacy_ew-pittsburgh-2026',
		round_number: 3,
		event_name: 'Eternal Weekend Main Event',
		observed_opponent_cards: [
			{ name: 'Daze', game_seen: 'g1' },
			{ name: 'Wasteland', game_seen: 'both' }
		],
		pilot_notable_cards: [
			{ name: 'Broadside Bombardiers', game_seen: 'both' },
			{ name: 'Pyroblast', game_seen: 'postboard' }
		],
		notes:
			'Pyroblast forced Chalice through Force of Will in G2; Broadside Bombardiers + Fury stabilized at 6 life in G3.',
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
		won_g1: false,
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
		notes:
			'Blood Moon was low-impact against Mono-Red Mountains; needed Chalice on 1, Abrade, or Disruptor Flute earlier.',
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
		won_g1: true,
		event_type: 'paper_major',
		tournament_id: 'demo-trn-ew-legacy',
		major_event_id: 'legacy_ew-pittsburgh-2026',
		round_number: 5,
		event_name: 'Eternal Weekend Main Event',
		observed_opponent_cards: [
			{ name: 'Dark Depths', game_seen: 'g1' },
			{ name: 'Life from the Loam', game_seen: 'both' }
		],
		pilot_notable_cards: [
			{ name: 'Blood Moon', game_seen: 'both' },
			{ name: 'Disruptor Flute', game_seen: 'postboard' }
		],
		notes:
			"Blood Moon shut down Stage/Depths and killed Urza's Saga; Disruptor Flute on Boseiju, Who Endures locked G2.",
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
		won_g1: true,
		event_type: 'paper_major',
		tournament_id: 'demo-trn-ew-legacy',
		major_event_id: 'legacy_ew-pittsburgh-2026',
		round_number: 6,
		event_name: 'Eternal Weekend Main Event',
		observed_opponent_cards: [
			{ name: 'Swords to Plowshares', game_seen: 'both' },
			{ name: 'Prismatic Ending', game_seen: 'postboard' }
		],
		pilot_notable_cards: [{ name: 'The One Ring', game_seen: 'both' }],
		notes:
			'Basic Plains + Prismatic Ending answered early Chalice; Teferi, Time Raveler bounced The One Ring in G3.',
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

	const activeDemoList = DEMO_DECKLISTS_LEGACY.find(
		(d) => d.archetype_slug === row.pilot_archetype_slug && d.is_active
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
			oppSlug === 'eldrazi-aggro' && row.pilot_archetype_slug === 'red-stompy'
				? [
						{
							type: 'package',
							cards: ['Magus of the Moon', 'Faerie Macabre'],
							label: 'PKG-L04 (+2 Magus of the Moon, +2 Faerie Macabre)',
							confounded: true,
							with_cohort: { wins: 4, total: 5, win_rate: 0.8 },
							without_cohort: { wins: 2, total: 4, win_rate: 0.5 },
							delta_inclusion: 0.3
						}
					]
				: [],
		nemesis_deltas:
			oppSlug === 'dimir-tempo'
				? [
						{
							card_name: 'Orcish Bowmasters',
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
		sideboard_plan: demoSideboardPlan,
		match_history: history
	};
}
