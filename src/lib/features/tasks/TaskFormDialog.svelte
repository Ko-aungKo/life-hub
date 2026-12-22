<script lang="ts">
	import { enhance } from '$app/forms';
	import { fromAction } from 'svelte/attachments';
	import type { SubmitFunction } from '@sveltejs/kit';
	import { Dialog } from 'bits-ui';
	import { LoaderCircle } from '@lucide/svelte';
	import { Button } from '$lib/components/ui/button';
	import type { Task } from '$lib/types/database';

	let {
		open = $bindable(false),
		task = null,
		onSaved
	}: {
		open?: boolean;
		task?: Task | null;
		onSaved?: (message: string) => void;
	} = $props();

	let pending = $state(false);
	let errorMessage = $state('');

	function toDatetimeLocal(iso: string | null): string {
		if (!iso) return '';
		const d = new Date(iso);
		if (Number.isNaN(d.getTime())) return '';
		const pad = (n: number) => String(n).padStart(2, '0');
		return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
	}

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
					errorMessage = data?.error ?? 'Please check the form fields.';
					return;
				}
				if (result.type === 'error') {
					errorMessage = 'Something went wrong. Please try again.';
					return;
				}
				await update();
				open = false;
				onSaved?.(task ? 'Task updated.' : 'Task created.');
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
				{task ? 'Edit task' : 'New task'}
			</Dialog.Title>
			<Dialog.Description class="mt-1 text-sm text-muted-foreground">
				{task ? 'Update task details and status.' : 'Add a task to your list.'}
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
				action={task ? '?/update' : '?/create'}
				class="mt-4 space-y-4"
				{@attach fromAction(enhance, () => submit)}
			>
				{#if task}
					<input type="hidden" name="id" value={task.id} />
				{/if}

				<div>
					<label for="task-title" class="label">Title</label>
					<input
						id="task-title"
						name="title"
						type="text"
						required
						maxlength={200}
						value={task?.title ?? ''}
						placeholder="e.g., Prepare sprint review"
						class="field mt-1.5"
					/>
				</div>

				<div>
					<label for="task-description" class="label">Description (optional)</label>
					<textarea
						id="task-description"
						name="description"
						rows={3}
						maxlength={2000}
						value={task?.description ?? ''}
						placeholder="Add notes or context..."
						class="field mt-1.5 min-h-20 py-2"></textarea>
				</div>

				<div class="grid gap-4 sm:grid-cols-2">
					<div>
						<label for="task-due" class="label">Due date & time</label>
						<input
							id="task-due"
							name="dueAt"
							type="datetime-local"
							value={toDatetimeLocal(task?.due_at ?? null)}
							class="field mt-1.5"
						/>
					</div>

					<div>
						<label for="task-category" class="label">Category (optional)</label>
						<input
							id="task-category"
							name="category"
							type="text"
							maxlength={60}
							value={task?.category ?? ''}
							placeholder="e.g., Work, Personal"
							class="field mt-1.5"
						/>
					</div>
				</div>

				<div class="grid gap-4 sm:grid-cols-2">
					<div>
						<label for="task-priority" class="label">Priority</label>
						<select
							id="task-priority"
							name="priority"
							value={task?.priority ?? 'medium'}
							class="field mt-1.5"
						>
							<option value="low">Low</option>
							<option value="medium">Medium</option>
							<option value="high">High</option>
						</select>
					</div>

					<div>
						<label for="task-status" class="label">Status</label>
						<select
							id="task-status"
							name="status"
							value={task?.status ?? 'pending'}
							class="field mt-1.5"
						>
							<option value="pending">Pending</option>
							<option value="in_progress">In progress</option>
							<option value="completed">Completed</option>
						</select>
					</div>
				</div>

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
							{task ? 'Save changes' : 'Create task'}
						{/if}
					</Button>
				</div>
			</form>
		</Dialog.Content>
	</Dialog.Portal>
</Dialog.Root>
