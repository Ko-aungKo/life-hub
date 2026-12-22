<script lang="ts">
	import { resolve } from '$app/paths';
	import { page, navigating } from '$app/state';
	import { onMount } from 'svelte';
	import { Dialog, DropdownMenu } from 'bits-ui';
	import {
		Menu,
		X,
		PanelLeftClose,
		PanelLeftOpen,
		ChevronDown,
		LogOut,
		Settings,
		Leaf
	} from '@lucide/svelte';
	import Brand from '$lib/components/Brand.svelte';
	import ThemeToggle from '$lib/components/ThemeToggle.svelte';
	import SidebarNav from '$lib/features/dashboard/SidebarNav.svelte';
	import { navigation } from '$lib/features/dashboard/navigation';
	let { data, children }: import('./$types').LayoutProps = $props();
	let compact = $state(false);
	let mobileOpen = $state(false);
	let logoutForm: HTMLFormElement;
	let title = $derived(
		navigation.find((item) => item.href === page.url.pathname)?.label ?? 'Your space'
	);
	let initials = $derived(
		data.user.name === 'there'
			? 'LH'
			: data.user.name
					.split(' ')
					.map((part) => part[0])
					.slice(0, 2)
					.join('')
					.toUpperCase()
	);
	onMount(() => {
		try {
			compact = localStorage.getItem('lifehub-sidebar') === 'compact';
		} catch {
			/* Optional preference. */
		}
	});
	function toggleSidebar() {
		compact = !compact;
		try {
			localStorage.setItem('lifehub-sidebar', compact ? 'compact' : 'expanded');
		} catch {
			/* Optional preference. */
		}
	}
</script>

<a
	href="#main-content"
	class="fixed top-2 left-2 z-50 -translate-y-20 rounded-lg bg-primary px-4 py-3 text-primary-foreground focus:translate-y-0"
>
	Skip to content
</a>
<div class="flex min-h-screen">
	<aside
		class={[
			'sticky top-0 hidden h-screen shrink-0 flex-col border-r bg-card px-4 py-7 transition-[width] lg:flex',
			compact ? 'w-20' : 'w-60'
		]}
	>
		<div class="mb-10 px-2"><Brand {compact} /></div>
		<SidebarNav {compact} />
		{#if !compact}<div class="mt-auto rounded-xl bg-secondary p-4">
				<Leaf size={20} class="mb-3 text-primary" />
				<p class="text-sm font-medium">A little better, every day.</p>
				<p class="mt-2 text-sm leading-relaxed text-muted-foreground">
					Progress is built in small moments. Make one yours.
				</p>
			</div>{/if}
		<button
			type="button"
			onclick={toggleSidebar}
			aria-label={compact ? 'Expand sidebar' : 'Collapse sidebar'}
			aria-expanded={!compact}
			class="mt-6 flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm text-muted-foreground hover:bg-muted"
		>
			{#if compact}<PanelLeftOpen size={19} />{:else}<PanelLeftClose size={19} /> Collapse sidebar{/if}
		</button>
	</aside>
	<div class="min-w-0 flex-1">
		<header
			class="sticky top-0 z-20 flex h-20 items-center justify-between gap-3 border-b bg-card px-5 sm:px-8 lg:px-10"
		>
			<div class="flex items-center gap-3">
				<Dialog.Root bind:open={mobileOpen}>
					<Dialog.Trigger
						class="flex size-11 items-center justify-center rounded-lg hover:bg-muted lg:hidden"
						aria-label="Open navigation"
					>
						<Menu size={21} />
					</Dialog.Trigger>
					<Dialog.Portal>
						<Dialog.Overlay class="fixed inset-0 z-40 bg-black/35" /><Dialog.Content
							class="fixed inset-y-0 left-0 z-50 w-[min(85vw,300px)] bg-card p-6 shadow-xl"
						>
							<div class="mb-8 flex items-center justify-between">
								<Brand /><Dialog.Close
									aria-label="Close navigation"
									class="flex size-11 items-center justify-center rounded-lg hover:bg-muted"
								>
									<X size={20} />
								</Dialog.Close>
							</div>
							<Dialog.Title class="sr-only">Navigation</Dialog.Title><Dialog.Description
								class="sr-only"
							>
								Explore your LifeHub workspace.
							</Dialog.Description>
							<SidebarNav onNavigate={() => (mobileOpen = false)} />
						</Dialog.Content>
					</Dialog.Portal>
				</Dialog.Root>
				<div class="flex items-center gap-3 text-sm">
					<span class="hidden text-muted-foreground sm:inline">My workspace</span><span
						class="hidden text-border sm:inline"
					>
						/
					</span><span class="font-medium">{title}</span>
				</div>
			</div>
			<div class="flex items-center gap-3">
				<ThemeToggle />
				<div class="h-7 w-px bg-border"></div>
				<DropdownMenu.Root>
					<DropdownMenu.Trigger
						class="flex min-h-11 items-center gap-3 rounded-lg px-1.5 hover:bg-muted"
						aria-label="Open account menu"
					>
						<span
							class="flex size-9 items-center justify-center rounded-full bg-accent text-sm font-semibold text-accent-foreground"
						>
							{initials}
						</span><span class="hidden max-w-36 truncate text-sm font-medium sm:block">
							{data.user.name === 'there' ? 'My account' : data.user.name}
						</span><ChevronDown size={15} class="text-muted-foreground" />
					</DropdownMenu.Trigger>
					<DropdownMenu.Portal>
						<DropdownMenu.Content
							align="end"
							sideOffset={10}
							class="z-50 w-64 rounded-xl border bg-popover p-2 shadow-lg"
						>
							<div class="border-b px-3 py-3">
								<p class="text-sm font-medium">Your account</p>
								<p class="mt-1 truncate text-sm text-muted-foreground">{data.user.email}</p>
							</div>
							<DropdownMenu.Item
								onSelect={() => {
									window.location.href = resolve('/settings');
								}}
								class="mt-1 flex min-h-11 cursor-pointer items-center gap-2 rounded-md px-3 text-sm outline-none data-highlighted:bg-muted"
							>
								<Settings size={16} /> Settings
							</DropdownMenu.Item>
							<DropdownMenu.Item
								onSelect={() => logoutForm.requestSubmit()}
								class="flex min-h-11 cursor-pointer items-center gap-2 rounded-md px-3 text-sm outline-none data-highlighted:bg-muted"
							>
								<LogOut size={16} /> Sign out
							</DropdownMenu.Item>
						</DropdownMenu.Content>
					</DropdownMenu.Portal>
				</DropdownMenu.Root>
				<form bind:this={logoutForm} method="POST" action={resolve('/auth/logout')} hidden></form>
			</div>
		</header>
		{#if navigating}<div
				role="status"
				class="fixed top-20 right-0 left-0 z-30 h-1 animate-pulse bg-primary"
			>
				<span class="sr-only">Loading page…</span>
			</div>{/if}
		<main
			id="main-content"
			class="mx-auto max-w-[1440px] p-5 sm:p-8 lg:p-10"
			aria-busy={Boolean(navigating)}
		>
			{#if data.profileUnavailable}<p
					role="status"
					class="mb-6 rounded-lg border bg-card p-4 text-sm text-muted-foreground"
				>
					Your profile could not be loaded. You can still explore your workspace. Please try again
					later.
				</p>{/if}
			{@render children()}
		</main>
	</div>
</div>
