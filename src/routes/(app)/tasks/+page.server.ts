import { fail } from '@sveltejs/kit';
import { requireUser } from '$lib/server/auth';
import { createTask, deleteTask, listTasks, setTaskStatus, updateTask } from '$lib/server/tasks';
import {
	createRecurrenceRule,
	deleteRecurrenceRule,
	ensureRecurringOccurrences,
	listRecurrenceRules,
	setRecurrenceRuleActive
} from '$lib/server/recurrence';
import {
	deleteTaskSchema,
	taskFormSchema,
	toggleTaskStatusSchema,
	updateTaskSchema
} from '$lib/features/tasks/schemas';
import {
	deleteRecurrenceRuleSchema,
	recurrenceRuleFormSchema,
	toggleRecurrenceRuleSchema
} from '$lib/features/tasks/recurrence';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	const user = requireUser(locals);
	const serverToday = new Date().toISOString().slice(0, 10);
	if (!locals.supabase) {
		return {
			tasks: [],
			recurrenceRules: [],
			loadError: 'Database client unavailable.',
			serverToday
		};
	}
	await ensureRecurringOccurrences(locals.supabase, user.id, serverToday);
	const [{ data: tasks, error: tasksError }, { data: recurrenceRules, error: rulesError }] =
		await Promise.all([
			listTasks(locals.supabase, user.id),
			listRecurrenceRules(locals.supabase, user.id)
		]);
	return {
		tasks,
		recurrenceRules,
		loadError: tasksError ?? rulesError,
		serverToday
	};
};

export const actions: Actions = {
	create: async ({ locals, request }) => {
		const user = requireUser(locals);
		if (!locals.supabase) return fail(500, { error: 'Database client unavailable.' });
		const formData = await request.formData();
		const parsed = taskFormSchema.safeParse({
			title: formData.get('title'),
			description: formData.get('description'),
			dueAt: formData.get('dueAt'),
			priority: formData.get('priority'),
			status: formData.get('status'),
			category: formData.get('category')
		});

		if (!parsed.success) {
			return fail(400, { error: parsed.error.issues[0]?.message ?? 'Invalid task data.' });
		}

		const { error } = await createTask(locals.supabase, user.id, parsed.data);
		if (error) return fail(500, { error });
		return { success: true };
	},

	update: async ({ locals, request }) => {
		const user = requireUser(locals);
		if (!locals.supabase) return fail(500, { error: 'Database client unavailable.' });
		const formData = await request.formData();
		const parsed = updateTaskSchema.safeParse({
			id: formData.get('id'),
			title: formData.get('title'),
			description: formData.get('description'),
			dueAt: formData.get('dueAt'),
			priority: formData.get('priority'),
			status: formData.get('status'),
			category: formData.get('category')
		});

		if (!parsed.success) {
			return fail(400, { error: parsed.error.issues[0]?.message ?? 'Invalid task data.' });
		}

		const { error } = await updateTask(locals.supabase, user.id, parsed.data);
		if (error) return fail(500, { error });
		return { success: true };
	},

	toggleStatus: async ({ locals, request }) => {
		const user = requireUser(locals);
		if (!locals.supabase) return fail(500, { error: 'Database client unavailable.' });
		const formData = await request.formData();
		const parsed = toggleTaskStatusSchema.safeParse({
			id: formData.get('id'),
			status: formData.get('status')
		});

		if (!parsed.success) {
			return fail(400, { error: 'Invalid task status update.' });
		}

		const { error } = await setTaskStatus(
			locals.supabase,
			user.id,
			parsed.data.id,
			parsed.data.status
		);
		if (error) return fail(500, { error });
		return { success: true };
	},

	delete: async ({ locals, request }) => {
		const user = requireUser(locals);
		if (!locals.supabase) return fail(500, { error: 'Database client unavailable.' });
		const formData = await request.formData();
		const parsed = deleteTaskSchema.safeParse({
			id: formData.get('id')
		});

		if (!parsed.success) {
			return fail(400, { error: 'Invalid task ID.' });
		}

		const { error } = await deleteTask(locals.supabase, user.id, parsed.data.id);
		if (error) return fail(500, { error });
		return { success: true };
	},

	createRecurrence: async ({ locals, request }) => {
		const user = requireUser(locals);
		if (!locals.supabase) return fail(500, { error: 'Database client unavailable.' });
		const formData = await request.formData();
		const parsed = recurrenceRuleFormSchema.safeParse({
			title: formData.get('title'),
			description: formData.get('description'),
			priority: formData.get('priority'),
			category: formData.get('category'),
			dueTime: formData.get('dueTime'),
			frequency: formData.get('frequency'),
			intervalCount: formData.get('intervalCount'),
			weekdays: formData.getAll('weekdays'),
			monthDay: formData.get('monthDay'),
			startDate: formData.get('startDate'),
			endDate: formData.get('endDate')
		});

		if (!parsed.success) {
			return fail(400, { error: parsed.error.issues[0]?.message ?? 'Invalid schedule data.' });
		}

		const { error } = await createRecurrenceRule(locals.supabase, user.id, parsed.data);
		if (error) return fail(500, { error });
		await ensureRecurringOccurrences(
			locals.supabase,
			user.id,
			new Date().toISOString().slice(0, 10)
		);
		return { success: true };
	},

	toggleRecurrence: async ({ locals, request }) => {
		const user = requireUser(locals);
		if (!locals.supabase) return fail(500, { error: 'Database client unavailable.' });
		const formData = await request.formData();
		const parsed = toggleRecurrenceRuleSchema.safeParse({
			id: formData.get('id'),
			isActive: formData.get('isActive')
		});

		if (!parsed.success) {
			return fail(400, { error: 'Invalid schedule update.' });
		}

		const { error } = await setRecurrenceRuleActive(
			locals.supabase,
			user.id,
			parsed.data.id,
			parsed.data.isActive
		);
		if (error) return fail(500, { error });
		return { success: true };
	},

	deleteRecurrence: async ({ locals, request }) => {
		const user = requireUser(locals);
		if (!locals.supabase) return fail(500, { error: 'Database client unavailable.' });
		const formData = await request.formData();
		const parsed = deleteRecurrenceRuleSchema.safeParse({
			id: formData.get('id')
		});

		if (!parsed.success) {
			return fail(400, { error: 'Invalid schedule ID.' });
		}

		const { error } = await deleteRecurrenceRule(locals.supabase, user.id, parsed.data.id);
		if (error) return fail(500, { error });
		return { success: true };
	}
};
