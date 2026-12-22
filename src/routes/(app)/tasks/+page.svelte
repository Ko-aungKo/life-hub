<script lang="ts">
	import { onMount } from 'svelte';
	import { SvelteSet } from 'svelte/reactivity';
	import { enhance } from '$app/forms';
	import { fromAction } from 'svelte/attachments';
	import type { SubmitFunction } from '@sveltejs/kit';
	import {
		Calendar,
		CheckCircle2,
		Circle,
		Pause,
		Pencil,
		Play,
		Plus,
		Repeat,
		Search,
		Trash2
	} from '@lucide/svelte';
	import { Button } from '$lib/components/ui/button';
	import ConfirmDialog from '$lib/components/ConfirmDialog.svelte';
	import TaskFormDialog from '$lib/features/tasks/TaskFormDialog.svelte';
	import RecurrenceFormDialog from '$lib/features/tasks/RecurrenceFormDialog.svelte';
	import { formatRecurrenceSummary } from '$lib/features/tasks/recurrence';
	import {
		filterAndSortTasks,
		isTaskOverdue,
		type TaskFilterDue,
		type TaskSortBy
	} from '$lib/features/tasks/schemas';
	import type { Task, TaskPriority, TaskStatus } from '$lib/types/database';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let todayIsoDate = $state('');
	let effectiveToday = $derived(todayIsoDate || data.serverToday);
	let search = $state('');
	let statusFilter = $state<TaskStatus | 'all'>('all');
	let priorityFilter = $state<TaskPriority | 'all'>('all');
	let categoryFilter = $state('all');
	let dueFilter = $state<TaskFilterDue>('all');
	let sortBy = $state<TaskSortBy>('due_at');

	let formOpen = $state(false);
	let recurrenceOpen = $state(false);
	let editingTask = $state<Task | null>(null);
	let deleteTarget = $state<Task | null>(null);
	let deleteOpen = $state(false);
	let deletePending = $state(false);
	let toastMessage = $state('');
	let actionError = $state('');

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

	let categories = $derived.by(() => {
		const set = new SvelteSet<string>();
		for (const t of data.tasks) {
			if (t.category) set.add(t.category);
		}
		return Array.from(set).sort();
	});

	let filteredTasks = $derived(
		filterAndSortTasks(data.tasks, {
			search,
			status: statusFilter,
			priority: priorityFilter,
			category: categoryFilter,
			due: dueFilter,
			sortBy,
			todayIsoDate: effectiveToday
		})
	);

	let summary = $derived.by(() => {
		let pending = 0;
		let completed = 0;
		let overdue = 0;
		for (const t of data.tasks) {
			if (t.status === 'completed') completed += 1;
			else pending += 1;
			if (isTaskOverdue(t, effectiveToday)) overdue += 1;
		}
		return { total: data.tasks.length, pending, completed, overdue };
	});

	function openCreate() {
		editingTask = null;
		formOpen = true;
	}

	function openEdit(task: Task) {
		editingTask = task;
		formOpen = true;
	}

	function askDelete(task: Task) {
		deleteTarget = task;
		deleteOpen = true;
	}

	let deleteFormEl: HTMLFormElement | undefined = $state();

	const toggleSubmit: SubmitFunction<
		Record<string, unknown> | undefined,
		Record<string, unknown> | undefined
	> = () => {
		actionError = '';
		return async ({ result, update }) => {
			if (result.type === 'failure') {
				const res = result.data as { error?: string } | undefined;
				actionError = res?.error ?? 'Unable to update task.';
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
					actionError = res?.error ?? 'Unable to delete task.';
					return;
				}
				await update();
				deleteOpen = false;
				deleteTarget = null;
				showToast('Task deleted.');
			} finally {
				deletePending = false;
			}
		};
	};

	const priorityBadge: Record<TaskPriority, string> = {
		high: 'bg-destructive/15 text-destructive',
		medium: 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
		low: 'bg-muted text-muted-foreground'
	};
</script>

<svelte:head>
	<title>Tasks — LifeHub</title>
</svelte:head>

<div class="mx-auto max-w-6xl space-y-6">
	<div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
		<div>
			<h1 class="text-2xl font-semibold tracking-tight">Tasks</h1>
			<p class="mt-1 text-sm text-muted-foreground">
				Organize your work, set priorities, and stay on top of due dates.
			</p>
		</div>
		<div class="flex flex-wrap gap-2">
			<Button
				type="button"
				variant="outline"
				class="min-h-11 gap-2"
				onclick={() => (recurrenceOpen = true)}
			>
				<Repeat class="size-4" />
				New recurring
			</Button>
			<Button type="button" class="min-h-11 gap-2" onclick={openCreate}>
				<Plus class="size-4" />
				New task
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

	<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
		<div class="panel p-5">
			<p class="text-xs font-medium text-muted-foreground">Total tasks</p>
			<p class="mt-2 text-2xl font-semibold">{summary.total}</p>
		</div>
		<div class="panel p-5">
			<p class="text-xs font-medium text-muted-foreground">Active</p>
			<p class="mt-2 text-2xl font-semibold">{summary.pending}</p>
		</div>
		<div class="panel p-5">
			<p class="text-xs font-medium text-muted-foreground">Completed</p>
			<p class="mt-2 text-2xl font-semibold text-primary">{summary.completed}</p>
		</div>
		<div class="panel p-5">
			<p class="text-xs font-medium text-muted-foreground">Overdue</p>
			<p class="mt-2 text-2xl font-semibold {summary.overdue > 0 ? 'text-destructive' : ''}">
				{summary.overdue}
			</p>
		</div>
	</div>

	<div class="panel p-5">
		<div class="grid gap-3 md:grid-cols-2 lg:grid-cols-6">
			<div class="relative lg:col-span-2">
				<Search
					class="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
				/>
				<input
					type="search"
					bind:value={search}
					placeholder="Search tasks..."
					aria-label="Search tasks"
					class="field pl-9"
				/>
			</div>

			<select bind:value={statusFilter} aria-label="Filter by status" class="field">
				<option value="all">All statuses</option>
				<option value="pending">Pending</option>
				<option value="in_progress">In progress</option>
				<option value="completed">Completed</option>
			</select>

			<select bind:value={priorityFilter} aria-label="Filter by priority" class="field">
				<option value="all">All priorities</option>
				<option value="high">High</option>
				<option value="medium">Medium</option>
				<option value="low">Low</option>
			</select>

			<select bind:value={dueFilter} aria-label="Filter by due date" class="field">
				<option value="all">All dates</option>
				<option value="overdue">Overdue</option>
				<option value="today">Today</option>
				<option value="upcoming">Upcoming</option>
				<option value="no_due">No due date</option>
			</select>

			<select bind:value={sortBy} aria-label="Sort tasks" class="field">
				<option value="due_at">Sort: Due date</option>
				<option value="priority">Sort: Priority</option>
				<option value="created_at">Sort: Newest</option>
			</select>
		</div>

		{#if categories.length > 0}
			<div class="mt-3 flex flex-wrap items-center gap-2">
				<span class="text-xs text-muted-foreground">Category:</span>
				<button
					type="button"
					class="rounded-full px-3 py-1 text-xs font-medium transition-colors {categoryFilter ===
					'all'
						? 'bg-primary text-primary-foreground'
						: 'bg-muted text-muted-foreground hover:text-foreground'}"
					onclick={() => (categoryFilter = 'all')}
				>
					All
				</button>
				{#each categories as cat (cat)}
					<button
						type="button"
						class="rounded-full px-3 py-1 text-xs font-medium transition-colors {categoryFilter ===
						cat
							? 'bg-primary text-primary-foreground'
							: 'bg-muted text-muted-foreground hover:text-foreground'}"
						onclick={() => (categoryFilter = cat)}
					>
						{cat}
					</button>
				{/each}
			</div>
		{/if}
	</div>

	{#if filteredTasks.length === 0}
		<div class="panel p-10 text-center">
			<p class="text-base font-medium">No tasks match your view</p>
			<p class="mt-1 text-sm text-muted-foreground">
				{data.tasks.length === 0
					? 'Create your first task to get started.'
					: 'Try clearing a filter or search term.'}
			</p>
			{#if data.tasks.length === 0}
				<Button type="button" class="mt-4 min-h-11" onclick={openCreate}>Create task</Button>
			{/if}
		</div>
	{:else}
		<ul class="space-y-3">
			{#each filteredTasks as task (task.id)}
				<li class="panel flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
					<div class="flex items-start gap-3">
						<form
							method="POST"
							action="?/toggleStatus"
							{@attach fromAction(enhance, () => toggleSubmit)}
						>
							<input type="hidden" name="id" value={task.id} />
							<input
								type="hidden"
								name="status"
								value={task.status === 'completed' ? 'pending' : 'completed'}
							/>
							<button
								type="submit"
								aria-label={task.status === 'completed'
									? `Mark ${task.title} as pending`
									: `Mark ${task.title} as completed`}
								class="mt-0.5 flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-primary"
							>
								{#if task.status === 'completed'}
									<CheckCircle2 class="size-5 text-primary" />
								{:else}
									<Circle class="size-5" />
								{/if}
							</button>
						</form>

						<div class="min-w-0">
							<p
								class="font-medium {task.status === 'completed'
									? 'text-muted-foreground line-through'
									: ''}"
							>
								{task.title}
							</p>
							{#if task.description}
								<p class="mt-0.5 line-clamp-2 text-sm text-muted-foreground">
									{task.description}
								</p>
							{/if}
							<div class="mt-2 flex flex-wrap items-center gap-2 text-xs">
								<span
									class="rounded-full px-2.5 py-0.5 font-medium capitalize {priorityBadge[
										task.priority
									]}"
								>
									{task.priority}
								</span>
								{#if task.status === 'in_progress'}
									<span class="rounded-full bg-primary/15 px-2.5 py-0.5 font-medium text-primary">
										In progress
									</span>
								{/if}
								{#if task.recurrence_rule_id}
									<span
										class="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-primary"
									>
										<Repeat class="size-3" />
										Recurring
									</span>
								{/if}
								{#if task.category}
									<span class="rounded-full bg-muted px-2.5 py-0.5 text-muted-foreground">
										{task.category}
									</span>
								{/if}
								{#if task.due_at}
									<span
										class="inline-flex items-center gap-1 {isTaskOverdue(task, effectiveToday)
											? 'font-medium text-destructive'
											: 'text-muted-foreground'}"
									>
										<Calendar class="size-3.5" />
										{new Date(task.due_at).toLocaleString(undefined, {
											month: 'short',
											day: 'numeric',
											hour: 'numeric',
											minute: '2-digit'
										})}
										{#if isTaskOverdue(task, effectiveToday)}
											(Overdue)
										{/if}
									</span>
								{/if}
							</div>
						</div>
					</div>

					<div class="flex items-center justify-end gap-2">
						<Button
							type="button"
							variant="ghost"
							size="icon"
							class="size-10"
							aria-label={`Edit ${task.title}`}
							onclick={() => openEdit(task)}
						>
							<Pencil class="size-4" />
						</Button>
						<Button
							type="button"
							variant="ghost"
							size="icon"
							class="size-10 text-destructive hover:text-destructive"
							aria-label={`Delete ${task.title}`}
							onclick={() => askDelete(task)}
						>
							<Trash2 class="size-4" />
						</Button>
					</div>
				</li>
			{/each}
		</ul>
	{/if}
	{#if data.recurrenceRules.length > 0}
		<div class="panel p-5">
			<h2 class="text-sm font-semibold">Recurring schedules</h2>
			<ul class="mt-3 divide-y divide-border">
				{#each data.recurrenceRules as rule (rule.id)}
					<li class="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
						<div>
							<p class="font-medium {!rule.is_active ? 'text-muted-foreground' : ''}">
								{rule.title}
							</p>
							<p class="text-xs text-muted-foreground">
								{formatRecurrenceSummary(rule.frequency, rule.interval_count)} · Starts {rule.start_date}
								{#if rule.end_date}
									· Ends {rule.end_date}
								{/if}
								{#if !rule.is_active}
									· Paused
								{/if}
							</p>
						</div>
						<div class="flex items-center gap-2">
							<form
								method="POST"
								action="?/toggleRecurrence"
								{@attach fromAction(enhance, () => toggleSubmit)}
							>
								<input type="hidden" name="id" value={rule.id} />
								<input type="hidden" name="isActive" value={rule.is_active ? 'false' : 'true'} />
								<Button type="submit" variant="outline" size="sm" class="min-h-9 gap-1.5">
									{#if rule.is_active}
										<Pause class="size-3.5" />
										Pause
									{:else}
										<Play class="size-3.5" />
										Resume
									{/if}
								</Button>
							</form>
							<form
								method="POST"
								action="?/deleteRecurrence"
								{@attach fromAction(enhance, () => toggleSubmit)}
							>
								<input type="hidden" name="id" value={rule.id} />
								<Button
									type="submit"
									variant="ghost"
									size="icon"
									class="size-9 text-destructive hover:text-destructive"
									aria-label={`Delete schedule ${rule.title}`}
								>
									<Trash2 class="size-4" />
								</Button>
							</form>
						</div>
					</li>
				{/each}
			</ul>
		</div>
	{/if}
</div>

<TaskFormDialog bind:open={formOpen} task={editingTask} onSaved={showToast} />
<RecurrenceFormDialog
	bind:open={recurrenceOpen}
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
	title="Delete task?"
	description={deleteTarget
		? `Are you sure you want to delete "${deleteTarget.title}"? This action cannot be undone.`
		: 'Are you sure you want to delete this task?'}
	pending={deletePending}
	onConfirm={() => deleteFormEl?.requestSubmit()}
/>
