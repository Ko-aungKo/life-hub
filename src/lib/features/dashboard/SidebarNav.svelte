<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { navigation } from './navigation';
	let { compact = false, onNavigate = () => {} }: { compact?: boolean; onNavigate?: () => void } =
		$props();
</script>

<nav aria-label="Main navigation" class="space-y-1.5">
	{#each navigation as item (item.href)}
		<a
			href={resolve(item.href)}
			onclick={onNavigate}
			aria-current={page.url.pathname === item.href ? 'page' : undefined}
			aria-label={compact ? item.label : undefined}
			title={compact ? item.label : undefined}
			class={[
				'flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors',
				page.url.pathname === item.href
					? 'bg-accent text-accent-foreground'
					: 'text-muted-foreground hover:bg-muted hover:text-foreground',
				item.label === 'Settings' && 'mt-7',
				compact && 'justify-center'
			]}
		>
			<item.icon size={19} strokeWidth={1.7} />{#if !compact}{item.label}{/if}
		</a>
	{/each}
</nav>
