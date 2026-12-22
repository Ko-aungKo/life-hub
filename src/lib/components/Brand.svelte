<script lang="ts">
	import { resolve } from '$app/paths';
	let { compact = false }: { compact?: boolean } = $props();
</script>

<a
	href={resolve('/')}
	class="inline-flex min-h-11 items-center gap-3 font-semibold tracking-tight"
	aria-label="LifeHub home"
>
	<img src="/favicon.svg" alt="" class="size-9 shrink-0" />
	{#if !compact}<span class="text-xl">LifeHub<span class="text-primary">.</span></span>{/if}
</a>
