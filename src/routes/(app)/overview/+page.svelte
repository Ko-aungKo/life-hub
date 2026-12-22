<script lang="ts">
	import { resolve } from '$app/paths';
	import { onMount } from 'svelte';
	import {
		ListTodo,
		CircleCheck,
		Flame,
		CalendarDays,
		Plus,
		NotebookPen,
		Sprout,
		Sun
	} from '@lucide/svelte';
	import { Button } from '$lib/components/ui/button';
	import StatCard from '$lib/features/dashboard/StatCard.svelte';
	import TaskList from '$lib/features/dashboard/TaskList.svelte';
	import UpcomingEvents from '$lib/features/dashboard/UpcomingEvents.svelte';
	import WeeklyActivity from '$lib/features/dashboard/WeeklyActivity.svelte';
	import { demoEvents } from '$lib/features/dashboard/demo';
	import { isTaskOverdue, toLocalDateKey } from '$lib/features/tasks/schemas';
	import {
		calculateHabitStats,
		getLastNDays,
		isHabitScheduledOnDate
	} from '$lib/features/habits/schemas';
	let { data }: import('./$types').PageProps = $props();
	let timeZone = $state('UTC');
	let clientNow = $state<Date | null>(null);
	let now = $derived(clientNow ?? new Date(data.now));
	onMount(() => {
		timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
		clientNow = new Date();
		const timer = window.setInterval(() => (clientNow = new Date()), 60_000);
		return () => clearInterval(timer);
	});
	let dateLabel = $derived(
		new Intl.DateTimeFormat('en', {
			weekday: 'long',
			month: 'long',
			day: 'numeric',
			year: 'numeric',
			timeZone
		}).format(now)
	);
	let firstName = $derived(data.user.name.split(' ')[0]);
	let effectiveToday = $derived.by(() => {
		if (!clientNow) return data.serverToday;
		const pad = (n: number) => String(n).padStart(2, '0');
		return `${clientNow.getFullYear()}-${pad(clientNow.getMonth() + 1)}-${pad(clientNow.getDate())}`;
	});

	let todayTasks = $derived(
		data.tasks.filter((t) => t.due_at && toLocalDateKey(t.due_at) === effectiveToday)
	);
	let completedTasksCount = $derived(data.tasks.filter((t) => t.status === 'completed').length);
	let pendingTasksCount = $derived(data.tasks.filter((t) => t.status !== 'completed').length);
	let overdueTasksCount = $derived(
		data.tasks.filter((t) => isTaskOverdue(t, effectiveToday)).length
	);

	let dashboardTasks = $derived(
		data.tasks.slice(0, 5).map((t) => ({
			title: t.title,
			category: t.category ?? 'General',
			time: t.due_at
				? new Date(t.due_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
				: 'No due date',
			priority:
				t.priority === 'high'
					? ('High' as const)
					: t.priority === 'low'
						? ('Low' as const)
						: ('Medium' as const),
			completed: t.status === 'completed'
		}))
	);

	let habitStatsSummary = $derived.by(() => {
		let scheduledToday = 0;
		let completedToday = 0;
		let bestStreak = 0;
		for (const habit of data.habits) {
			const dates = data.completions
				.filter((c) => c.habit_id === habit.id)
				.map((c) => c.completed_date);
			const stats = calculateHabitStats(habit, dates, effectiveToday);
			if (isHabitScheduledOnDate(habit, effectiveToday)) {
				scheduledToday += 1;
				if (stats.completedToday) completedToday += 1;
			}
			if (stats.currentStreak > bestStreak) bestStreak = stats.currentStreak;
		}
		return { scheduledToday, completedToday, bestStreak };
	});

	let weeklyActivity = $derived.by(() => {
		const days = getLastNDays(effectiveToday, 7);
		return days.map((day) => {
			const tasksDone = data.tasks.filter(
				(t) => t.completed_at && toLocalDateKey(t.completed_at) === day
			).length;
			const habitsDone = data.completions.filter((c) => c.completed_date === day).length;
			const label = new Date(`${day}T12:00:00Z`).toLocaleDateString('en', {
				weekday: 'short',
				timeZone: 'UTC'
			});
			return { day: label, tasks: tasksDone, habits: habitsDone };
		});
	});
	const quickActions = [
		{ href: '/tasks', label: 'Organize a task', icon: Plus },
		{ href: '/habits', label: 'Find your next habit', icon: Sprout },
		{ href: '/notes', label: 'Capture a thought', icon: NotebookPen }
	] as const;
</script>

<svelte:head><title>Overview · LifeHub</title></svelte:head>
<div class="mb-7 flex flex-wrap items-center justify-between gap-5">
	<div>
		<p class="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
			<Sun size={16} class="text-primary" />{dateLabel}
		</p>
		<h1 class="text-3xl font-semibold tracking-tight sm:text-4xl">
			Hello, {firstName}<span class="text-primary">.</span>
		</h1>
		<p class="mt-3 text-muted-foreground">Let’s make a little space for what matters today.</p>
	</div>
	<Button href={resolve('/tasks')} class="min-h-11 gap-2"><Plus size={17} /> Plan your day</Button>
</div>
<div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
	<StatCard
		label="Today’s tasks"
		value={String(todayTasks.length)}
		detail={overdueTasksCount > 0
			? `${overdueTasksCount} overdue`
			: `${pendingTasksCount} active total`}
		icon={ListTodo}
	/><StatCard
		label="Completed tasks"
		value={String(completedTasksCount)}
		detail={`${pendingTasksCount} remaining`}
		icon={CircleCheck}
	/><StatCard
		label="Habit streak"
		value={`${habitStatsSummary.bestStreak} days`}
		detail={`${habitStatsSummary.completedToday} / ${habitStatsSummary.scheduledToday} done today`}
		icon={Flame}
	/><StatCard
		label="Recent notes"
		value={String(data.notes.length)}
		detail="Pinned & latest thoughts"
		icon={CalendarDays}
	/>
</div>
<div class="mt-6 grid gap-6 xl:grid-cols-[1.65fr_1fr]">
	<div class="space-y-6">
		<TaskList tasks={dashboardTasks} /><WeeklyActivity activity={weeklyActivity} />
	</div>
	<div class="space-y-6">
		<UpcomingEvents events={demoEvents} />
		{#if data.notes.length > 0}
			<section class="panel p-5 sm:p-6">
				<div class="flex items-center justify-between">
					<h2 class="font-semibold">Recent notes</h2>
					<a href={resolve('/notes')} class="text-xs font-medium text-primary hover:underline">
						View all
					</a>
				</div>
				<ul class="mt-4 space-y-3">
					{#each data.notes as note (note.id)}
						<li class="rounded-lg border border-border p-3">
							<p class="text-sm font-medium">{note.title}</p>
							{#if note.content}
								<p class="mt-0.5 line-clamp-1 text-xs text-muted-foreground">{note.content}</p>
							{/if}
						</li>
					{/each}
				</ul>
			</section>
		{/if}
		<section class="panel p-5 sm:p-6">
			<h2 class="font-semibold">Make a little progress</h2>
			<p class="mt-1 text-sm text-muted-foreground">Your next step starts here.</p>
			<div class="mt-5 space-y-2">
				{#each quickActions as action (action.href)}<a
						href={resolve(action.href)}
						class="flex min-h-12 items-center gap-3 rounded-lg border px-4 text-sm font-medium transition-colors hover:border-primary/40 hover:bg-accent"
					>
						<action.icon size={17} class="text-primary" />{action.label}
					</a>{/each}
			</div>
			<p class="mt-4 text-xs text-muted-foreground">Explore what’s coming in future phases.</p>
		</section>
		<div class="rounded-xl bg-secondary p-6">
			<Sprout size={23} class="text-primary" />
			<p class="mt-4 text-lg leading-relaxed font-medium">
				You don’t have to do it all.<br />Just the next right thing.
			</p>
			<p class="mt-3 text-sm text-muted-foreground">A gentle reminder from LifeHub</p>
		</div>
	</div>
</div>
<footer
	class="mt-9 flex flex-wrap justify-between gap-2 border-t pt-5 text-xs text-muted-foreground"
>
	<span>Your space for a more intentional everyday.</span><span>LifeHub · Foundation preview</span>
</footer>
