import { env } from '$env/dynamic/private';
import { error } from '@sveltejs/kit';

export function getSupabaseConfig() {
	const url = env.SUPABASE_URL;
	const key = env.SUPABASE_PUBLISHABLE_KEY;
	if (!url || !key || key === 'your-publishable-key' || url.includes('your-project')) return null;
	try {
		new URL(url);
	} catch {
		return null;
	}
	return { url, key };
}

export function siteUrl() {
	if (!env.SITE_URL) error(503, 'Set SITE_URL before using email authentication.');
	const url = new URL(env.SITE_URL);
	if (!['http:', 'https:'].includes(url.protocol)) error(503, 'Invalid SITE_URL configuration.');
	return url.origin;
}
