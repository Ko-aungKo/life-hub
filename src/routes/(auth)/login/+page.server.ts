import { login } from '$lib/server/auth';
import { redirect } from '@sveltejs/kit';
export const load = ({ locals, url }: import('./$types').PageServerLoadEvent) => {
	if (locals.user) redirect(303, '/overview');
	return {
		passwordUpdated: url.searchParams.get('password') === 'updated',
		confirmationError: url.searchParams.get('error') === 'confirmation'
	};
};
export const actions = { default: login };
