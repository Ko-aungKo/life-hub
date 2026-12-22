import { describe, expect, it } from 'vitest';
import { emailSchema, loginSchema, registrationSchema, resetSchema } from './schemas';

describe('authentication input boundaries', () => {
	it('normalizes email and trims display names', () => {
		expect(
			registrationSchema.parse({
				email: 'ALEX@example.com',
				full_name: ' Alex ',
				password: 'a long passphrase'
			})
		).toEqual({ email: 'alex@example.com', full_name: 'Alex', password: 'a long passphrase' });
	});
	it('rejects malformed email', () => {
		expect(emailSchema.safeParse({ email: 'not-an-email' }).success).toBe(false);
	});
	it('allows existing shorter passwords at login', () => {
		expect(loginSchema.safeParse({ email: 'alex@example.com', password: 'legacy' }).success).toBe(
			true
		);
	});
	it.each(['', 'short', 'a'.repeat(129)])('rejects invalid new password length', (password) => {
		expect(
			registrationSchema.safeParse({ email: 'alex@example.com', full_name: 'Alex', password })
				.success
		).toBe(false);
	});
	it('rejects mismatched confirmation', () => {
		expect(
			resetSchema.safeParse({
				password: 'a long passphrase',
				confirm_password: 'a different passphrase'
			}).success
		).toBe(false);
	});
	it('rejects blank and oversized names', () => {
		for (const full_name of ['  ', 'a'.repeat(81)])
			expect(
				registrationSchema.safeParse({
					email: 'alex@example.com',
					full_name,
					password: 'a long passphrase'
				}).success
			).toBe(false);
	});
});
