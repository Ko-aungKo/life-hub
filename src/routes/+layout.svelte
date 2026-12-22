<script lang="ts">
	import '../app.css';
	let { children } = $props();
</script>

<svelte:head>
	<meta
		name="description"
		content="LifeHub — a little more clarity for your everyday. Your tasks, habits, and plans, together."
	/>
</svelte:head>
{@render children()}
