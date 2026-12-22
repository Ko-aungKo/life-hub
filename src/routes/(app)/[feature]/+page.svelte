<script lang="ts">
	import { resolve } from '$app/paths';
	import { featurePages } from '$lib/features/dashboard/navigation';
	import { Button } from '$lib/components/ui/button';
	let { data }: import('./$types').PageProps = $props();
	let feature = $derived(featurePages[data.feature]);
</script>

<svelte:head><title>{feature.title} · LifeHub</title></svelte:head>
<h1 class="text-3xl font-semibold tracking-tight">{feature.title}</h1>
<p class="mt-3 text-muted-foreground">{feature.description}</p>
<section
	class="panel mt-9 flex min-h-[420px] flex-col items-center justify-center px-6 py-14 text-center"
>
	<span class="mb-6 flex size-16 items-center justify-center rounded-2xl bg-accent text-primary">
		<feature.icon size={30} strokeWidth={1.5} />
	</span><span class="mb-4 rounded-full border px-3 py-1 text-xs font-medium text-muted-foreground">
		Coming in a future phase
	</span>
	<h2 class="text-2xl font-semibold tracking-tight">{feature.empty}</h2>
	<p class="mt-3 max-w-md leading-relaxed text-muted-foreground">{feature.detail}</p>
	<Button href={resolve('/overview')} variant="outline" class="mt-7 min-h-11">
		Back to overview
	</Button>
</section>
