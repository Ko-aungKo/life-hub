import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database, Task, TaskPriority, TaskStatus } from '$lib/types/database';

const TASK_COLUMNS =
	'id, user_id, recurrence_rule_id, occurrence_date, title, description, due_at, priority, status, category, completed_at, created_at, updated_at';

export async function listTasks(
	supabase: SupabaseClient<Database>,
	userId: string
): Promise<{ data: Task[]; error: string | null }> {
	const { data, error } = await supabase
		.from('tasks')
		.select(TASK_COLUMNS)
		.eq('user_id', userId)
		.order('created_at', { ascending: false });

	if (error) {
		return { data: [], error: 'Unable to load tasks right now.' };
	}
	return { data: data ?? [], error: null };
}

export async function createTask(
	supabase: SupabaseClient<Database>,
	userId: string,
	input: {
		title: string;
		description: string;
		dueAt: string | null;
		priority: TaskPriority;
		status: TaskStatus;
		category: string | null;
	}
): Promise<{ data: Task | null; error: string | null }> {
	const completedAt = input.status === 'completed' ? new Date().toISOString() : null;
	const { data, error } = await supabase
		.from('tasks')
		.insert({
			user_id: userId,
			title: input.title,
			description: input.description,
			due_at: input.dueAt,
			priority: input.priority,
			status: input.status,
			category: input.category,
			completed_at: completedAt
		})
		.select(TASK_COLUMNS)
		.single();

	if (error) {
		return { data: null, error: 'Unable to create task.' };
	}
	return { data, error: null };
}

export async function updateTask(
	supabase: SupabaseClient<Database>,
	userId: string,
	input: {
		id: string;
		title: string;
		description: string;
		dueAt: string | null;
		priority: TaskPriority;
		status: TaskStatus;
		category: string | null;
	}
): Promise<{ data: Task | null; error: string | null }> {
	const completedAt = input.status === 'completed' ? new Date().toISOString() : null;
	const { data, error } = await supabase
		.from('tasks')
		.update({
			title: input.title,
			description: input.description,
			due_at: input.dueAt,
			priority: input.priority,
			status: input.status,
			category: input.category,
			completed_at: completedAt
		})
		.eq('id', input.id)
		.eq('user_id', userId)
		.select(TASK_COLUMNS)
		.single();

	if (error) {
		return { data: null, error: 'Unable to update task.' };
	}
	return { data, error: null };
}

export async function setTaskStatus(
	supabase: SupabaseClient<Database>,
	userId: string,
	taskId: string,
	status: TaskStatus
): Promise<{ error: string | null }> {
	const completedAt = status === 'completed' ? new Date().toISOString() : null;
	const { error } = await supabase
		.from('tasks')
		.update({ status, completed_at: completedAt })
		.eq('id', taskId)
		.eq('user_id', userId);

	return { error: error ? 'Unable to update task status.' : null };
}

export async function deleteTask(
	supabase: SupabaseClient<Database>,
	userId: string,
	taskId: string
): Promise<{ error: string | null }> {
	const { error } = await supabase.from('tasks').delete().eq('id', taskId).eq('user_id', userId);
	return { error: error ? 'Unable to delete task.' : null };
}
