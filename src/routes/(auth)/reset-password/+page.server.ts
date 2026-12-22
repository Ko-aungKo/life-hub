import { requireUser, resetPassword } from '$lib/server/auth';
export const load = ({ locals }: import('./$types').PageServerLoadEvent) => {
	requireUser(locals);
};
export const actions = { default: resetPassword };
