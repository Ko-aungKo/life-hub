import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { RequestEvent } from '@sveltejs/kit';
import { login, register, forgotPassword, resetPassword } from './auth';
import { GET as confirm } from '../../routes/auth/confirm/+server';
import { handle } from '../../hooks.server';

vi.mock('./config', () => ({
	siteUrl: () => 'https://lifehub.example',
	getSupabaseConfig: () => null
}));

const auth = {
	signInWithPassword: vi.fn(),
	signUp: vi.fn(),
	resetPasswordForEmail: vi.fn(),
	updateUser: vi.fn(),
	signOut: vi.fn(),
	verifyOtp: vi.fn()
};
function event(fields: Record<string, string> = {}, signedIn = false): RequestEvent {
	const body = new FormData();
	for (const [key, value] of Object.entries(fields)) body.set(key, value);
	return {
		request: new Request('https://lifehub.example/login', { method: 'POST', body }),
		url: new URL('https://lifehub.example/login'),
		locals: { user: signedIn ? { id: 'user-id' } : null, supabase: { auth } },
		route: { id: '/(auth)/login' }
	} as unknown as RequestEvent;
}
beforeEach(() => vi.resetAllMocks());

describe('server auth actions', () => {
	it('rejects invalid inputs before making a Supabase request', async () => {
		expect(await login(event({ email: 'invalid', password: 'password' }))).toMatchObject({
			status: 400
		});
		expect(auth.signInWithPassword).not.toHaveBeenCalled();
	});
	it('keeps wrong-password errors generic and never returns a password', async () => {
		auth.signInWithPassword.mockResolvedValue({ error: { code: 'invalid_credentials' } });
		const result = await login(event({ email: 'alex@example.com', password: 'secret-password' }));
		expect(result).toMatchObject({ status: 400, data: { email: 'alex@example.com' } });
		expect(JSON.stringify(result)).not.toContain('secret-password');
	});
	it('redirects after successful login', async () => {
		auth.signInWithPassword.mockResolvedValue({ error: null });
		await expect(
			login(event({ email: 'alex@example.com', password: 'secret-password' }))
		).rejects.toMatchObject({ status: 303, location: '/overview' });
	});
	it('requests a verification email without assuming signup creates a session', async () => {
		auth.signUp.mockResolvedValue({ data: { session: null }, error: null });
		expect(
			await register(
				event({ email: 'alex@example.com', full_name: 'Alex', password: 'a long passphrase' })
			)
		).toHaveProperty('message');
		expect(auth.signUp).toHaveBeenCalledWith(
			expect.objectContaining({
				options: {
					data: { full_name: 'Alex' },
					emailRedirectTo: 'https://lifehub.example/auth/confirm'
				}
			})
		);
	});
	it('uses a fixed configured origin for recovery email', async () => {
		auth.resetPasswordForEmail.mockResolvedValue({ error: null });
		expect(await forgotPassword(event({ email: 'alex@example.com' }))).toHaveProperty('message');
		expect(auth.resetPasswordForEmail).toHaveBeenCalledWith('alex@example.com', {
			redirectTo: 'https://lifehub.example/auth/confirm'
		});
	});
	it('rejects unauthenticated password changes', async () => {
		await expect(
			resetPassword(event({ password: 'a long passphrase', confirm_password: 'a long passphrase' }))
		).rejects.toMatchObject({ location: '/login' });
		expect(auth.updateUser).not.toHaveBeenCalled();
	});
	it('updates a valid password and requests global logout', async () => {
		auth.updateUser.mockResolvedValue({ error: null });
		auth.signOut.mockResolvedValue({ error: null });
		await expect(
			resetPassword(
				event({ password: 'a long passphrase', confirm_password: 'a long passphrase' }, true)
			)
		).rejects.toMatchObject({ location: '/login?password=updated' });
		expect(auth.signOut).toHaveBeenCalledWith({ scope: 'global' });
	});
});

describe('confirmation and route guards', () => {
	it('verifies recovery links and ignores user-controlled next destinations', async () => {
		const request = event();
		request.url = new URL(
			'https://lifehub.example/auth/confirm?token_hash=example&type=recovery&next=https://evil.example'
		);
		auth.verifyOtp.mockResolvedValue({ error: null });
		await expect(confirm(request as Parameters<typeof confirm>[0])).rejects.toMatchObject({
			location: '/reset-password'
		});
		expect(auth.verifyOtp).toHaveBeenCalledWith({ token_hash: 'example', type: 'recovery' });
	});
	it('rejects unsupported token types without verifying them', async () => {
		const request = event();
		request.url = new URL('https://lifehub.example/auth/confirm?token_hash=example&type=invite');
		await expect(confirm(request as Parameters<typeof confirm>[0])).rejects.toMatchObject({
			location: '/login?error=confirmation'
		});
		expect(auth.verifyOtp).not.toHaveBeenCalled();
	});
	it('rejects expired confirmation links', async () => {
		const request = event();
		request.url = new URL('https://lifehub.example/auth/confirm?token_hash=example&type=signup');
		auth.verifyOtp.mockResolvedValue({ error: { message: 'Expired' } });
		await expect(confirm(request as Parameters<typeof confirm>[0])).rejects.toMatchObject({
			location: '/login?error=confirmation'
		});
	});
	it('guards protected requests before the route runs', async () => {
		const request = event();
		request.route = { id: '/(app)/overview' };
		const resolve = vi.fn();
		await expect(handle({ event: request, resolve })).rejects.toMatchObject({ location: '/login' });
		expect(resolve).not.toHaveBeenCalled();
	});
	it('marks public auth responses as private and non-cacheable', async () => {
		const response = await handle({ event: event(), resolve: async () => new Response('ok') });
		expect(response.headers.get('cache-control')).toBe('private, no-store');
	});
});
