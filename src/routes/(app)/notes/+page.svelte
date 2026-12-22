<script lang="ts">
	import { SvelteSet } from 'svelte/reactivity';
	import { enhance } from '$app/forms';
	import { fromAction } from 'svelte/attachments';
	import type { SubmitFunction } from '@sveltejs/kit';
	import { Pencil, Pin, PinOff, Plus, Search, Trash2 } from '@lucide/svelte';
	import { Button } from '$lib/components/ui/button';
	import ConfirmDialog from '$lib/components/ConfirmDialog.svelte';
	import NoteFormDialog from '$lib/features/notes/NoteFormDialog.svelte';
	import { filterAndSortNotes, type NoteSortBy } from '$lib/features/notes/schemas';
	import type { Note } from '$lib/types/database';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let search = $state('');
	let categoryFilter = $state('all');
	let tagFilter = $state('all');
	let sortBy = $state<NoteSortBy>('updated_at');

	let formOpen = $state(false);
	let editingNote = $state<Note | null>(null);
	let deleteTarget = $state<Note | null>(null);
	let deleteOpen = $state(false);
	let deletePending = $state(false);
	let toastMessage = $state('');
	let actionError = $state('');
	let deleteFormEl: HTMLFormElement | undefined = $state();

	function showToast(msg: string) {
		toastMessage = msg;
		setTimeout(() => {
			if (toastMessage === msg) toastMessage = '';
		}, 3000);
	}

	let categories = $derived.by(() => {
		const set = new SvelteSet<string>();
		for (const n of data.notes) {
			if (n.category) set.add(n.category);
		}
		return Array.from(set).sort();
	});

	let tags = $derived.by(() => {
		const set = new SvelteSet<string>();
		for (const n of data.notes) {
			for (const t of n.tags) set.add(t);
		}
		return Array.from(set).sort();
	});

	let filteredNotes = $derived(
		filterAndSortNotes(data.notes, {
			search,
			category: categoryFilter,
			tag: tagFilter,
			sortBy
		})
	);

	const pinSubmit: SubmitFunction<
		Record<string, unknown> | undefined,
		Record<string, unknown> | undefined
	> = () => {
		actionError = '';
		return async ({ result, update }) => {
			if (result.type === 'failure') {
				const res = result.data as { error?: string } | undefined;
				actionError = res?.error ?? 'Unable to update note.';
				return;
			}
			await update();
		};
	};

	const deleteSubmit: SubmitFunction<
		Record<string, unknown> | undefined,
		Record<string, unknown> | undefined
	> = () => {
		deletePending = true;
		actionError = '';
		return async ({ result, update }) => {
			try {
				if (result.type === 'failure') {
					const res = result.data as { error?: string } | undefined;
					actionError = res?.error ?? 'Unable to delete note.';
					return;
				}
				await update();
				deleteOpen = false;
				deleteTarget = null;
				showToast('Note deleted.');
			} finally {
				deletePending = false;
			}
		};
	};
</script>

<svelte:head>
	<title>Notes — LifeHub</title>
</svelte:head>

<div class="mx-auto max-w-6xl space-y-6">
	<div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
		<div>
			<h1 class="text-2xl font-semibold tracking-tight">Notes</h1>
			<p class="mt-1 text-sm text-muted-foreground">
				Keep quick thoughts, meeting notes, and pinned references organized.
			</p>
		</div>
		<Button
			type="button"
			class="min-h-11 gap-2"
			onclick={() => {
				editingNote = null;
				formOpen = true;
			}}
		>
			<Plus class="size-4" />
			New note
		</Button>
	</div>

	{#if toastMessage}
		<div
			role="status"
			class="rounded-lg border border-primary/30 bg-primary/10 px-4 py-2.5 text-sm text-foreground"
		>
			{toastMessage}
		</div>
	{/if}

	{#if data.loadError || actionError}
		<div
			role="alert"
			class="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-2.5 text-sm text-destructive"
		>
			{data.loadError ?? actionError}
		</div>
	{/if}

	<div class="panel p-5">
		<div class="grid gap-3 md:grid-cols-4">
			<div class="relative md:col-span-2">
				<Search
					class="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
				/>
				<input
					type="search"
					bind:value={search}
					placeholder="Search notes..."
					aria-label="Search notes"
					class="field pl-9"
				/>
			</div>

			<select bind:value={categoryFilter} aria-label="Filter by category" class="field">
				<option value="all">All categories</option>
				{#each categories as cat (cat)}
					<option value={cat}>{cat}</option>
				{/each}
			</select>

			<select bind:value={sortBy} aria-label="Sort notes" class="field">
				<option value="updated_at">Sort: Last updated</option>
				<option value="created_at">Sort: Created date</option>
			</select>
		</div>

		{#if tags.length > 0}
			<div class="mt-3 flex flex-wrap items-center gap-2">
				<span class="text-xs text-muted-foreground">Tag:</span>
				<button
					type="button"
					class="rounded-full px-3 py-1 text-xs font-medium transition-colors {tagFilter === 'all'
						? 'bg-primary text-primary-foreground'
						: 'bg-muted text-muted-foreground hover:text-foreground'}"
					onclick={() => (tagFilter = 'all')}
				>
					All
				</button>
				{#each tags as tag (tag)}
					<button
						type="button"
						class="rounded-full px-3 py-1 text-xs font-medium transition-colors {tagFilter === tag
							? 'bg-primary text-primary-foreground'
							: 'bg-muted text-muted-foreground hover:text-foreground'}"
						onclick={() => (tagFilter = tag)}
					>
						#{tag}
					</button>
				{/each}
			</div>
		{/if}
	</div>

	{#if filteredNotes.length === 0}
		<div class="panel p-10 text-center">
			<p class="text-base font-medium">No notes match your view</p>
			<p class="mt-1 text-sm text-muted-foreground">
				{data.notes.length === 0
					? 'Create your first note to get started.'
					: 'Try clearing a filter or search term.'}
			</p>
			{#if data.notes.length === 0}
				<Button
					type="button"
					class="mt-4 min-h-11"
					onclick={() => {
						editingNote = null;
						formOpen = true;
					}}
				>
					Create note
				</Button>
			{/if}
		</div>
	{:else}
		<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
			{#each filteredNotes as note (note.id)}
				<article class="panel flex flex-col justify-between gap-4 p-5">
					<div>
						<div class="flex items-start justify-between gap-2">
							<h2 class="font-semibold">{note.title}</h2>
							{#if note.is_pinned}
								<span
									class="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary/15 px-2 py-0.5 text-[11px] font-medium text-primary"
								>
									<Pin class="size-3" />
									Pinned
								</span>
							{/if}
						</div>

						{#if note.content}
							<p class="mt-2 line-clamp-4 whitespace-pre-line text-sm text-muted-foreground">
								{note.content}
							</p>
						{/if}

						{#if note.category || note.tags.length > 0}
							<div class="mt-3 flex flex-wrap gap-1.5 text-xs">
								{#if note.category}
									<span class="rounded-full bg-muted px-2.5 py-0.5 text-muted-foreground">
										{note.category}
									</span>
								{/if}
								{#each note.tags as tag (tag)}
									<span class="rounded-full bg-muted/60 px-2 py-0.5 text-muted-foreground">
										#{tag}
									</span>
								{/each}
							</div>
						{/if}
					</div>

					<div class="flex items-center justify-between border-t border-border pt-3">
						<span class="text-xs text-muted-foreground">
							{new Date(note.updated_at).toLocaleDateString(undefined, {
								month: 'short',
								day: 'numeric'
							})}
						</span>
						<div class="flex items-center gap-1">
							<form
								method="POST"
								action="?/togglePin"
								{@attach fromAction(enhance, () => pinSubmit)}
							>
								<input type="hidden" name="id" value={note.id} />
								<input type="hidden" name="isPinned" value={note.is_pinned ? 'false' : 'true'} />
								<Button
									type="submit"
									variant="ghost"
									size="icon"
									class="size-9"
									aria-label={note.is_pinned ? `Unpin ${note.title}` : `Pin ${note.title}`}
								>
									{#if note.is_pinned}
										<PinOff class="size-4" />
									{:else}
										<Pin class="size-4" />
									{/if}
								</Button>
							</form>
							<Button
								type="button"
								variant="ghost"
								size="icon"
								class="size-9"
								aria-label={`Edit ${note.title}`}
								onclick={() => {
									editingNote = note;
									formOpen = true;
								}}
							>
								<Pencil class="size-4" />
							</Button>
							<Button
								type="button"
								variant="ghost"
								size="icon"
								class="size-9 text-destructive hover:text-destructive"
								aria-label={`Delete ${note.title}`}
								onclick={() => {
									deleteTarget = note;
									deleteOpen = true;
								}}
							>
								<Trash2 class="size-4" />
							</Button>
						</div>
					</div>
				</article>
			{/each}
		</div>
	{/if}
</div>

<NoteFormDialog bind:open={formOpen} note={editingNote} onSaved={showToast} />

<form
	bind:this={deleteFormEl}
	method="POST"
	action="?/delete"
	class="hidden"
	{@attach fromAction(enhance, () => deleteSubmit)}
>
	<input type="hidden" name="id" value={deleteTarget?.id ?? ''} />
</form>

<ConfirmDialog
	bind:open={deleteOpen}
	title="Delete note?"
	description={deleteTarget
		? `Are you sure you want to delete "${deleteTarget.title}"? This action cannot be undone.`
		: 'Are you sure you want to delete this note?'}
	pending={deletePending}
	onConfirm={() => deleteFormEl?.requestSubmit()}
/>
