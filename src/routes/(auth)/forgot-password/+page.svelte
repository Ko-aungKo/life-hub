<script lang="ts">
	import AuthForm from '$lib/features/auth/AuthForm.svelte';
	let { data, form }: import('./$types').PageProps = $props();
</script>

<AuthForm mode="forgot-password" result={form} configured={data.configured} />
