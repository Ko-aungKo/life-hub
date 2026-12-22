import { z } from 'zod';
import type { RecurrenceFrequency, TaskRecurrenceRule } from '$lib/types/database';
import { taskPrioritySchema } from './schemas';

export const recurrenceFrequencySchema = z.enum(['daily', 'weekly', 'monthly', 'custom']);

const optionalTrimmedText = (max: number) =>
	z
		.string()
		.trim()
		.max(max)
		.optional()
		.transform((val) => (val && val.length > 0 ? val : null));

export const recurrenceRuleFormSchema = z
	.object({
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
		priority: taskPrioritySchema.default('medium'),
		category: optionalTrimmedText(60),
		dueTime: z
			.string()
			.trim()
			.optional()
			.transform((val) => (val && /^\d{2}:\d{2}(:\d{2})?$/.test(val) ? val : null)),
		frequency: recurrenceFrequencySchema,
		intervalCount: z.coerce.number().int().min(1).max(365).default(1),
		weekdays: z.array(z.coerce.number().int().min(0).max(6)).optional().default([]),
		monthDay: z
			.union([z.coerce.number().int().min(1).max(31), z.literal(''), z.null(), z.undefined()])
			.transform((val) => (typeof val === 'number' ? val : null)),
		startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Start date must be YYYY-MM-DD.'),
		endDate: z
			.string()
			.trim()
			.optional()
			.transform((val) => (val && /^\d{4}-\d{2}-\d{2}$/.test(val) ? val : null))
	})
	.refine((data) => !data.endDate || data.endDate >= data.startDate, {
		message: 'End date must be on or after start date.',
		path: ['endDate']
	});

export const toggleRecurrenceRuleSchema = z.object({
	id: z.string().uuid('Invalid rule ID.'),
	isActive: z.enum(['true', 'false']).transform((v) => v === 'true')
});

export const deleteRecurrenceRuleSchema = z.object({
	id: z.string().uuid('Invalid rule ID.')
});

function parseIsoDateUtc(dateStr: string): Date {
	const [y, m, d] = dateStr.split('-').map(Number);
	return new Date(Date.UTC(y, m - 1, d));
}

function formatIsoDateUtc(date: Date): string {
	return date.toISOString().slice(0, 10);
}

function daysBetweenUtc(a: Date, b: Date): number {
	return Math.round((b.getTime() - a.getTime()) / 86_400_000);
}

function daysInMonthUtc(year: number, monthIndexZeroBased: number): number {
	return new Date(Date.UTC(year, monthIndexZeroBased + 1, 0)).getUTCDate();
}

export function isScheduledOnDate(
	rule: Pick<
		TaskRecurrenceRule,
		'frequency' | 'interval_count' | 'weekdays' | 'month_day' | 'start_date' | 'end_date'
	>,
	dateStr: string
): boolean {
	if (dateStr < rule.start_date) return false;
	if (rule.end_date && dateStr > rule.end_date) return false;

	const start = parseIsoDateUtc(rule.start_date);
	const target = parseIsoDateUtc(dateStr);
	const interval = Math.max(1, rule.interval_count);

	if (rule.frequency === 'daily' || rule.frequency === 'custom') {
		const diff = daysBetweenUtc(start, target);
		return diff >= 0 && diff % interval === 0;
	}

	if (rule.frequency === 'weekly') {
		const targetWeekday = target.getUTCDay();
		const allowed = rule.weekdays.length > 0 ? rule.weekdays : [start.getUTCDay()];
		if (!allowed.includes(targetWeekday)) return false;

		// Align to start's Sunday-based week
		const startWeekAnchor = new Date(start.getTime() - start.getUTCDay() * 86_400_000);
		const targetWeekAnchor = new Date(target.getTime() - target.getUTCDay() * 86_400_000);
		const weekDiff = Math.round(daysBetweenUtc(startWeekAnchor, targetWeekAnchor) / 7);
		return weekDiff >= 0 && weekDiff % interval === 0;
	}

	if (rule.frequency === 'monthly') {
		const monthDiff =
			(target.getUTCFullYear() - start.getUTCFullYear()) * 12 +
			(target.getUTCMonth() - start.getUTCMonth());
		if (monthDiff < 0 || monthDiff % interval !== 0) return false;

		const desiredDay = rule.month_day ?? start.getUTCDate();
		const maxDay = daysInMonthUtc(target.getUTCFullYear(), target.getUTCMonth());
		const clampedDay = Math.min(desiredDay, maxDay);
		return target.getUTCDate() === clampedDay;
	}

	return false;
}

export function getPendingOccurrenceDates(
	rule: Pick<
		TaskRecurrenceRule,
		| 'frequency'
		| 'interval_count'
		| 'weekdays'
		| 'month_day'
		| 'start_date'
		| 'end_date'
		| 'is_active'
	>,
	upToDateStr: string,
	maxLookbackDays = 30
): string[] {
	if (!rule.is_active) return [];
	const endBound = rule.end_date && rule.end_date < upToDateStr ? rule.end_date : upToDateStr;
	if (endBound < rule.start_date) return [];

	const upToDate = parseIsoDateUtc(upToDateStr);
	const lookbackStart = new Date(upToDate.getTime() - maxLookbackDays * 86_400_000);
	const lookbackStr = formatIsoDateUtc(lookbackStart);
	const startBound = rule.start_date > lookbackStr ? rule.start_date : lookbackStr;

	const dates: string[] = [];
	let cursor = parseIsoDateUtc(startBound);
	const end = parseIsoDateUtc(endBound);

	while (cursor.getTime() <= end.getTime()) {
		const dateStr = formatIsoDateUtc(cursor);
		if (isScheduledOnDate(rule, dateStr)) {
			dates.push(dateStr);
		}
		cursor = new Date(cursor.getTime() + 86_400_000);
	}

	return dates;
}

export function buildOccurrenceDueAt(dateStr: string, dueTime: string | null): string {
	const timePart = dueTime ? (dueTime.length === 5 ? `${dueTime}:00` : dueTime) : '09:00:00';
	return `${dateStr}T${timePart}Z`;
}

export function formatRecurrenceSummary(
	frequency: RecurrenceFrequency,
	intervalCount: number
): string {
	if (intervalCount === 1) {
		if (frequency === 'daily') return 'Every day';
		if (frequency === 'weekly') return 'Every week';
		if (frequency === 'monthly') return 'Every month';
		return 'Custom';
	}
	const unit = frequency === 'weekly' ? 'weeks' : frequency === 'monthly' ? 'months' : 'days';
	return `Every ${intervalCount} ${unit}`;
}
