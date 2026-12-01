import { writable } from 'svelte/store';
import type { ActiveFormatId, QueuedMatch } from '$lib/types/lattice';
import { flushOutbox, getQueuedMatches } from '$lib/offline/outbox';

export type ThemeMode = 'light' | 'dark';

export interface ToastMessage {
	id: number;
	text: string;
	tone: 'info' | 'success' | 'warning' | 'error';
}

export interface QuickLogModalState {
	open: boolean;
	pilotSlug?: string;
	opponentSlug?: string;
	isDemo?: boolean;
}

export const formatStore = writable<ActiveFormatId>('premodern');
export const themeStore = writable<ThemeMode>('dark');
export const outboxStore = writable<QueuedMatch[]>([]);
export const syncingOutboxStore = writable<boolean>(false);
export const onlineStore = writable<boolean>(true);
export const toastsStore = writable<ToastMessage[]>([]);
export const quickLogModalStore = writable<QuickLogModalState>({ open: false });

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

export function initTheme(): void {
	if (typeof document === 'undefined') return;
	const current = document.documentElement.getAttribute('data-theme');
	themeStore.set(current === 'light' ? 'light' : 'dark');
}

export function toggleTheme(): void {
	if (typeof document === 'undefined') return;
	themeStore.update((prev) => {
		const next: ThemeMode = prev === 'dark' ? 'light' : 'dark';
		document.documentElement.setAttribute('data-theme', next);
		try {
			window.localStorage.setItem('lattice_theme', next);
		} catch {
			// non-sensitive UI theme preference
		}
		return next;
	});
}

export async function refreshOutbox(): Promise<QueuedMatch[]> {
	const items = await getQueuedMatches();
	outboxStore.set(items);
	return items;
}

export async function triggerOutboxFlush(
	sendBatch: (
		matches: QueuedMatch[]
	) => Promise<{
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
			pushToast(
				`Synced ${res.flushed} offline match${res.flushed === 1 ? '' : 'es'}`,
				'success'
			);
		}
		if (res.error) {
			pushToast(`Sync error: ${res.error}`, 'warning');
		}
		return res.flushed;
	} finally {
		syncingOutboxStore.set(false);
	}
}

export function openQuickLogModal(opts: Omit<QuickLogModalState, 'open'> = {}): void {
	quickLogModalStore.set({ open: true, ...opts });
}

export function closeQuickLogModal(): void {
	quickLogModalStore.set({ open: false });
}
