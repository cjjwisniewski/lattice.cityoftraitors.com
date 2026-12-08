import { writable } from 'svelte/store';
import { fetchTournaments } from '$lib/api';
import type { ActiveFormatId, FormatId, QueuedMatch, TournamentRecord } from '$lib/types/lattice';
import { flushOutbox, getQueuedMatches } from '$lib/offline/outbox';

export type ThemeMode = 'light' | 'dark' | 'system';

const THEME_STORAGE_KEY = 'color-theme';
const LEGACY_THEME_STORAGE_KEY = 'lattice_theme';
const THEME_COOKIE_NAME = 'cot_theme';
const DEMO_STORAGE_KEY = 'lattice_demo_mode';
const DEMO_MATCHES_STORAGE_KEY = 'lattice_demo_matches';

function readThemeCookie(): ThemeMode | null {
	if (typeof document === 'undefined') return null;
	try {
		const match = document.cookie.match(new RegExp(`(?:^|; )${THEME_COOKIE_NAME}=([^;]*)`));
		if (match) {
			const val = decodeURIComponent(match[1]);
			if (val === 'light' || val === 'dark' || val === 'system') {
				return val;
			}
		}
	} catch {
		// ignore cookie errors
	}
	return null;
}

function writeThemeCookie(mode: ThemeMode): void {
	if (typeof document === 'undefined' || typeof window === 'undefined') return;
	try {
		const host = window.location.hostname;
		const domainAttr =
			host === 'cityoftraitors.com' || host.endsWith('.cityoftraitors.com')
				? '; Domain=.cityoftraitors.com'
				: '';
		const secureAttr = window.location.protocol === 'https:' ? '; Secure' : '';
		document.cookie = `${THEME_COOKIE_NAME}=${encodeURIComponent(mode)}; Path=/; Max-Age=31536000; SameSite=Lax${domainAttr}${secureAttr}`;
	} catch {
		// ignore cookie errors
	}
}

function resolveTheme(mode: ThemeMode): 'light' | 'dark' {
	if (mode === 'light' || mode === 'dark') return mode;
	if (typeof window !== 'undefined' && window.matchMedia) {
		return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
	}
	return 'dark';
}

function applyThemeToDom(mode: ThemeMode): void {
	if (typeof document === 'undefined') return;
	document.documentElement.setAttribute('data-theme', resolveTheme(mode));
}

export function formatLabel(format: string | null | undefined): string {
	const norm = String(format ?? '').toLowerCase();
	if (norm === 'premodern') return 'Premodern';
	if (norm === 'legacy') return 'Legacy';
	if (norm === 'all') return 'All Formats';
	return norm ? norm.charAt(0).toUpperCase() + norm.slice(1) : 'Premodern';
}

export const formatStore = writable<ActiveFormatId>('premodern');
export const themeStore = writable<ThemeMode>('system');
export const demoModeStore = writable<boolean>(false);
export const demoMatchesStore = writable<QueuedMatch[]>([]);

let themeListenerAttached = false;

export function initTheme(): void {
	if (typeof document === 'undefined') return;
	let initial: ThemeMode = 'system';
	const fromCookie = readThemeCookie();
	if (fromCookie) {
		initial = fromCookie;
	} else {
		try {
			const saved =
				window.localStorage.getItem(THEME_STORAGE_KEY) ??
				window.localStorage.getItem(LEGACY_THEME_STORAGE_KEY);
			if (saved === 'light' || saved === 'dark' || saved === 'system') {
				initial = saved;
			}
		} catch {
			// ignore storage errors
		}
	}
	themeStore.set(initial);
	applyThemeToDom(initial);

	if (!themeListenerAttached && typeof window !== 'undefined' && window.matchMedia) {
		themeListenerAttached = true;
		const mq = window.matchMedia('(prefers-color-scheme: dark)');
		mq.addEventListener('change', () => {
			let currentMode: ThemeMode = 'system';
			const unsub = themeStore.subscribe((val) => {
				currentMode = val;
			});
			unsub();
			if (currentMode === 'system') {
				applyThemeToDom('system');
			}
		});
	}
}

export function setTheme(mode: ThemeMode): void {
	themeStore.set(mode);
	applyThemeToDom(mode);
	writeThemeCookie(mode);
	if (typeof window !== 'undefined') {
		try {
			if (mode === 'system') {
				window.localStorage.removeItem(THEME_STORAGE_KEY);
			} else {
				window.localStorage.setItem(THEME_STORAGE_KEY, mode);
			}
			window.localStorage.removeItem(LEGACY_THEME_STORAGE_KEY);
		} catch {
			// non-sensitive UI theme preference
		}
	}
}

export function toggleTheme(): void {
	let currentMode: ThemeMode = 'system';
	const unsub = themeStore.subscribe((val) => {
		currentMode = val;
	});
	unsub();
	const next: ThemeMode = resolveTheme(currentMode) === 'dark' ? 'light' : 'dark';
	setTheme(next);
}

export function initDemoMode(): void {
	if (typeof window === 'undefined') return;
	try {
		const active = window.sessionStorage.getItem(DEMO_STORAGE_KEY) === '1';
		demoModeStore.set(active);
	} catch {
		demoModeStore.set(false);
	}
	try {
		const raw = window.localStorage.getItem(DEMO_MATCHES_STORAGE_KEY);
		if (raw) {
			const parsed = JSON.parse(raw);
			if (Array.isArray(parsed)) {
				demoMatchesStore.set(parsed);
			}
		}
	} catch {
		demoMatchesStore.set([]);
	}
}

export function addDemoMatch(match: QueuedMatch): void {
	demoMatchesStore.update((list) => {
		const next = [match, ...list];
		if (typeof window !== 'undefined') {
			try {
				window.localStorage.setItem(DEMO_MATCHES_STORAGE_KEY, JSON.stringify(next));
			} catch {
				// ignore storage errors
			}
		}
		return next;
	});
}

export function resetDemoMatches(): void {
	demoMatchesStore.set([]);
	if (typeof window !== 'undefined') {
		try {
			window.localStorage.removeItem(DEMO_MATCHES_STORAGE_KEY);
		} catch {
			// ignore storage errors
		}
	}
}

export function enterDemoMode(): void {
	demoModeStore.set(true);
	if (typeof window !== 'undefined') {
		try {
			window.sessionStorage.setItem(DEMO_STORAGE_KEY, '1');
		} catch {
			// ignore storage errors
		}
	}
}

export function exitDemoMode(): void {
	demoModeStore.set(false);
	if (typeof window !== 'undefined') {
		try {
			window.sessionStorage.removeItem(DEMO_STORAGE_KEY);
		} catch {
			// ignore storage errors
		}
	}
}

export interface ToastMessage {
	id: number;
	text: string;
	tone: 'info' | 'success' | 'warning' | 'error';
}

export interface QuickLogModalState {
	open: boolean;
	pilotSlug?: string;
	opponentSlug?: string;
	tournamentId?: string | null;
	isDemo?: boolean;
}

export const outboxStore = writable<QueuedMatch[]>([]);
export const syncingOutboxStore = writable<boolean>(false);
export const onlineStore = writable<boolean>(true);
export const toastsStore = writable<ToastMessage[]>([]);
export const quickLogModalStore = writable<QuickLogModalState>({ open: false });
export const tournamentsStore = writable<TournamentRecord[]>([]);

export async function refreshTournaments(format?: FormatId): Promise<TournamentRecord[]> {
	try {
		const res = await fetchTournaments(format ? { format } : undefined);
		const list = res.tournaments || [];
		tournamentsStore.set(list);
		return list;
	} catch {
		return [];
	}
}

let toastCounter = 0;

export function pushToast(
	text: string,
	tone: ToastMessage['tone'] = 'info',
	durationMs = 3600
): void {
	const id = ++toastCounter;
	toastsStore.update((list) => [...list, { id, text, tone }]);
	if (typeof window !== 'undefined') {
		window.setTimeout(() => {
			toastsStore.update((list) => list.filter((t) => t.id !== id));
		}, durationMs);
	}
}

export async function refreshOutbox(): Promise<QueuedMatch[]> {
	const items = await getQueuedMatches();
	outboxStore.set(items);
	return items;
}

export async function triggerOutboxFlush(
	sendBatch: (matches: QueuedMatch[]) => Promise<{
		created: number;
		deduplicated: number;
		results: Array<{ index: number; deduplicated: boolean; match: { client_id: string } }>;
		errors: Array<{ index: number; error: string }>;
	}>
): Promise<number> {
	if (typeof navigator !== 'undefined' && navigator.onLine === false) {
		return 0;
	}
	const current = await getQueuedMatches();
	if (current.length === 0) return 0;

	syncingOutboxStore.set(true);
	try {
		const res = await flushOutbox(sendBatch);
		await refreshOutbox();
		if (res.flushed > 0) {
			pushToast(`Synced ${res.flushed} offline match${res.flushed === 1 ? '' : 'es'}`, 'success');
		}
		if (res.error) {
			pushToast(`Sync error: ${res.error}`, 'warning');
		}
		return res.flushed;
	} finally {
		syncingOutboxStore.set(false);
	}
}

export function resetSessionAppState(): void {
	exitDemoMode();
	outboxStore.set([]);
	tournamentsStore.set([]);
}

export function openQuickLogModal(opts: Omit<QuickLogModalState, 'open'> = {}): void {
	quickLogModalStore.set({ open: true, ...opts });
}

export function closeQuickLogModal(): void {
	quickLogModalStore.set({ open: false });
}
