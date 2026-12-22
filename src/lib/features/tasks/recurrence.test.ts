import { describe, expect, it } from 'vitest';
import { getPendingOccurrenceDates, isScheduledOnDate } from './recurrence';

describe('isScheduledOnDate', () => {
	it('handles daily and custom intervals', () => {
		const rule = {
			frequency: 'custom' as const,
			interval_count: 3,
			weekdays: [],
			month_day: null,
			start_date: '2026-12-01',
			end_date: '2026-12-10'
		};
		expect(isScheduledOnDate(rule, '2026-12-01')).toBe(true);
		expect(isScheduledOnDate(rule, '2026-12-02')).toBe(false);
		expect(isScheduledOnDate(rule, '2026-12-04')).toBe(true);
		expect(isScheduledOnDate(rule, '2026-12-11')).toBe(false);
	});

	it('handles weekly schedules with specific weekdays', () => {
		// 2026-12-21 is Monday (1), 2026-12-23 is Wednesday (3)
		const rule = {
			frequency: 'weekly' as const,
			interval_count: 1,
			weekdays: [1, 3],
			month_day: null,
			start_date: '2026-12-21',
			end_date: null
		};
		expect(isScheduledOnDate(rule, '2026-12-21')).toBe(true);
		expect(isScheduledOnDate(rule, '2026-12-22')).toBe(false);
		expect(isScheduledOnDate(rule, '2026-12-23')).toBe(true);
	});

	it('clamps month-end dates to the last day of shorter months', () => {
		const rule = {
			frequency: 'monthly' as const,
			interval_count: 1,
			weekdays: [],
			month_day: 31,
			start_date: '2026-01-31',
			end_date: null
		};
		expect(isScheduledOnDate(rule, '2026-02-28')).toBe(true);
		expect(isScheduledOnDate(rule, '2026-03-31')).toBe(true);
		expect(isScheduledOnDate(rule, '2026-04-30')).toBe(true);
	});
});

describe('getPendingOccurrenceDates', () => {
	it('respects lookback window and active status', () => {
		const activeRule = {
			frequency: 'daily' as const,
			interval_count: 1,
			weekdays: [],
			month_day: null,
			start_date: '2026-12-20',
			end_date: null,
			is_active: true
		};
		expect(getPendingOccurrenceDates(activeRule, '2026-12-22')).toEqual([
			'2026-12-20',
			'2026-12-21',
			'2026-12-22'
		]);
		expect(getPendingOccurrenceDates({ ...activeRule, is_active: false }, '2026-12-22')).toEqual(
			[]
		);
	});
});
