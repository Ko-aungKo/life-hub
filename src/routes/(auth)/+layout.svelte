<script lang="ts">
	import Brand from '$lib/components/Brand.svelte';
	import ThemeToggle from '$lib/components/ThemeToggle.svelte';
	import { Check, Leaf } from '@lucide/svelte';
	let { children } = $props();
</script>

<div class="min-h-screen lg:grid lg:grid-cols-2">
	<aside
		class="relative hidden flex-col justify-between border-r bg-secondary p-14 lg:flex xl:p-20"
	>
		<Brand />
		<div class="max-w-lg py-16">
			<div
				class="mb-8 inline-flex items-center gap-2 rounded-full border border-primary/20 px-4 py-2 text-sm text-primary"
			>
				<Leaf size={16} /> A little more room to live
			</div>
			<h1 class="text-5xl leading-[1.15] font-semibold tracking-tight xl:text-6xl">
				Your day.<br />A little clearer.
			</h1>
			<p class="mt-6 max-w-sm text-lg leading-relaxed text-muted-foreground">
				Make space for what matters. One calm place for your plans, routines, and everyday ideas.
			</p>
			<div class="mt-12 space-y-4 text-sm">
				{#each ['Find your focus', 'Build a rhythm that lasts', 'Keep the little things together'] as line (line)}
					<div class="flex items-center gap-3">
						<span
							class="flex size-6 items-center justify-center rounded-full bg-primary/10 text-primary"
						>
							<Check size={14} />
						</span>{line}
					</div>
				{/each}
			</div>
		</div>
		<p class="text-sm text-muted-foreground">Small steps. A more intentional everyday.</p>
	</aside>
	<main id="main" class="flex min-h-screen flex-col px-6 py-6 sm:px-12">
		<header class="flex items-center justify-between lg:justify-end">
			<div class="lg:hidden"><Brand /></div>
			<ThemeToggle />
		</header>
		<div class="mx-auto flex w-full max-w-sm flex-1 items-center py-12">
			<div class="w-full">{@render children()}</div>
		</div>
		<p class="text-center text-sm text-muted-foreground">
			Your personal space, thoughtfully organized.
		</p>
	</main>
</div>
