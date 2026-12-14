import type { ConfidenceTier, MatrixCell, ViewMode } from '$lib/types/lattice';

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
