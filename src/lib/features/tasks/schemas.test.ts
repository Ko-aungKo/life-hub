import { describe, expect, it } from 'vitest';
import type { Task } from '$lib/types/database';
import { filterAndSortTasks, isTaskOverdue, taskFormSchema } from './schemas';

const baseTask = (overrides: Partial<Task> = {}): Task => ({
	id: '00000000-0000-0000-0000-000000000001',
	user_id: '00000000-0000-0000-0000-000000000099',
	recurrence_rule_id: null,
	occurrence_date: null,
	title: 'Sample task',
	description: '',
	due_at: null,
	priority: 'medium',
	status: 'pending',
	category: null,
	completed_at: null,
	created_at: '2026-12-20T10:00:00.000Z',
	updated_at: '2026-12-20T10:00:00.000Z',
	...overrides
});

describe('taskFormSchema', () => {
	it('validates a valid task payload', () => {
		const parsed = taskFormSchema.safeParse({
			title: '  Review PR  ',
			description: 'Check tests',
			priority: 'high',
			status: 'pending',
			category: 'Work',
			dueAt: '2026-12-22T14:00'
		});
		expect(parsed.success).toBe(true);
		if (parsed.success) {
			expect(parsed.data.title).toBe('Review PR');
			expect(parsed.data.category).toBe('Work');
			expect(parsed.data.dueAt).toBeTruthy();
		}
	});

	it('rejects empty title', () => {
		const parsed = taskFormSchema.safeParse({ title: '   ' });
		expect(parsed.success).toBe(false);
	});
});

describe('filterAndSortTasks', () => {
	const tasks: Task[] = [
		baseTask({
			id: '1',
			title: 'Overdue report',
			priority: 'low',
			status: 'pending',
			due_at: '2026-12-21T09:00:00.000Z',
			category: 'Work'
		}),
		baseTask({
			id: '2',
			title: 'Today workout',
			priority: 'high',
			status: 'in_progress',
			due_at: '2026-12-22T18:00:00.000Z',
			category: 'Health'
		}),
		baseTask({
			id: '3',
			title: 'Done groceries',
			priority: 'medium',
			status: 'completed',
			due_at: '2026-12-21T12:00:00.000Z',
			category: 'Personal'
		})
	];

	it('identifies overdue tasks excluding completed', () => {
		expect(isTaskOverdue(tasks[0], '2026-12-22')).toBe(true);
		expect(isTaskOverdue(tasks[2], '2026-12-22')).toBe(false);
	});

	it('filters by due=overdue and search query', () => {
		const result = filterAndSortTasks(tasks, {
			search: 'report',
			status: 'all',
			priority: 'all',
			category: 'all',
			due: 'overdue',
			sortBy: 'created_at',
			todayIsoDate: '2026-12-22'
		});
		expect(result.map((t) => t.id)).toEqual(['1']);
	});

	it('sorts by priority high -> medium -> low', () => {
		const result = filterAndSortTasks(tasks, {
			search: '',
			status: 'all',
			priority: 'all',
			category: 'all',
			due: 'all',
			sortBy: 'priority',
			todayIsoDate: '2026-12-22'
		});
		expect(result.map((t) => t.id)).toEqual(['2', '3', '1']);
	});
});
