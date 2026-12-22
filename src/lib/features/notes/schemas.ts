import { z } from 'zod';
import type { Note } from '$lib/types/database';

const optionalTrimmedText = (max: number) =>
	z
		.string()
		.trim()
		.max(max)
		.optional()
		.transform((val) => (val && val.length > 0 ? val : null));

export function parseTags(raw: string | null | undefined): string[] {
	if (!raw) return [];
	const seen = new Set<string>();
	for (const part of raw.split(',')) {
		const trimmed = part.trim().slice(0, 30);
		if (trimmed) seen.add(trimmed);
	}
	return Array.from(seen).slice(0, 15);
}

export const noteFormSchema = z.object({
	title: z
		.string()
		.trim()
		.min(1, 'Title is required.')
		.max(200, 'Title must be 200 characters or fewer.'),
	content: z
		.string()
		.max(50000, 'Content must be 50,000 characters or fewer.')
		.optional()
		.default(''),
	category: optionalTrimmedText(60),
	tags: z
		.string()
		.optional()
		.transform((val) => parseTags(val)),
	isPinned: z
		.union([
			z.literal('on'),
			z.literal('true'),
			z.literal('false'),
			z.boolean(),
			z.null(),
			z.undefined()
		])
		.transform((val) => val === 'on' || val === 'true' || val === true)
});

export const updateNoteSchema = noteFormSchema.extend({
	id: z.string().uuid('Invalid note ID.')
});

export const togglePinNoteSchema = z.object({
	id: z.string().uuid('Invalid note ID.'),
	isPinned: z.enum(['true', 'false']).transform((v) => v === 'true')
});

export const deleteNoteSchema = z.object({
	id: z.string().uuid('Invalid note ID.')
});

export type NoteSortBy = 'updated_at' | 'created_at';

export interface NoteFilterOptions {
	search: string;
	category: string;
	tag: string;
	sortBy: NoteSortBy;
}

export function filterAndSortNotes(notes: Note[], options: NoteFilterOptions): Note[] {
	const query = options.search.trim().toLowerCase();
	const filtered = notes.filter((note) => {
		if (query) {
			const inTitle = note.title.toLowerCase().includes(query);
			const inContent = note.content.toLowerCase().includes(query);
			const inTags = note.tags.some((t) => t.toLowerCase().includes(query));
			if (!inTitle && !inContent && !inTags) return false;
		}
		if (options.category !== 'all' && (note.category ?? '') !== options.category) return false;
		if (options.tag !== 'all' && !note.tags.includes(options.tag)) return false;
		return true;
	});

	return [...filtered].sort((a, b) => {
		if (a.is_pinned !== b.is_pinned) return a.is_pinned ? -1 : 1;
		return options.sortBy === 'created_at'
			? b.created_at.localeCompare(a.created_at)
			: b.updated_at.localeCompare(a.updated_at);
	});
}
