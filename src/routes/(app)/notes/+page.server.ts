import { fail } from '@sveltejs/kit';
import { requireUser } from '$lib/server/auth';
import { createNote, deleteNote, listNotes, setNotePinned, updateNote } from '$lib/server/notes';
import {
	deleteNoteSchema,
	noteFormSchema,
	togglePinNoteSchema,
	updateNoteSchema
} from '$lib/features/notes/schemas';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	const user = requireUser(locals);
	if (!locals.supabase) {
		return { notes: [], loadError: 'Database client unavailable.' };
	}
	const { data: notes, error } = await listNotes(locals.supabase, user.id);
	return { notes, loadError: error };
};

export const actions: Actions = {
	create: async ({ locals, request }) => {
		const user = requireUser(locals);
		if (!locals.supabase) return fail(500, { error: 'Database client unavailable.' });
		const formData = await request.formData();
		const parsed = noteFormSchema.safeParse({
			title: formData.get('title'),
			content: formData.get('content'),
			category: formData.get('category'),
			tags: formData.get('tags'),
			isPinned: formData.get('isPinned')
		});

		if (!parsed.success) {
			return fail(400, { error: parsed.error.issues[0]?.message ?? 'Invalid note data.' });
		}

		const { error } = await createNote(locals.supabase, user.id, parsed.data);
		if (error) return fail(500, { error });
		return { success: true };
	},

	update: async ({ locals, request }) => {
		const user = requireUser(locals);
		if (!locals.supabase) return fail(500, { error: 'Database client unavailable.' });
		const formData = await request.formData();
		const parsed = updateNoteSchema.safeParse({
			id: formData.get('id'),
			title: formData.get('title'),
			content: formData.get('content'),
			category: formData.get('category'),
			tags: formData.get('tags'),
			isPinned: formData.get('isPinned')
		});

		if (!parsed.success) {
			return fail(400, { error: parsed.error.issues[0]?.message ?? 'Invalid note data.' });
		}

		const { error } = await updateNote(locals.supabase, user.id, parsed.data);
		if (error) return fail(500, { error });
		return { success: true };
	},

	togglePin: async ({ locals, request }) => {
		const user = requireUser(locals);
		if (!locals.supabase) return fail(500, { error: 'Database client unavailable.' });
		const formData = await request.formData();
		const parsed = togglePinNoteSchema.safeParse({
			id: formData.get('id'),
			isPinned: formData.get('isPinned')
		});

		if (!parsed.success) return fail(400, { error: 'Invalid pin request.' });

		const { error } = await setNotePinned(
			locals.supabase,
			user.id,
			parsed.data.id,
			parsed.data.isPinned
		);
		if (error) return fail(500, { error });
		return { success: true };
	},

	delete: async ({ locals, request }) => {
		const user = requireUser(locals);
		if (!locals.supabase) return fail(500, { error: 'Database client unavailable.' });
		const formData = await request.formData();
		const parsed = deleteNoteSchema.safeParse({ id: formData.get('id') });
		if (!parsed.success) return fail(400, { error: 'Invalid note ID.' });

		const { error } = await deleteNote(locals.supabase, user.id, parsed.data.id);
		if (error) return fail(500, { error });
		return { success: true };
	}
};
