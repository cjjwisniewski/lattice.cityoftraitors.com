import { pushToast } from '$lib/stores/app';

export async function copyTextWithToast(
	text: string,
	successMessage: string,
	errorMessage = 'Clipboard unavailable'
): Promise<boolean> {
	try {
		await navigator.clipboard.writeText(text);
		pushToast(successMessage, 'success');
		return true;
	} catch {
		pushToast(errorMessage, 'warning');
		return false;
	}
}
