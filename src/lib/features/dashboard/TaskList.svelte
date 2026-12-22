<script lang="ts">
	import { resolve } from '$app/paths';
	import { Check, Circle } from '@lucide/svelte';
	import type { DemoTask } from './demo';
	let { tasks }: { tasks: DemoTask[] } = $props();
</script>

<section class="panel overflow-hidden">
	<div class="flex items-center justify-between border-b p-5 sm:px-6">
		<h2 class="font-semibold">A little focus for today</h2>
		<a href={resolve('/tasks')} class="text-sm font-medium text-primary hover:underline">
			View tasks
		</a>
	</div>
	{#if tasks.length}<ul class="divide-y divide-border px-5 sm:px-6">
			{#each tasks as task (task.title)}
				<li class="flex items-center gap-3 py-5">
					<span
						class={[
							'flex size-5 shrink-0 items-center justify-center rounded-full',
							task.completed ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'
						]}
						aria-label={task.completed ? 'Completed' : 'Not completed'}
					>
						{#if task.completed}<Check size={13} />{:else}<Circle
								size={20}
								strokeWidth={1.5}
							/>{/if}
					</span>
					<div class="min-w-0 flex-1">
						<p
							class={[
								'text-sm font-medium',
								task.completed && 'text-muted-foreground line-through'
							]}
						>
							{task.title}
						</p>
						<p class="mt-1 text-sm text-muted-foreground">{task.time}</p>
					</div>
					<span class="rounded-md bg-secondary px-2.5 py-1 text-xs text-secondary-foreground">
						{task.category}
					</span>
				</li>
			{/each}
		</ul>{:else}<p class="p-6 text-sm text-muted-foreground">
			Nothing on your list yet. A little space to breathe.
		</p>{/if}
</section>
