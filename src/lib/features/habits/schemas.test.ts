import { describe, expect, it } from 'vitest';
import { calculateHabitStats, habitFormSchema, isHabitScheduledOnDate } from './schemas';

describe('habitFormSchema', () => {
	it('validates a valid daily habit', () => {
		const parsed = habitFormSchema.safeParse({
			name: 'Morning walk',
			frequency: 'daily',
			startDate: '2026-12-01'
		});
		expect(parsed.success).toBe(true);
	});

	it('rejects empty name', () => {
		const parsed = habitFormSchema.safeParse({
			name: '   ',
			frequency: 'daily',
			startDate: '2026-12-01'
		});
		expect(parsed.success).toBe(false);
	});
});

describe('calculateHabitStats', () => {
	it('calculates current and longest streaks for daily habits', () => {
		const habit = {
			frequency: 'daily' as const,
			selected_weekdays: [],
			start_date: '2026-12-15'
		};
		const stats = calculateHabitStats(
			habit,
			['2026-12-15', '2026-12-16', '2026-12-17', '2026-12-20', '2026-12-21', '2026-12-22'],
			'2026-12-22'
		);
		expect(stats.currentStreak).toBe(3);
		expect(stats.longestStreak).toBe(3);
		expect(stats.completedToday).toBe(true);
	});

	it('skips unscheduled weekdays without breaking streak', () => {
		// 2026-12-18 (Fri=5), 2026-12-21 (Mon=1)
		const habit = {
			frequency: 'weekdays' as const,
			selected_weekdays: [1, 5],
			start_date: '2026-12-18'
		};
		expect(isHabitScheduledOnDate(habit, '2026-12-19')).toBe(false);
		const stats = calculateHabitStats(habit, ['2026-12-18', '2026-12-21'], '2026-12-22');
		expect(stats.currentStreak).toBe(2);
		expect(stats.longestStreak).toBe(2);
		expect(stats.weeklyRate).toBe(100);
	});
});
