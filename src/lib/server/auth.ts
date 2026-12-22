import { error, fail, redirect, type RequestEvent } from '@sveltejs/kit';
import {
	emailSchema,
	loginSchema,
	registrationSchema,
	resetSchema
} from '$lib/features/auth/schemas';
import { siteUrl } from './config';

export function requireUser(locals: App.Locals) {
	if (!locals.user) redirect(303, '/login');
	return locals.user;
}

function client(locals: App.Locals) {
	if (!locals.supabase)
		error(503, 'LifeHub is not connected yet. Configure the environment variables in .env.');
	return locals.supabase;
}

export async function login(event: RequestEvent) {
	const input = loginSchema.safeParse(Object.fromEntries(await event.request.formData()));
	if (!input.success) return fail(400, { error: input.error.issues[0].message });
	const { error: authError } = await client(event.locals).auth.signInWithPassword(input.data);
	if (authError)
		return fail(400, {
			error:
				authError.code === 'email_not_confirmed'
					? 'Verify your email before signing in. Check your inbox for the confirmation link.'
					: 'Unable to sign in. Check your email and password or try again later.',
			email: input.data.email
		});
	redirect(303, '/overview');
}

export async function register(event: RequestEvent) {
	const input = registrationSchema.safeParse(Object.fromEntries(await event.request.formData()));
	if (!input.success) return fail(400, { error: input.error.issues[0].message });
	const { email, password, full_name } = input.data;
	const supabase = client(event.locals);
	const { data, error: authError } = await supabase.auth.signUp({
		email,
		password,
		options: { data: { full_name }, emailRedirectTo: `${siteUrl()}/auth/confirm` }
	});
	if (authError)
		return fail(400, {
			error: 'We could not create your account. Please try again later.',
			email,
			full_name
		});
	if (data.session) redirect(303, '/overview');
	return {
		message:
			'Check your inbox for a verification link. If you already have an account, you can sign in or reset your password.'
	};
}

export async function forgotPassword(event: RequestEvent) {
	const input = emailSchema.safeParse(Object.fromEntries(await event.request.formData()));
	if (!input.success) return fail(400, { error: input.error.issues[0].message });
	const { error: authError } = await client(event.locals).auth.resetPasswordForEmail(
		input.data.email,
		{ redirectTo: `${siteUrl()}/auth/confirm` }
	);
	if (authError)
		return fail(400, { error: 'Unable to send a reset email right now. Please try again later.' });
	return { message: 'If an account exists for that email, a password reset link is on its way.' };
}

export async function resetPassword(event: RequestEvent) {
	requireUser(event.locals);
	const input = resetSchema.safeParse(Object.fromEntries(await event.request.formData()));
	if (!input.success) return fail(400, { error: input.error.issues[0].message });
	const supabase = client(event.locals);
	const { error: authError } = await supabase.auth.updateUser({ password: input.data.password });
	if (authError)
		return fail(400, {
			error:
				'Unable to change your password. Use a different password or request a fresh reset link.'
		});
	// Invalidate sessions after changing the password, including this recovery session.
	const { error: signOutError } = await supabase.auth.signOut({ scope: 'global' });
	if (signOutError)
		return {
			message:
				'Your password was changed, but we could not sign out all sessions. Please sign out using the profile menu.'
		};
	redirect(303, '/login?password=updated');
}
