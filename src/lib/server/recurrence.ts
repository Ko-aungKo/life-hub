import type { SupabaseClient } from '@supabase/supabase-js';
import type {
	Database,
	RecurrenceFrequency,
	TaskPriority,
	TaskRecurrenceRule
} from '$lib/types/database';
import { buildOccurrenceDueAt, getPendingOccurrenceDates } from '$lib/features/tasks/recurrence';

const RULE_COLUMNS =
	'id, user_id, title, description, priority, category, due_time, frequency, interval_count, weekdays, month_day, start_date, end_date, is_active, created_at, updated_at';

export async function listRecurrenceRules(
	supabase: SupabaseClient<Database>,
	userId: string
): Promise<{ data: TaskRecurrenceRule[]; error: string | null }> {
	const { data, error } = await supabase
		.from('task_recurrence_rules')
		.select(RULE_COLUMNS)
		.eq('user_id', userId)
		.order('created_at', { ascending: false });

	if (error) {
		return { data: [], error: 'Unable to load recurrence rules.' };
	}
	return { data: data ?? [], error: null };
}

export async function createRecurrenceRule(
	supabase: SupabaseClient<Database>,
	userId: string,
	input: {
		title: string;
		description: string;
		priority: TaskPriority;
		category: string | null;
		dueTime: string | null;
		frequency: RecurrenceFrequency;
		intervalCount: number;
		weekdays: number[];
		monthDay: number | null;
		startDate: string;
		endDate: string | null;
	}
): Promise<{ data: TaskRecurrenceRule | null; error: string | null }> {
	const { data, error } = await supabase
		.from('task_recurrence_rules')
		.insert({
			user_id: userId,
			title: input.title,
			description: input.description,
			priority: input.priority,
			category: input.category,
			due_time: input.dueTime,
			frequency: input.frequency,
			interval_count: input.intervalCount,
			weekdays: input.weekdays,
			month_day: input.monthDay,
			start_date: input.startDate,
			end_date: input.endDate,
			is_active: true
		})
		.select(RULE_COLUMNS)
		.single();

	if (error) {
		return { data: null, error: 'Unable to create recurring schedule.' };
	}
	return { data, error: null };
}

export async function setRecurrenceRuleActive(
	supabase: SupabaseClient<Database>,
	userId: string,
	ruleId: string,
	isActive: boolean
): Promise<{ error: string | null }> {
	const { error } = await supabase
		.from('task_recurrence_rules')
		.update({ is_active: isActive })
		.eq('id', ruleId)
		.eq('user_id', userId);

	return { error: error ? 'Unable to update recurring schedule.' : null };
}

export async function deleteRecurrenceRule(
	supabase: SupabaseClient<Database>,
	userId: string,
	ruleId: string
): Promise<{ error: string | null }> {
	const { error } = await supabase
		.from('task_recurrence_rules')
		.delete()
		.eq('id', ruleId)
		.eq('user_id', userId);

	return { error: error ? 'Unable to delete recurring schedule.' : null };
}

export async function ensureRecurringOccurrences(
	supabase: SupabaseClient<Database>,
	userId: string,
	upToDateStr: string
): Promise<void> {
	const { data: rules } = await supabase
		.from('task_recurrence_rules')
		.select(RULE_COLUMNS)
		.eq('user_id', userId)
		.eq('is_active', true);

	if (!rules || rules.length === 0) return;

	const rows: Database['public']['Tables']['tasks']['Insert'][] = [];
	for (const rule of rules) {
		const dates = getPendingOccurrenceDates(rule, upToDateStr);
		for (const dateStr of dates) {
			rows.push({
				user_id: userId,
				recurrence_rule_id: rule.id,
				occurrence_date: dateStr,
				title: rule.title,
				description: rule.description,
				due_at: buildOccurrenceDueAt(dateStr, rule.due_time),
				priority: rule.priority,
				status: 'pending',
				category: rule.category
			});
		}
	}

	if (rows.length === 0) return;

	await supabase.from('tasks').upsert(rows, {
		onConflict: 'user_id,recurrence_rule_id,occurrence_date',
		ignoreDuplicates: true
	});
}
