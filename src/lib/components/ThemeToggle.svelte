<script lang="ts">
	import { onMount } from 'svelte';
	import { Moon, Sun } from '@lucide/svelte';
	let dark = $state(false);
	onMount(() => {
		dark = document.documentElement.classList.contains('dark');
	});
	function toggleTheme() {
		dark = !dark;
		document.documentElement.classList.toggle('dark', dark);
		try {
			localStorage.setItem('lifehub-theme', dark ? 'dark' : 'light');
		} catch {
			/* Theme still works for this page. */
		}
	}
</script>

<button
	type="button"
	onclick={toggleTheme}
	aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
	class="flex size-11 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted"
>
	{#if dark}<Sun size={19} />{:else}<Moon size={19} />{/if}
</button>
