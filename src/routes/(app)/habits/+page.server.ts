import { fail } from '@sveltejs/kit';
import { requireUser } from '$lib/server/auth';
import {
	createHabit,
	deleteHabit,
	listHabitsWithCompletions,
	setHabitArchived,
	toggleHabitCompletion,
	updateHabit
} from '$lib/server/habits';
import {
	archiveHabitSchema,
	deleteHabitSchema,
	habitFormSchema,
	toggleHabitCompletionSchema,
	updateHabitSchema
} from '$lib/features/habits/schemas';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	const user = requireUser(locals);
	const serverToday = new Date().toISOString().slice(0, 10);
	if (!locals.supabase) {
		return {
			habits: [],
			completions: [],
			loadError: 'Database client unavailable.',
			serverToday
		};
	}
	const { habits, completions, error } = await listHabitsWithCompletions(locals.supabase, user.id);
	return {
		habits,
		completions,
		loadError: error,
		serverToday
	};
};

export const actions: Actions = {
	create: async ({ locals, request }) => {
		const user = requireUser(locals);
		if (!locals.supabase) return fail(500, { error: 'Database client unavailable.' });
		const formData = await request.formData();
		const parsed = habitFormSchema.safeParse({
			name: formData.get('name'),
			description: formData.get('description'),
			color: formData.get('color'),
			frequency: formData.get('frequency'),
			selectedWeekdays: formData.getAll('selectedWeekdays'),
			startDate: formData.get('startDate')
		});

		if (!parsed.success) {
			return fail(400, { error: parsed.error.issues[0]?.message ?? 'Invalid habit data.' });
		}

		const { error } = await createHabit(locals.supabase, user.id, parsed.data);
		if (error) return fail(500, { error });
		return { success: true };
	},

	update: async ({ locals, request }) => {
		const user = requireUser(locals);
		if (!locals.supabase) return fail(500, { error: 'Database client unavailable.' });
		const formData = await request.formData();
		const parsed = updateHabitSchema.safeParse({
			id: formData.get('id'),
			name: formData.get('name'),
			description: formData.get('description'),
			color: formData.get('color'),
			frequency: formData.get('frequency'),
			selectedWeekdays: formData.getAll('selectedWeekdays'),
			startDate: formData.get('startDate')
		});

		if (!parsed.success) {
			return fail(400, { error: parsed.error.issues[0]?.message ?? 'Invalid habit data.' });
		}

		const { error } = await updateHabit(locals.supabase, user.id, parsed.data);
		if (error) return fail(500, { error });
		return { success: true };
	},

	toggleCompletion: async ({ locals, request }) => {
		const user = requireUser(locals);
		if (!locals.supabase) return fail(500, { error: 'Database client unavailable.' });
		const formData = await request.formData();
		const parsed = toggleHabitCompletionSchema.safeParse({
			habitId: formData.get('habitId'),
			completedDate: formData.get('completedDate'),
			completed: formData.get('completed')
		});

		if (!parsed.success) {
			return fail(400, { error: 'Invalid completion request.' });
		}

		const { error } = await toggleHabitCompletion(
			locals.supabase,
			user.id,
			parsed.data.habitId,
			parsed.data.completedDate,
			parsed.data.completed
		);
		if (error) return fail(500, { error });
		return { success: true };
	},

	archive: async ({ locals, request }) => {
		const user = requireUser(locals);
		if (!locals.supabase) return fail(500, { error: 'Database client unavailable.' });
		const formData = await request.formData();
		const parsed = archiveHabitSchema.safeParse({
			id: formData.get('id'),
			isArchived: formData.get('isArchived')
		});

		if (!parsed.success) return fail(400, { error: 'Invalid archive request.' });

		const { error } = await setHabitArchived(
			locals.supabase,
			user.id,
			parsed.data.id,
			parsed.data.isArchived
		);
		if (error) return fail(500, { error });
		return { success: true };
	},

	delete: async ({ locals, request }) => {
		const user = requireUser(locals);
		if (!locals.supabase) return fail(500, { error: 'Database client unavailable.' });
		const formData = await request.formData();
		const parsed = deleteHabitSchema.safeParse({ id: formData.get('id') });
		if (!parsed.success) return fail(400, { error: 'Invalid habit ID.' });

		const { error } = await deleteHabit(locals.supabase, user.id, parsed.data.id);
		if (error) return fail(500, { error });
		return { success: true };
	}
};
