<script lang="ts">
	import type { LucideIcon } from '@lucide/svelte';
	let {
		label,
		value,
		detail,
		icon: Icon
	}: { label: string; value: string; detail: string; icon: LucideIcon } = $props();
</script>

<article class="panel p-5 sm:p-6">
	<div class="flex items-center justify-between gap-3">
		<h2 class="text-sm font-medium text-muted-foreground">{label}</h2>
		<span class="flex size-9 items-center justify-center rounded-lg bg-secondary text-primary">
			<Icon size={18} strokeWidth={1.7} />
		</span>
	</div>
	<p class="mt-3 text-3xl font-semibold tracking-tight">{value}</p>
	<p class="mt-2 text-sm text-muted-foreground">{detail}</p>
</article>
