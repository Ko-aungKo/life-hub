<script lang="ts">
	import { enhance } from '$app/forms';
	import { fromAction } from 'svelte/attachments';
	import type { SubmitFunction } from '@sveltejs/kit';
	import { Dialog } from 'bits-ui';
	import { LoaderCircle } from '@lucide/svelte';
	import { Button } from '$lib/components/ui/button';
	import type { RecurrenceFrequency } from '$lib/types/database';

	let {
		open = $bindable(false),
		defaultStartDate,
		onSaved
	}: {
		open?: boolean;
		defaultStartDate: string;
		onSaved?: (message: string) => void;
	} = $props();

	let pending = $state(false);
	let errorMessage = $state('');
	let frequency = $state<RecurrenceFrequency>('daily');

	const weekdayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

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
					errorMessage = data?.error ?? 'Please check the schedule fields.';
					return;
				}
				if (result.type === 'error') {
					errorMessage = 'Something went wrong. Please try again.';
					return;
				}
				await update();
				open = false;
				onSaved?.('Recurring schedule created.');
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
			<Dialog.Title class="text-lg font-semibold">New recurring task</Dialog.Title>
			<Dialog.Description class="mt-1 text-sm text-muted-foreground">
				Schedule a task that automatically generates occurrences.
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
				action="?/createRecurrence"
				class="mt-4 space-y-4"
				{@attach fromAction(enhance, () => submit)}
			>
				<div>
					<label for="rec-title" class="label">Title</label>
					<input
						id="rec-title"
						name="title"
						type="text"
						required
						maxlength={200}
						placeholder="e.g., Weekly review"
						class="field mt-1.5"
					/>
				</div>

				<div>
					<label for="rec-description" class="label">Description (optional)</label>
					<textarea
						id="rec-description"
						name="description"
						rows={2}
						maxlength={2000}
						class="field mt-1.5 min-h-16 py-2"></textarea>
				</div>

				<div class="grid gap-4 sm:grid-cols-3">
					<div>
						<label for="rec-frequency" class="label">Frequency</label>
						<select id="rec-frequency" name="frequency" bind:value={frequency} class="field mt-1.5">
							<option value="daily">Daily</option>
							<option value="weekly">Weekly</option>
							<option value="monthly">Monthly</option>
							<option value="custom">Custom (days)</option>
						</select>
					</div>

					<div>
						<label for="rec-interval" class="label">Every</label>
						<input
							id="rec-interval"
							name="intervalCount"
							type="number"
							min={1}
							max={365}
							value={1}
							class="field mt-1.5"
						/>
					</div>

					<div>
						<label for="rec-time" class="label">Due time</label>
						<input id="rec-time" name="dueTime" type="time" value="09:00" class="field mt-1.5" />
					</div>
				</div>

				{#if frequency === 'weekly'}
					<div>
						<span class="label">Repeat on weekdays</span>
						<div class="mt-1.5 flex flex-wrap gap-2">
							{#each weekdayLabels as label, idx (idx)}
								<label
									class="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-xs"
								>
									<input type="checkbox" name="weekdays" value={idx} class="accent-primary" />
									{label}
								</label>
							{/each}
						</div>
					</div>
				{/if}

				{#if frequency === 'monthly'}
					<div>
						<label for="rec-month-day" class="label">Day of month (1-31)</label>
						<input
							id="rec-month-day"
							name="monthDay"
							type="number"
							min={1}
							max={31}
							placeholder="Defaults to start date day"
							class="field mt-1.5"
						/>
					</div>
				{/if}

				<div class="grid gap-4 sm:grid-cols-2">
					<div>
						<label for="rec-start" class="label">Start date</label>
						<input
							id="rec-start"
							name="startDate"
							type="date"
							required
							value={defaultStartDate}
							class="field mt-1.5"
						/>
					</div>

					<div>
						<label for="rec-end" class="label">End date (optional)</label>
						<input id="rec-end" name="endDate" type="date" class="field mt-1.5" />
					</div>
				</div>

				<div class="grid gap-4 sm:grid-cols-2">
					<div>
						<label for="rec-priority" class="label">Priority</label>
						<select id="rec-priority" name="priority" value="medium" class="field mt-1.5">
							<option value="low">Low</option>
							<option value="medium">Medium</option>
							<option value="high">High</option>
						</select>
					</div>

					<div>
						<label for="rec-category" class="label">Category (optional)</label>
						<input
							id="rec-category"
							name="category"
							type="text"
							maxlength={60}
							placeholder="e.g., Routine"
							class="field mt-1.5"
						/>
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
							Create schedule
						{/if}
					</Button>
				</div>
			</form>
		</Dialog.Content>
	</Dialog.Portal>
</Dialog.Root>
