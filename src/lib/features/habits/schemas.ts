import { z } from 'zod';
import type { Habit } from '$lib/types/database';

export const habitFrequencySchema = z.enum(['daily', 'weekdays']);

export const habitFormSchema = z.object({
	name: z
		.string()
		.trim()
		.min(1, 'Habit name is required.')
		.max(120, 'Habit name must be 120 characters or fewer.'),
	description: z
		.string()
		.trim()
		.max(1000, 'Description must be 1000 characters or fewer.')
		.optional()
		.default(''),
	icon: z.string().trim().max(40).optional().default('check-circle'),
	color: z.string().trim().max(30).optional().default('emerald'),
	frequency: habitFrequencySchema.default('daily'),
	selectedWeekdays: z.array(z.coerce.number().int().min(0).max(6)).optional().default([]),
	startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Start date must be YYYY-MM-DD.')
});

export const updateHabitSchema = habitFormSchema.extend({
	id: z.string().uuid('Invalid habit ID.')
});

export const toggleHabitCompletionSchema = z.object({
	habitId: z.string().uuid('Invalid habit ID.'),
	completedDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD.'),
	completed: z.enum(['true', 'false']).transform((v) => v === 'true')
});

export const archiveHabitSchema = z.object({
	id: z.string().uuid('Invalid habit ID.'),
	isArchived: z.enum(['true', 'false']).transform((v) => v === 'true')
});

export const deleteHabitSchema = z.object({
	id: z.string().uuid('Invalid habit ID.')
});

function parseIsoDateUtc(dateStr: string): Date {
	const [y, m, d] = dateStr.split('-').map(Number);
	return new Date(Date.UTC(y, m - 1, d));
}

function formatIsoDateUtc(date: Date): string {
	return date.toISOString().slice(0, 10);
}

export function getLastNDays(todayIsoDate: string, count: number): string[] {
	const end = parseIsoDateUtc(todayIsoDate);
	const days: string[] = [];
	for (let i = count - 1; i >= 0; i--) {
		days.push(formatIsoDateUtc(new Date(end.getTime() - i * 86_400_000)));
	}
	return days;
}

export function isHabitScheduledOnDate(
	habit: Pick<Habit, 'frequency' | 'selected_weekdays' | 'start_date'>,
	dateStr: string
): boolean {
	if (dateStr < habit.start_date) return false;
	if (habit.frequency === 'daily') return true;
	const weekday = parseIsoDateUtc(dateStr).getUTCDay();
	if (habit.selected_weekdays.length === 0) return true;
	return habit.selected_weekdays.includes(weekday);
}

export interface HabitStats {
	currentStreak: number;
	longestStreak: number;
	weeklyRate: number;
	monthlyRate: number;
	completedToday: boolean;
}

export function calculateHabitStats(
	habit: Pick<Habit, 'frequency' | 'selected_weekdays' | 'start_date'>,
	completedDates: Set<string> | string[],
	todayIsoDate: string
): HabitStats {
	const completedSet = completedDates instanceof Set ? completedDates : new Set(completedDates);
	const completedToday = completedSet.has(todayIsoDate);

	// Walk from start_date (or up to 365 days back) to todayIsoDate for longestStreak
	const today = parseIsoDateUtc(todayIsoDate);
	const minDate = formatIsoDateUtc(new Date(today.getTime() - 365 * 86_400_000));
	const scanStart = habit.start_date > minDate ? habit.start_date : minDate;

	let longestStreak = 0;
	let running = 0;
	let cursor = parseIsoDateUtc(scanStart);
	while (cursor.getTime() <= today.getTime()) {
		const dateStr = formatIsoDateUtc(cursor);
		if (isHabitScheduledOnDate(habit, dateStr)) {
			if (completedSet.has(dateStr)) {
				running += 1;
				if (running > longestStreak) longestStreak = running;
			} else {
				running = 0;
			}
		}
		cursor = new Date(cursor.getTime() + 86_400_000);
	}

	// Current streak: walk backwards from todayIsoDate; allow today to be incomplete
	let currentStreak = 0;
	let backCursor = today;
	const startBound = parseIsoDateUtc(scanStart);
	while (backCursor.getTime() >= startBound.getTime()) {
		const dateStr = formatIsoDateUtc(backCursor);
		if (isHabitScheduledOnDate(habit, dateStr)) {
			if (completedSet.has(dateStr)) {
				currentStreak += 1;
			} else if (dateStr !== todayIsoDate) {
				break;
			}
		}
		backCursor = new Date(backCursor.getTime() - 86_400_000);
	}

	const computeRate = (daysCount: number): number => {
		const days = getLastNDays(todayIsoDate, daysCount);
		let scheduled = 0;
		let done = 0;
		for (const d of days) {
			if (isHabitScheduledOnDate(habit, d)) {
				scheduled += 1;
				if (completedSet.has(d)) done += 1;
			}
		}
		return scheduled === 0 ? 0 : Math.round((done / scheduled) * 100);
	};

	return {
		currentStreak,
		longestStreak,
		weeklyRate: computeRate(7),
		monthlyRate: computeRate(30),
		completedToday
	};
}
