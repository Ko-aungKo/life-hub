import { requireUser } from '$lib/server/auth';
import { getProfile } from '$lib/server/profiles';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ locals }) => {
	const user = requireUser(locals);
	const { profile, unavailable } = locals.supabase
		? await getProfile(locals.supabase, user.id)
		: { profile: null, unavailable: true };
	return {
		user: { email: user.email ?? '', name: profile?.full_name || 'there' },
		profileUnavailable: unavailable
	};
};
