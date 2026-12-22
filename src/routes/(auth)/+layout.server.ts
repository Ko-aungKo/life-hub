export const load = ({ locals }: import('./$types').LayoutServerLoadEvent) => ({
	configured: Boolean(locals.supabase)
});
