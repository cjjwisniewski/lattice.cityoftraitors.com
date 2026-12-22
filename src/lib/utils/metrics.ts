import type {
	ConfidenceTier,
	MatrixCell,
	MatrixColumn,
	MatrixRow,
	ViewMode
} from '$lib/types/lattice';

export function bayesianWinRate(wins: number, total: number, k = 4, prior = 0.5): number {
	if (total <= 0) return prior;
	return (wins + prior * k) / (total + k);
}

export function sampleConfidenceTier(total: number): ConfidenceTier {
	if (total < 5) return 'low';
	if (total < 15) return 'medium';
	return 'high';
}

export function getWinRateHeatClass(wr: number | null | undefined): string {
	if (wr === null || wr === undefined || Number.isNaN(wr)) return 'heat-unplayed';
	if (wr >= 0.6) return 'heat-pos-strong';
	if (wr >= 0.55) return 'heat-pos-mild';
	if (wr >= 0.45) return 'heat-even';
	if (wr >= 0.4) return 'heat-neg-mild';
	return 'heat-neg-strong';
}

export function getDeltaClass(delta: number | null | undefined): string {
	if (delta === null || delta === undefined || Number.isNaN(delta)) return 'heat-unplayed';
	if (delta >= 0.05) return 'delta-pos';
	if (delta <= -0.1) return 'delta-leak';
	if (delta <= -0.05) return 'delta-neg';
	return 'heat-even';
}

export function matchOutcome(
	gamesWon: number,
	gamesLost: number,
	_draws = 0
): 'win' | 'loss' | 'draw' {
	if (gamesWon > gamesLost) return 'win';
	if (gamesLost > gamesWon) return 'loss';
	return 'draw';
}

export function formatPct(val: number | null | undefined, signed = false): string {
	if (val === null || val === undefined || Number.isNaN(val)) return '—';
	const pct = (val * 100).toFixed(1);
	if (signed) {
		if (val > 0) return `+${pct}%`;
		if (val < 0) return `${pct}%`;
		return '0.0%';
	}
	return `${pct}%`;
}

export function formatRecord(wins: number, losses: number, draws = 0): string {
	return `${wins}-${losses}${draws ? `-${draws}` : ''}`;
}

export function getMatrixCellCount(cell: MatrixCell | undefined, viewMode: ViewMode): number {
	if (!cell) return 0;
	return viewMode === 'community' ? cell.community_total : cell.total;
}

export function hasMatrixCellData(cell: MatrixCell | undefined, viewMode: ViewMode): boolean {
	if (!cell) return false;
	if (viewMode === 'community') return cell.community_total > 0;
	if (viewMode === 'delta') return cell.delta_pilot !== null && cell.delta_pilot !== undefined;
	return cell.total > 0;
}

function getColumnTotalCount(
	colSlug: string,
	rows: MatrixRow[],
	viewMode: ViewMode,
	focusPilotSlug?: string | null
): number {
	if (focusPilotSlug) {
		const focusedRow = rows.find((r) => r.pilot_archetype_slug === focusPilotSlug);
		if (focusedRow) return getMatrixCellCount(focusedRow.cells[colSlug], viewMode);
	}
	let sum = 0;
	for (const row of rows) {
		sum += getMatrixCellCount(row.cells[colSlug], viewMode);
	}
	return sum;
}

export function sortMatrixColumnsByData(
	columns: MatrixColumn[],
	rows: MatrixRow[],
	viewMode: ViewMode,
	focusPilotSlug?: string | null
): { sorted: MatrixColumn[]; playedCount: number; unplayedCount: number } {
	const focusedRow = focusPilotSlug
		? (rows.find((r) => r.pilot_archetype_slug === focusPilotSlug) ?? null)
		: null;

	const enriched = columns.map((col, index) => {
		const hasAnyData = rows.some((row) => hasMatrixCellData(row.cells[col.archetype_slug], viewMode));
		const hasFocusedData = focusedRow
			? hasMatrixCellData(focusedRow.cells[col.archetype_slug], viewMode)
			: hasAnyData;
		const totalCount = getColumnTotalCount(col.archetype_slug, rows, viewMode, focusPilotSlug);
		return { col, index, hasAnyData, hasFocusedData, totalCount };
	});

	enriched.sort((a, b) => {
		if (a.hasFocusedData !== b.hasFocusedData) return a.hasFocusedData ? -1 : 1;
		if (a.hasAnyData !== b.hasAnyData) return a.hasAnyData ? -1 : 1;
		if (b.col.meta_share_pct !== a.col.meta_share_pct) {
			return b.col.meta_share_pct - a.col.meta_share_pct;
		}
		if (b.totalCount !== a.totalCount) return b.totalCount - a.totalCount;
		return a.index - b.index;
	});

	const playedCount = enriched.filter((item) =>
		focusedRow ? item.hasFocusedData : item.hasAnyData
	).length;

	return {
		sorted: enriched.map((item) => item.col),
		playedCount,
		unplayedCount: enriched.length - playedCount
	};
}

export function partitionRowMatchups(
	row: MatrixRow,
	columns: MatrixColumn[],
	viewMode: ViewMode
): { played: MatrixColumn[]; unplayed: MatrixColumn[] } {
	const played: Array<{ col: MatrixColumn; count: number; index: number }> = [];
	const unplayed: Array<{ col: MatrixColumn; index: number }> = [];

	columns.forEach((col, index) => {
		const cell = row.cells[col.archetype_slug];
		if (hasMatrixCellData(cell, viewMode)) {
			played.push({ col, count: getMatrixCellCount(cell, viewMode), index });
		} else {
			unplayed.push({ col, index });
		}
	});

	played.sort((a, b) => {
		if (b.col.meta_share_pct !== a.col.meta_share_pct) {
			return b.col.meta_share_pct - a.col.meta_share_pct;
		}
		if (b.count !== a.count) return b.count - a.count;
		return a.index - b.index;
	});

	unplayed.sort((a, b) => {
		if (b.col.meta_share_pct !== a.col.meta_share_pct) {
			return b.col.meta_share_pct - a.col.meta_share_pct;
		}
		return a.index - b.index;
	});

	return {
		played: played.map((item) => item.col),
		unplayed: unplayed.map((item) => item.col)
	};
}

export function sortMatrixRowsByData(
	rows: MatrixRow[],
	columns: MatrixColumn[],
	viewMode: ViewMode
): MatrixRow[] {
	return [...rows]
		.map((row, index) => {
			let dataCells = 0;
			let totalMatches = 0;
			for (const col of columns) {
				const cell = row.cells[col.archetype_slug];
				if (hasMatrixCellData(cell, viewMode)) {
					dataCells += 1;
					totalMatches += getMatrixCellCount(cell, viewMode);
				}
			}
			return { row, index, hasData: dataCells > 0, dataCells, totalMatches };
		})
		.sort((a, b) => {
			if (a.hasData !== b.hasData) return a.hasData ? -1 : 1;
			if (b.dataCells !== a.dataCells) return b.dataCells - a.dataCells;
			if (b.totalMatches !== a.totalMatches) return b.totalMatches - a.totalMatches;
			return a.index - b.index;
		})
		.map((item) => item.row);
}

export function formatMatrixCellValue(cell: MatrixCell | undefined, viewMode: ViewMode): string {
	if (!cell) return '—';
	if (viewMode === 'community') {
		return cell.community_total > 0 ? formatPct(cell.community_wr) : '—';
	}
	if (viewMode === 'delta') {
		if (cell.delta_pilot === null) return '—';
		const arrow = cell.delta_pilot > 0 ? '▲' : cell.delta_pilot < 0 ? '▼' : '';
		return `${formatPct(cell.delta_pilot, true)}${arrow ? ` ${arrow}` : ''}`;
	}
	return cell.total > 0 ? formatPct(cell.display_wr) : '—';
}

export function formatMatrixCellRecord(cell: MatrixCell | undefined, viewMode: ViewMode): string {
	if (!cell) return '';
	if (viewMode === 'community') {
		return cell.community_total > 0 ? formatRecord(cell.community_wins, cell.community_losses) : '';
	}
	if (cell.total <= 0) return '';
	return formatRecord(cell.wins, cell.losses, cell.draws);
}

export function getMatrixCellClass(cell: MatrixCell | undefined, viewMode: ViewMode): string {
	const n = getMatrixCellCount(cell, viewMode);
	if (!cell || n === 0) return 'heat-unplayed';
	if (viewMode === 'delta') return getDeltaClass(cell.delta_pilot);
	const wr = viewMode === 'community' ? cell.community_wr : cell.display_wr;
	return getWinRateHeatClass(wr);
}

export function sanitizeExternalUrl(rawUrl: string | null | undefined): string | null {
	if (!rawUrl || typeof rawUrl !== 'string') return null;
	try {
		const parsed = new URL(rawUrl.trim());
		if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
			return parsed.toString();
		}
		return null;
	} catch {
		return null;
	}
}

export function sanitizeInternalPath(rawPath: string | null | undefined, fallback = '/'): string {
	if (!rawPath || typeof rawPath !== 'string') return fallback;
	const trimmed = rawPath.trim();
	if (
		!trimmed.startsWith('/') ||
		trimmed.startsWith('//') ||
		trimmed.includes('\\') ||
		/[\u0000-\u001f]/.test(trimmed)
	) {
		return fallback;
	}
	return trimmed;
}

export function sanitizeMoxfieldUrl(rawUrl: string | null | undefined): string | null {
	if (!rawUrl || typeof rawUrl !== 'string') return null;
	try {
		let candidate = rawUrl.trim();
		if (/^(?:www\.)?moxfield\.com\//i.test(candidate)) {
			candidate = `https://${candidate}`;
		}
		const parsed = new URL(candidate);
		if (parsed.protocol !== 'https:') return null;
		const host = parsed.hostname.toLowerCase();
		if (host !== 'moxfield.com' && host !== 'www.moxfield.com') return null;
		return parsed.toString();
	} catch {
		return null;
	}
}

export function sanitizeAvatarUrl(rawUrl: string | null | undefined): string | null {
	if (!rawUrl || typeof rawUrl !== 'string') return null;
	try {
		const parsed = new URL(rawUrl.trim());
		if (parsed.protocol !== 'https:') return null;
		if (parsed.hostname.toLowerCase() !== 'cdn.discordapp.com') return null;
		return parsed.toString();
	} catch {
		return null;
	}
}
