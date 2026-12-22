import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '$lib/types/database';

export async function getProfile(supabase: SupabaseClient<Database>, userId: string) {
	const { data, error } = await supabase
		.from('profiles')
		.select('id, full_name, created_at, updated_at')
		.eq('id', userId)
		.maybeSingle();
	return { profile: data, unavailable: Boolean(error) || !data };
}
