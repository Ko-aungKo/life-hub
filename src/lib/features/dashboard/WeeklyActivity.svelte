<script lang="ts">
	let { activity }: { activity: { day: string; tasks: number; habits: number }[] } = $props();
	let maximum = $derived(Math.max(1, ...activity.map((item) => Math.max(item.tasks, item.habits))));
</script>

<section class="panel p-5 sm:p-6">
	<div class="flex flex-wrap items-center justify-between gap-3">
		<div>
			<h2 class="font-semibold">Your week at a glance</h2>
			<p class="mt-1 text-sm text-muted-foreground">Small efforts add up.</p>
		</div>
		<span class="rounded-md border px-3 py-1.5 text-xs text-muted-foreground">Example week</span>
	</div>
	<div class="mt-5 flex gap-5 text-xs text-muted-foreground">
		<span class="flex items-center gap-2">
			<span class="size-2.5 rounded-sm bg-primary"></span>Tasks
		</span><span class="flex items-center gap-2">
			<span class="size-2.5 rounded-sm bg-primary/30"></span>Habits
		</span>
	</div>
	<div class="mt-6 flex h-40 items-end justify-around gap-2 border-b px-1" aria-hidden="true">
		{#each activity as item (item.day)}<div
				class="flex h-full w-full max-w-14 items-end justify-center gap-1.5"
			>
				<div
					class="w-1/3 rounded-t bg-primary"
					style:height={`${(item.tasks / maximum) * 100}%`}
				></div>
				<div
					class="w-1/3 rounded-t bg-primary/30"
					style:height={`${(item.habits / maximum) * 100}%`}
				></div>
			</div>{/each}
	</div>
	<div class="mt-3 flex justify-around gap-2 text-xs text-muted-foreground" aria-hidden="true">
		{#each activity as item (item.day)}<span class="w-full max-w-14 text-center">
				{item.day}
			</span>{/each}
	</div>
	<table class="sr-only">
		<caption>Example weekly activity</caption><thead>
			<tr><th scope="col">Day</th><th scope="col">Tasks</th><th scope="col">Habits</th></tr>
		</thead><tbody>
			{#each activity as item (item.day)}<tr>
					<th scope="row">{item.day}</th><td>{item.tasks}</td><td>{item.habits}</td>
				</tr>{/each}
		</tbody>
	</table>
</section>
