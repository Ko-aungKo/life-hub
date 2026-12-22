import { requireUser } from '$lib/server/auth';
import { listHabitsWithCompletions } from '$lib/server/habits';
import { listNotes } from '$lib/server/notes';
import { ensureRecurringOccurrences } from '$lib/server/recurrence';
import { listTasks } from '$lib/server/tasks';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	const user = requireUser(locals);
	const nowIso = new Date().toISOString();
	const serverToday = nowIso.slice(0, 10);

	if (!locals.supabase) {
		return {
			now: nowIso,
			serverToday,
			tasks: [],
			habits: [],
			completions: [],
			notes: []
		};
	}

	await ensureRecurringOccurrences(locals.supabase, user.id, serverToday);

	const [{ data: tasks }, { habits, completions }, { data: notes }] = await Promise.all([
		listTasks(locals.supabase, user.id),
		listHabitsWithCompletions(locals.supabase, user.id),
		listNotes(locals.supabase, user.id)
	]);

	return {
		now: nowIso,
		serverToday,
		tasks,
		habits: habits.filter((h) => !h.is_archived),
		completions,
		notes: notes.slice(0, 3)
	};
};
