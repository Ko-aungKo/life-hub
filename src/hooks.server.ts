import { createServerClient } from '@supabase/ssr';
import { redirect, type Handle } from '@sveltejs/kit';
import { getSupabaseConfig } from '$lib/server/config';
import type { Database } from '$lib/types/database';

export const handle: Handle = async ({ event, resolve }) => {
	const config = getSupabaseConfig();
	event.locals.user = null;
	event.locals.supabase = config
		? createServerClient<Database>(config.url, config.key, {
				cookies: {
					getAll: () => event.cookies.getAll(),
					setAll: (cookies) => {
						for (const { name, value, options } of cookies) {
							event.cookies.set(name, value, {
								...options,
								path: '/',
								httpOnly: true,
								sameSite: 'lax',
								secure: event.url.protocol === 'https:'
							});
						}
					}
				}
			})
		: null;

	// Verify against Auth on every request; never trust an unvalidated cookie session.
	if (event.locals.supabase) {
		const { data, error } = await event.locals.supabase.auth.getUser();
		if (!error) event.locals.user = data.user;
	}
	if (event.route.id?.startsWith('/(app)') && !event.locals.user) redirect(303, '/login');
	const response = await resolve(event);
	response.headers.set('Cache-Control', 'private, no-store');
	response.headers.set('X-Content-Type-Options', 'nosniff');
	response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
	response.headers.set('X-Frame-Options', 'DENY');
	return response;
};
