import { z } from 'zod';

export const emailSchema = z.object({
	email: z
		.email('Enter a valid email address.')
		.max(254)
		.transform((value) => value.toLowerCase())
});
export const passwordSchema = z
	.string()
	.min(12, 'Use at least 12 characters.')
	.max(128, 'Use at most 128 characters.');
export const loginSchema = emailSchema.extend({
	password: z.string().min(1, 'Enter your password.').max(128)
});
export const registrationSchema = emailSchema.extend({
	full_name: z.string().trim().min(1, 'Enter your name.').max(80),
	password: passwordSchema
});
export const resetSchema = z
	.object({ password: passwordSchema, confirm_password: z.string() })
	.refine((data) => data.password === data.confirm_password, {
		message: 'Passwords must match.',
		path: ['confirm_password']
	});
export type AuthMode = 'login' | 'register' | 'forgot-password' | 'reset-password';
export type AuthResult = { message?: string; error?: string; email?: string; full_name?: string };
