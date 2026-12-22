<script lang="ts">
	import AuthForm from '$lib/features/auth/AuthForm.svelte';
	let { data, form }: import('./$types').PageProps = $props();
</script>

<AuthForm
	mode="login"
	result={form}
	configured={data.configured}
	notice={data.passwordUpdated
		? 'Password updated. Sign in with your new password.'
		: data.confirmationError
			? 'This email link is invalid or has expired. Request a new reset link, or register again to receive a verification email.'
			: ''}
/>
