import { redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ url, locals }) => {
	const token_hash = url.searchParams.get('token_hash');
	const type = url.searchParams.get('type');
	if (token_hash && (type === 'signup' || type === 'recovery') && locals.supabase) {
		const { error } = await locals.supabase.auth.verifyOtp({ token_hash, type });
		if (!error) redirect(303, type === 'recovery' ? '/reset-password' : '/overview');
	}
	redirect(303, '/login?error=confirmation');
};
