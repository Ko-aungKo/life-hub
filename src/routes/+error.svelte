<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import Brand from '$lib/components/Brand.svelte';
</script>

<svelte:head><title>{page.status} · LifeHub</title></svelte:head>
<main
	class="mx-auto flex min-h-[75vh] max-w-lg flex-col items-center justify-center p-8 text-center"
>
	<Brand />
	<p class="mt-12 text-sm font-medium text-primary">{page.status}</p>
	<h1 class="mt-3 text-3xl font-semibold">Let’s get you back on track.</h1>
	<p class="mt-4 text-muted-foreground">
		{page.error?.message || 'Something unexpected happened. Please try again.'}
	</p>
	<a
		class="mt-8 rounded-lg bg-primary px-5 py-3 font-medium text-primary-foreground"
		href={resolve('/')}
	>
		Return home
	</a>
</main>
