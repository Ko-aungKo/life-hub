import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database, Note } from '$lib/types/database';

const NOTE_COLUMNS =
	'id, user_id, title, content, category, tags, is_pinned, created_at, updated_at';

export async function listNotes(
	supabase: SupabaseClient<Database>,
	userId: string
): Promise<{ data: Note[]; error: string | null }> {
	const { data, error } = await supabase
		.from('notes')
		.select(NOTE_COLUMNS)
		.eq('user_id', userId)
		.order('is_pinned', { ascending: false })
		.order('updated_at', { ascending: false });

	if (error) {
		return { data: [], error: 'Unable to load notes right now.' };
	}
	return { data: data ?? [], error: null };
}

export async function createNote(
	supabase: SupabaseClient<Database>,
	userId: string,
	input: {
		title: string;
		content: string;
		category: string | null;
		tags: string[];
		isPinned: boolean;
	}
): Promise<{ error: string | null }> {
	const { error } = await supabase.from('notes').insert({
		user_id: userId,
		title: input.title,
		content: input.content,
		category: input.category,
		tags: input.tags,
		is_pinned: input.isPinned
	});
	return { error: error ? 'Unable to create note.' : null };
}

export async function updateNote(
	supabase: SupabaseClient<Database>,
	userId: string,
	input: {
		id: string;
		title: string;
		content: string;
		category: string | null;
		tags: string[];
		isPinned: boolean;
	}
): Promise<{ error: string | null }> {
	const { error } = await supabase
		.from('notes')
		.update({
			title: input.title,
			content: input.content,
			category: input.category,
			tags: input.tags,
			is_pinned: input.isPinned
		})
		.eq('id', input.id)
		.eq('user_id', userId);
	return { error: error ? 'Unable to update note.' : null };
}

export async function setNotePinned(
	supabase: SupabaseClient<Database>,
	userId: string,
	noteId: string,
	isPinned: boolean
): Promise<{ error: string | null }> {
	const { error } = await supabase
		.from('notes')
		.update({ is_pinned: isPinned })
		.eq('id', noteId)
		.eq('user_id', userId);
	return { error: error ? 'Unable to update note.' : null };
}

export async function deleteNote(
	supabase: SupabaseClient<Database>,
	userId: string,
	noteId: string
): Promise<{ error: string | null }> {
	const { error } = await supabase.from('notes').delete().eq('id', noteId).eq('user_id', userId);
	return { error: error ? 'Unable to delete note.' : null };
}
