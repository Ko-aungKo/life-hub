import { describe, expect, it } from 'vitest';
import type { Note } from '$lib/types/database';
import { filterAndSortNotes, noteFormSchema, parseTags } from './schemas';

const baseNote = (overrides: Partial<Note> = {}): Note => ({
	id: '00000000-0000-0000-0000-000000000001',
	user_id: '00000000-0000-0000-0000-000000000099',
	title: 'Note',
	content: '',
	category: null,
	tags: [],
	is_pinned: false,
	created_at: '2026-12-20T10:00:00.000Z',
	updated_at: '2026-12-20T10:00:00.000Z',
	...overrides
});

describe('noteFormSchema', () => {
	it('parses tags and pinned flag', () => {
		const parsed = noteFormSchema.safeParse({
			title: 'Meeting notes',
			content: 'Action items',
			category: 'Work',
			tags: 'sprint, planning, sprint',
			isPinned: 'on'
		});
		expect(parsed.success).toBe(true);
		if (parsed.success) {
			expect(parsed.data.tags).toEqual(['sprint', 'planning']);
			expect(parsed.data.isPinned).toBe(true);
		}
	});

	it('parses empty tags cleanly', () => {
		expect(parseTags(' , , ')).toEqual([]);
	});
});

describe('filterAndSortNotes', () => {
	const notes: Note[] = [
		baseNote({
			id: '1',
			title: 'Grocery list',
			content: 'Milk, eggs',
			category: 'Personal',
			tags: ['home'],
			is_pinned: false,
			updated_at: '2026-12-22T12:00:00.000Z'
		}),
		baseNote({
			id: '2',
			title: 'Architecture ideas',
			content: 'Use server-first loading',
			category: 'Work',
			tags: ['dev'],
			is_pinned: true,
			updated_at: '2026-12-21T12:00:00.000Z'
		})
	];

	it('keeps pinned notes first', () => {
		const sorted = filterAndSortNotes(notes, {
			search: '',
			category: 'all',
			tag: 'all',
			sortBy: 'updated_at'
		});
		expect(sorted.map((n) => n.id)).toEqual(['2', '1']);
	});

	it('searches by title and content', () => {
		const result = filterAndSortNotes(notes, {
			search: 'server-first',
			category: 'all',
			tag: 'all',
			sortBy: 'updated_at'
		});
		expect(result.map((n) => n.id)).toEqual(['2']);
	});
});
