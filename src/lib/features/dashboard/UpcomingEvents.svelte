<script lang="ts">
	import { resolve } from '$app/paths';
	import { Clock3 } from '@lucide/svelte';
	import type { DemoEvent } from './demo';
	let { events }: { events: DemoEvent[] } = $props();
</script>

<section class="panel p-5 sm:p-6">
	<div class="flex items-center justify-between">
		<h2 class="font-semibold">Coming up</h2>
		<a href={resolve('/calendar')} class="text-sm font-medium text-primary hover:underline">
			Calendar
		</a>
	</div>
	<div class="mt-7 space-y-7">
		{#each events as event, i (event.title)}<article
				class={['border-l-[3px] pl-4', i === 0 ? 'border-primary' : 'border-amber-500']}
			>
				<p class="text-xs font-medium tracking-wide text-muted-foreground uppercase">
					{event.category}
				</p>
				<h3 class="mt-2 text-sm font-semibold">{event.title}</h3>
				<p class="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground">
					<Clock3 size={14} />{event.time}
				</p>
			</article>{:else}<p class="text-sm text-muted-foreground">
				No upcoming events. Enjoy a little unscheduled time.
			</p>{/each}
	</div>
	<p class="mt-7 border-t pt-4 text-xs text-muted-foreground">
		Example schedule · events aren’t connected yet
	</p>
</section>
