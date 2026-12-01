import { writable } from 'svelte/store';
import type { UserProfile } from '$lib/types/lattice';
import { exitDemoMode } from '$lib/stores/app';

// TODO(security): Migrate session JWT from in-memory hash-fragment capture to an HttpOnly, Secure, SameSite=Lax BFF cookie.
let inMemoryToken: string | null = null;

export const userStore = writable<UserProfile | null>(null);
export const authCheckedStore = writable<boolean>(false);
export const isAuthenticatedStore = writable<boolean>(false);

export function getSessionToken(): string | null {
	return inMemoryToken;
}

export function setSessionToken(token: string | null): void {
	inMemoryToken = token;
	isAuthenticatedStore.set(Boolean(token));
	if (token) {
		exitDemoMode();
	}
}

export function captureHashToken(): string | null {
	if (typeof window === 'undefined') return null;
	const hash = window.location.hash;
	if (!hash || !hash.includes('token=')) return null;

	const params = new URLSearchParams(hash.slice(1));
	const token = params.get('token');
	const state = params.get('state');
	if (token) {
		setSessionToken(token);
		const safeTarget =
			state && state.startsWith('/') && !state.startsWith('//') && !state.includes('\\')
				? state
				: window.location.pathname;
		window.history.replaceState({}, '', safeTarget);
		return token;
	}
	return null;
}

export function clearAuthSession(): void {
	setSessionToken(null);
	userStore.set(null);
	exitDemoMode();
}
