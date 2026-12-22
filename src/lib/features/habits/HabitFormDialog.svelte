<script lang="ts">
	import { enhance } from '$app/forms';
	import { fromAction } from 'svelte/attachments';
	import type { SubmitFunction } from '@sveltejs/kit';
	import { Dialog } from 'bits-ui';
	import { LoaderCircle } from '@lucide/svelte';
	import { Button } from '$lib/components/ui/button';
	import type { Habit, HabitFrequency } from '$lib/types/database';

	let {
		open = $bindable(false),
		habit = null,
		defaultStartDate,
		onSaved
	}: {
		open?: boolean;
		habit?: Habit | null;
		defaultStartDate: string;
		onSaved?: (message: string) => void;
	} = $props();

	let pending = $state(false);
	let errorMessage = $state('');
	let frequency = $derived<HabitFrequency>(habit?.frequency ?? 'daily');

	const weekdayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
	const colors = ['emerald', 'sky', 'amber', 'rose', 'violet'];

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
					errorMessage = data?.error ?? 'Please check the habit fields.';
					return;
				}
				if (result.type === 'error') {
					errorMessage = 'Something went wrong. Please try again.';
					return;
				}
				await update();
				open = false;
				onSaved?.(habit ? 'Habit updated.' : 'Habit created.');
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
				{habit ? 'Edit habit' : 'New habit'}
			</Dialog.Title>
			<Dialog.Description class="mt-1 text-sm text-muted-foreground">
				{habit ? 'Update your habit schedule and details.' : 'Build a consistent daily routine.'}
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
				action={habit ? '?/update' : '?/create'}
				class="mt-4 space-y-4"
				{@attach fromAction(enhance, () => submit)}
			>
				{#if habit}
					<input type="hidden" name="id" value={habit.id} />
				{/if}

				<div>
					<label for="habit-name" class="label">Name</label>
					<input
						id="habit-name"
						name="name"
						type="text"
						required
						maxlength={120}
						value={habit?.name ?? ''}
						placeholder="e.g., Read 20 minutes"
						class="field mt-1.5"
					/>
				</div>

				<div>
					<label for="habit-description" class="label">Description (optional)</label>
					<textarea
						id="habit-description"
						name="description"
						rows={2}
						maxlength={1000}
						value={habit?.description ?? ''}
						class="field mt-1.5 min-h-16 py-2"></textarea>
				</div>

				<div class="grid gap-4 sm:grid-cols-3">
					<div>
						<label for="habit-frequency" class="label">Frequency</label>
						<select
							id="habit-frequency"
							name="frequency"
							bind:value={frequency}
							class="field mt-1.5"
						>
							<option value="daily">Daily</option>
							<option value="weekdays">Specific weekdays</option>
						</select>
					</div>

					<div>
						<label for="habit-color" class="label">Color</label>
						<select
							id="habit-color"
							name="color"
							value={habit?.color ?? 'emerald'}
							class="field mt-1.5 capitalize"
						>
							{#each colors as c (c)}
								<option value={c}>{c}</option>
							{/each}
						</select>
					</div>

					<div>
						<label for="habit-start" class="label">Start date</label>
						<input
							id="habit-start"
							name="startDate"
							type="date"
							required
							value={habit?.start_date ?? defaultStartDate}
							class="field mt-1.5"
						/>
					</div>
				</div>

				{#if frequency === 'weekdays'}
					<div>
						<span class="label">Selected weekdays</span>
						<div class="mt-1.5 flex flex-wrap gap-2">
							{#each weekdayLabels as label, idx (idx)}
								<label
									class="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-xs"
								>
									<input
										type="checkbox"
										name="selectedWeekdays"
										value={idx}
										checked={habit?.selected_weekdays.includes(idx) ?? false}
										class="accent-primary"
									/>
									{label}
								</label>
							{/each}
						</div>
					</div>
				{/if}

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
							{habit ? 'Save changes' : 'Create habit'}
						{/if}
					</Button>
				</div>
			</form>
		</Dialog.Content>
	</Dialog.Portal>
</Dialog.Root>
