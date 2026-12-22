<script lang="ts">
	import { onMount } from 'svelte';
	import { SvelteMap, SvelteSet } from 'svelte/reactivity';
	import { enhance } from '$app/forms';
	import { fromAction } from 'svelte/attachments';
	import type { SubmitFunction } from '@sveltejs/kit';
	import {
		Archive,
		ArchiveRestore,
		CheckCircle2,
		Circle,
		Flame,
		Pencil,
		Plus,
		Trash2
	} from '@lucide/svelte';
	import { Button } from '$lib/components/ui/button';
	import ConfirmDialog from '$lib/components/ConfirmDialog.svelte';
	import HabitFormDialog from '$lib/features/habits/HabitFormDialog.svelte';
	import {
		calculateHabitStats,
		getLastNDays,
		isHabitScheduledOnDate
	} from '$lib/features/habits/schemas';
	import type { Habit } from '$lib/types/database';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let todayIsoDate = $state('');
	let effectiveToday = $derived(todayIsoDate || data.serverToday);
	let showArchived = $state(false);
	let formOpen = $state(false);
	let editingHabit = $state<Habit | null>(null);
	let deleteTarget = $state<Habit | null>(null);
	let deleteOpen = $state(false);
	let deletePending = $state(false);
	let toastMessage = $state('');
	let actionError = $state('');
	let deleteFormEl: HTMLFormElement | undefined = $state();

	onMount(() => {
		const now = new Date();
		const pad = (n: number) => String(n).padStart(2, '0');
		todayIsoDate = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
	});

	function showToast(msg: string) {
		toastMessage = msg;
		setTimeout(() => {
			if (toastMessage === msg) toastMessage = '';
		}, 3000);
	}

	let last7Days = $derived(getLastNDays(effectiveToday, 7));

	let completionMap = $derived.by(() => {
		const map = new SvelteMap<string, SvelteSet<string>>();
		for (const c of data.completions) {
			let set = map.get(c.habit_id);
			if (!set) {
				set = new SvelteSet<string>();
				map.set(c.habit_id, set);
			}
			set.add(c.completed_date);
		}
		return map;
	});

	let visibleHabits = $derived(
		data.habits.filter((h) => (showArchived ? h.is_archived : !h.is_archived))
	);

	function getHabitDates(habitId: string): SvelteSet<string> {
		return completionMap.get(habitId) ?? new SvelteSet<string>();
	}

	const actionSubmit: SubmitFunction<
		Record<string, unknown> | undefined,
		Record<string, unknown> | undefined
	> = () => {
		actionError = '';
		return async ({ result, update }) => {
			if (result.type === 'failure') {
				const res = result.data as { error?: string } | undefined;
				actionError = res?.error ?? 'Unable to update habit.';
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
					actionError = res?.error ?? 'Unable to delete habit.';
					return;
				}
				await update();
				deleteOpen = false;
				deleteTarget = null;
				showToast('Habit deleted.');
			} finally {
				deletePending = false;
			}
		};
	};
</script>

<svelte:head>
	<title>Habits — LifeHub</title>
</svelte:head>

<div class="mx-auto max-w-6xl space-y-6">
	<div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
		<div>
			<h1 class="text-2xl font-semibold tracking-tight">Habits</h1>
			<p class="mt-1 text-sm text-muted-foreground">
				Track daily routines, build streaks, and review your weekly consistency.
			</p>
		</div>
		<div class="flex flex-wrap gap-2">
			<Button
				type="button"
				variant="outline"
				class="min-h-11"
				onclick={() => (showArchived = !showArchived)}
			>
				{showArchived ? 'Show active' : 'Show archived'}
			</Button>
			<Button
				type="button"
				class="min-h-11 gap-2"
				onclick={() => {
					editingHabit = null;
					formOpen = true;
				}}
			>
				<Plus class="size-4" />
				New habit
			</Button>
		</div>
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

	{#if visibleHabits.length === 0}
		<div class="panel p-10 text-center">
			<p class="text-base font-medium">
				{showArchived ? 'No archived habits' : 'No active habits yet'}
			</p>
			<p class="mt-1 text-sm text-muted-foreground">
				{showArchived
					? 'Archived habits will appear here.'
					: 'Create a habit to start tracking your daily streak.'}
			</p>
			{#if !showArchived}
				<Button
					type="button"
					class="mt-4 min-h-11"
					onclick={() => {
						editingHabit = null;
						formOpen = true;
					}}
				>
					Create habit
				</Button>
			{/if}
		</div>
	{:else}
		<div class="grid gap-4 md:grid-cols-2">
			{#each visibleHabits as habit (habit.id)}
				{@const completedSet = getHabitDates(habit.id)}
				{@const stats = calculateHabitStats(habit, completedSet, effectiveToday)}
				{@const scheduledToday = isHabitScheduledOnDate(habit, effectiveToday)}
				<div class="panel flex flex-col justify-between gap-4 p-5">
					<div class="flex items-start justify-between gap-3">
						<div class="flex items-start gap-3">
							{#if !habit.is_archived}
								<form
									method="POST"
									action="?/toggleCompletion"
									{@attach fromAction(enhance, () => actionSubmit)}
								>
									<input type="hidden" name="habitId" value={habit.id} />
									<input type="hidden" name="completedDate" value={effectiveToday} />
									<input
										type="hidden"
										name="completed"
										value={stats.completedToday ? 'false' : 'true'}
									/>
									<button
										type="submit"
										aria-label={stats.completedToday
											? `Undo ${habit.name} for today`
											: `Complete ${habit.name} for today`}
										class="mt-0.5 flex size-10 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-primary"
									>
										{#if stats.completedToday}
											<CheckCircle2 class="size-6 text-primary" />
										{:else}
											<Circle class="size-6" />
										{/if}
									</button>
								</form>
							{/if}
							<div>
								<h2 class="font-semibold">{habit.name}</h2>
								{#if habit.description}
									<p class="mt-0.5 text-sm text-muted-foreground">{habit.description}</p>
								{/if}
								<p class="mt-1 text-xs text-muted-foreground">
									{habit.frequency === 'daily' ? 'Daily' : 'Selected weekdays'}
									{#if !scheduledToday && !habit.is_archived}
										· Not scheduled today
									{/if}
								</p>
							</div>
						</div>

						<div class="flex items-center gap-1">
							<Button
								type="button"
								variant="ghost"
								size="icon"
								class="size-9"
								aria-label={`Edit ${habit.name}`}
								onclick={() => {
									editingHabit = habit;
									formOpen = true;
								}}
							>
								<Pencil class="size-4" />
							</Button>
							<form
								method="POST"
								action="?/archive"
								{@attach fromAction(enhance, () => actionSubmit)}
							>
								<input type="hidden" name="id" value={habit.id} />
								<input
									type="hidden"
									name="isArchived"
									value={habit.is_archived ? 'false' : 'true'}
								/>
								<Button
									type="submit"
									variant="ghost"
									size="icon"
									class="size-9"
									aria-label={habit.is_archived ? `Restore ${habit.name}` : `Archive ${habit.name}`}
								>
									{#if habit.is_archived}
										<ArchiveRestore class="size-4" />
									{:else}
										<Archive class="size-4" />
									{/if}
								</Button>
							</form>
							<Button
								type="button"
								variant="ghost"
								size="icon"
								class="size-9 text-destructive hover:text-destructive"
								aria-label={`Delete ${habit.name}`}
								onclick={() => {
									deleteTarget = habit;
									deleteOpen = true;
								}}
							>
								<Trash2 class="size-4" />
							</Button>
						</div>
					</div>

					<div class="space-y-3">
						<div class="flex items-center justify-between text-xs">
							<span class="inline-flex items-center gap-1 font-medium">
								<Flame class="size-3.5 text-amber-500" />
								{stats.currentStreak} day streak
							</span>
							<span class="text-muted-foreground">Best: {stats.longestStreak}</span>
							<span class="text-muted-foreground">7d: {stats.weeklyRate}%</span>
							<span class="text-muted-foreground">30d: {stats.monthlyRate}%</span>
						</div>

						<div class="grid grid-cols-7 gap-1.5" aria-label="Last 7 days">
							{#each last7Days as day (day)}
								{@const done = completedSet.has(day)}
								{@const scheduled = isHabitScheduledOnDate(habit, day)}
								<form
									method="POST"
									action="?/toggleCompletion"
									{@attach fromAction(enhance, () => actionSubmit)}
								>
									<input type="hidden" name="habitId" value={habit.id} />
									<input type="hidden" name="completedDate" value={day} />
									<input type="hidden" name="completed" value={done ? 'false' : 'true'} />
									<button
										type="submit"
										title={`${day}${done ? ' (Completed)' : ''}`}
										aria-label={`${habit.name} on ${day}`}
										class="flex h-8 w-full items-center justify-center rounded-md border text-[11px] font-medium transition-colors {done
											? 'border-primary bg-primary text-primary-foreground'
											: scheduled
												? 'border-border bg-muted/40 text-muted-foreground hover:bg-muted'
												: 'border-transparent bg-muted/20 text-muted-foreground/50'}"
									>
										{day.slice(8)}
									</button>
								</form>
							{/each}
						</div>
					</div>
				</div>
			{/each}
		</div>
	{/if}
</div>

<HabitFormDialog
	bind:open={formOpen}
	habit={editingHabit}
	defaultStartDate={effectiveToday}
	onSaved={showToast}
/>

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
	title="Delete habit?"
	description={deleteTarget
		? `Are you sure you want to delete "${deleteTarget.name}" and all its completion history?`
		: 'Are you sure you want to delete this habit?'}
	pending={deletePending}
	onConfirm={() => deleteFormEl?.requestSubmit()}
/>
