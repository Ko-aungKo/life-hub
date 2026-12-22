<script lang="ts">
	import { enhance } from '$app/forms';
	import { fromAction } from 'svelte/attachments';
	import type { SubmitFunction } from '@sveltejs/kit';
	import { Dialog } from 'bits-ui';
	import { LoaderCircle } from '@lucide/svelte';
	import { Button } from '$lib/components/ui/button';
	import type { Note } from '$lib/types/database';

	let {
		open = $bindable(false),
		note = null,
		onSaved
	}: {
		open?: boolean;
		note?: Note | null;
		onSaved?: (message: string) => void;
	} = $props();

	let pending = $state(false);
	let errorMessage = $state('');

	const submit: SubmitFunction<
		Record<string, unknown> | undefined,
		Record<string, unknown> | undefined
	> = () => {
		pending = true;
		errorMessage = '';
		return async ({ result, update }) => {
			try {
				if (result.type === 'failure') {
					const data = result.data as { error?: string } | undefined;
					errorMessage = data?.error ?? 'Please check the note fields.';
					return;
				}
				if (result.type === 'error') {
					errorMessage = 'Something went wrong. Please try again.';
					return;
				}
				await update();
				open = false;
				onSaved?.(note ? 'Note updated.' : 'Note created.');
			} finally {
				pending = false;
			}
		};
	};
</script>

<Dialog.Root bind:open>
	<Dialog.Portal>
		<Dialog.Overlay class="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs" />
		<Dialog.Content
			class="fixed top-1/2 left-1/2 z-50 max-h-[90vh] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-xl border border-border bg-card p-6 text-card-foreground shadow-lg"
		>
			<Dialog.Title class="text-lg font-semibold">
				{note ? 'Edit note' : 'New note'}
			</Dialog.Title>
			<Dialog.Description class="mt-1 text-sm text-muted-foreground">
				{note ? 'Update your note.' : 'Capture ideas, reminders, or meeting notes.'}
			</Dialog.Description>

			{#if errorMessage}
				<p
					role="alert"
					class="mt-4 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
				>
					{errorMessage}
				</p>
			{/if}

			<form
				method="POST"
				action={note ? '?/update' : '?/create'}
				class="mt-4 space-y-4"
				{@attach fromAction(enhance, () => submit)}
			>
				{#if note}
					<input type="hidden" name="id" value={note.id} />
				{/if}

				<div>
					<label for="note-title" class="label">Title</label>
					<input
						id="note-title"
						name="title"
						type="text"
						required
						maxlength={200}
						value={note?.title ?? ''}
						placeholder="e.g., Weekly reflection"
						class="field mt-1.5"
					/>
				</div>

				<div>
					<label for="note-content" class="label">Content</label>
					<textarea
						id="note-content"
						name="content"
						rows={6}
						maxlength={50000}
						value={note?.content ?? ''}
						placeholder="Write your note..."
						class="field mt-1.5 min-h-36 py-2"></textarea>
				</div>

				<div class="grid gap-4 sm:grid-cols-2">
					<div>
						<label for="note-category" class="label">Category (optional)</label>
						<input
							id="note-category"
							name="category"
							type="text"
							maxlength={60}
							value={note?.category ?? ''}
							placeholder="e.g., Work, Journal"
							class="field mt-1.5"
						/>
					</div>

					<div>
						<label for="note-tags" class="label">Tags (comma-separated)</label>
						<input
							id="note-tags"
							name="tags"
							type="text"
							value={note?.tags.join(', ') ?? ''}
							placeholder="e.g., ideas, sprint"
							class="field mt-1.5"
						/>
					</div>
				</div>

				<label class="inline-flex cursor-pointer items-center gap-2 text-sm">
					<input
						type="checkbox"
						name="isPinned"
						checked={note?.is_pinned ?? false}
						class="accent-primary"
					/>
					Pin this note to the top
				</label>

				<div class="flex justify-end gap-3 pt-2">
					<Button
						type="button"
						variant="outline"
						class="min-h-11"
						onclick={() => (open = false)}
						disabled={pending}
					>
						Cancel
					</Button>
					<Button type="submit" class="min-h-11" disabled={pending}>
						{#if pending}
							<LoaderCircle class="mr-2 size-4 animate-spin" />
							Saving...
						{:else}
							{note ? 'Save changes' : 'Create note'}
						{/if}
					</Button>
				</div>
			</form>
		</Dialog.Content>
	</Dialog.Portal>
</Dialog.Root>
