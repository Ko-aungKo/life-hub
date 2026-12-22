import { z } from 'zod';
import type { Task, TaskPriority, TaskStatus } from '$lib/types/database';

export const taskPrioritySchema = z.enum(['low', 'medium', 'high']);
export const taskStatusSchema = z.enum(['pending', 'in_progress', 'completed']);

const optionalTrimmedText = (max: number) =>
	z
		.string()
		.trim()
		.max(max)
		.optional()
		.transform((val) => (val && val.length > 0 ? val : null));

export const taskFormSchema = z.object({
	title: z
		.string()
		.trim()
		.min(1, 'Title is required.')
		.max(200, 'Title must be 200 characters or fewer.'),
	description: z
		.string()
		.trim()
		.max(2000, 'Description must be 2000 characters or fewer.')
		.optional()
		.default(''),
	dueAt: z
		.string()
		.trim()
		.optional()
		.transform((val) => {
			if (!val) return null;
			const parsed = new Date(val);
			return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
		}),
	priority: taskPrioritySchema.default('medium'),
	status: taskStatusSchema.default('pending'),
	category: optionalTrimmedText(60)
});

export const updateTaskSchema = taskFormSchema.extend({
	id: z.string().uuid('Invalid task ID.')
});

export const toggleTaskStatusSchema = z.object({
	id: z.string().uuid('Invalid task ID.'),
	status: taskStatusSchema
});

export const deleteTaskSchema = z.object({
	id: z.string().uuid('Invalid task ID.')
});

export type TaskFilterDue = 'all' | 'overdue' | 'today' | 'upcoming' | 'no_due';
export type TaskSortBy = 'due_at' | 'priority' | 'created_at';

export interface TaskFilterOptions {
	search: string;
	status: TaskStatus | 'all';
	priority: TaskPriority | 'all';
	category: string;
	due: TaskFilterDue;
	sortBy: TaskSortBy;
	todayIsoDate: string;
}

const priorityRank: Record<TaskPriority, number> = {
	high: 0,
	medium: 1,
	low: 2
};

export function toLocalDateKey(isoTimestamp: string): string {
	return isoTimestamp.slice(0, 10);
}

export function isTaskOverdue(task: Task, todayIsoDate: string): boolean {
	if (task.status === 'completed' || !task.due_at) return false;
	return toLocalDateKey(task.due_at) < todayIsoDate;
}

export function filterAndSortTasks(tasks: Task[], options: TaskFilterOptions): Task[] {
	const query = options.search.trim().toLowerCase();
	const filtered = tasks.filter((task) => {
		if (query) {
			const matchesTitle = task.title.toLowerCase().includes(query);
			const matchesDesc = task.description.toLowerCase().includes(query);
			const matchesCat = (task.category ?? '').toLowerCase().includes(query);
			if (!matchesTitle && !matchesDesc && !matchesCat) return false;
		}
		if (options.status !== 'all' && task.status !== options.status) return false;
		if (options.priority !== 'all' && task.priority !== options.priority) return false;
		if (options.category !== 'all' && (task.category ?? '') !== options.category) return false;

		if (options.due !== 'all') {
			if (options.due === 'no_due') {
				if (task.due_at !== null) return false;
			} else if (!task.due_at) {
				return false;
			} else {
				const dueKey = toLocalDateKey(task.due_at);
				if (
					options.due === 'overdue' &&
					!(task.status !== 'completed' && dueKey < options.todayIsoDate)
				)
					return false;
				if (options.due === 'today' && dueKey !== options.todayIsoDate) return false;
				if (options.due === 'upcoming' && dueKey <= options.todayIsoDate) return false;
			}
		}
		return true;
	});

	return [...filtered].sort((a, b) => {
		if (options.sortBy === 'priority') {
			const diff = priorityRank[a.priority] - priorityRank[b.priority];
			if (diff !== 0) return diff;
		} else if (options.sortBy === 'due_at') {
			if (a.due_at && b.due_at) {
				const diff = a.due_at.localeCompare(b.due_at);
				if (diff !== 0) return diff;
			} else if (a.due_at) {
				return -1;
			} else if (b.due_at) {
				return 1;
			}
		}
		return b.created_at.localeCompare(a.created_at);
	});
}
