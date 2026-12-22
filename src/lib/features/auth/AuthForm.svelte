<script lang="ts">
	import { resolve } from '$app/paths';
	import { enhance } from '$app/forms';
	import { fromAction } from 'svelte/attachments';
	import type { SubmitFunction } from '@sveltejs/kit';
	import { LoaderCircle, Mail } from '@lucide/svelte';
	import { Button } from '$lib/components/ui/button';
	import type { AuthMode, AuthResult } from './schemas';
	let {
		mode,
		result,
		configured,
		notice = ''
	}: {
		mode: AuthMode;
		result?: AuthResult | null;
		configured: boolean;
		notice?: string;
	} = $props();
	let pending = $state(false);
	let networkError = $state('');
	const copy = {
		login: {
			title: 'Welcome back',
			description: 'A fresh start to a more focused day.',
			button: 'Sign in'
		},
		register: {
			title: 'Make yourself at home',
			description: 'Your everyday, a little more organized.',
			button: 'Create account'
		},
		'forgot-password': {
			title: 'Forgot your password?',
			description: 'We’ll send you a link to get back to your space.',
			button: 'Send reset link'
		},
		'reset-password': {
			title: 'A fresh start',
			description: 'Choose a strong new password for your account.',
			button: 'Update password'
		}
	};
	let content = $derived(copy[mode]);
	const submit: SubmitFunction<
		Record<string, unknown> | undefined,
		Record<string, unknown> | undefined
	> = () => {
		pending = true;
		networkError = '';
		return async ({ result: actionResult, update }) => {
			try {
				if (actionResult.type === 'error') networkError = 'Something went wrong. Please try again.';
				else await update({ reset: false });
			} finally {
				pending = false;
			}
		};
	};
</script>

<svelte:head><title>{content.title} · LifeHub</title></svelte:head>
<div class="mb-8">
	<h1 class="text-3xl font-semibold tracking-tight">{content.title}</h1>
	<p class="mt-3 text-muted-foreground">{content.description}</p>
</div>
{#if !configured}<div class="mb-6 rounded-lg border bg-muted p-4 text-sm" role="status">
		<strong>Connect your workspace</strong>
		<p class="mt-1">
			Set the Supabase environment variables to enable authentication. See the README for setup
			instructions.
		</p>
	</div>{/if}
{#if notice}<p role="status" class="mb-5 rounded-lg bg-accent p-4 text-sm text-accent-foreground">
		{notice}
	</p>{/if}
{#if result?.message}<div
		role="status"
		class="mb-5 rounded-lg bg-accent p-4 text-sm leading-relaxed text-accent-foreground"
	>
		<Mail class="mb-2" size={20} />{result.message}
	</div>{/if}
{#if result?.error || networkError}<p
		role="alert"
		class="mb-5 rounded-lg border border-destructive/30 p-4 text-sm text-destructive"
	>
		{networkError || result?.error}
	</p>{/if}
<form
	method="POST"
	class="space-y-5"
	aria-busy={pending}
	{@attach fromAction(enhance, () => submit)}
>
	{#if mode === 'register'}<div>
			<label class="label" for="full_name">Your name</label><input
				class="field"
				id="full_name"
				name="full_name"
				autocomplete="name"
				placeholder="Alex Morgan"
				required
				maxlength="80"
				value={result?.full_name ?? ''}
			/>
		</div>{/if}
	{#if mode !== 'reset-password'}<div>
			<label class="label" for="email">Email address</label><input
				class="field"
				id="email"
				name="email"
				type="email"
				autocomplete="email"
				placeholder="you@example.com"
				required
				maxlength="254"
				value={result?.email ?? ''}
			/>
		</div>{/if}
	{#if mode !== 'forgot-password'}
		<div>
			<div class="flex items-center justify-between">
				<label class="label" for="password">
					{mode === 'reset-password' ? 'New password' : 'Password'}
				</label>{#if mode === 'login'}<a
						href={resolve('/forgot-password')}
						class="mb-2 text-sm text-primary hover:underline"
					>
						Forgot password?
					</a>{/if}
			</div>
			<input
				class="field"
				id="password"
				name="password"
				type="password"
				autocomplete={mode === 'login' ? 'current-password' : 'new-password'}
				required
				minlength={mode === 'login' ? 1 : 12}
				maxlength="128"
				aria-describedby={mode !== 'login' ? 'password-help' : undefined}
			/>
			{#if mode !== 'login'}<p id="password-help" class="mt-2 text-sm text-muted-foreground">
					Use 12–128 characters. A memorable passphrase works well.
				</p>{/if}
		</div>
	{/if}
	{#if mode === 'reset-password'}<div>
			<label class="label" for="confirm_password">Confirm password</label><input
				class="field"
				id="confirm_password"
				name="confirm_password"
				type="password"
				autocomplete="new-password"
				required
				maxlength="128"
			/>
		</div>{/if}
	<Button type="submit" class="min-h-12 w-full" disabled={pending || !configured}>
		{#if pending}<LoaderCircle size={16} class="animate-spin" /> Working…{:else}{content.button}{/if}
	</Button>
</form>
<p class="mt-8 text-center text-sm text-muted-foreground">
	{#if mode === 'login'}New to LifeHub? <a
			class="font-medium text-primary hover:underline"
			href={resolve('/register')}
		>
			Create an account
		</a>
	{:else}<a class="font-medium text-primary hover:underline" href={resolve('/login')}>
			Back to sign in
		</a>{/if}
</p>
