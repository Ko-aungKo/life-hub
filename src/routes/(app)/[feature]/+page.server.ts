import { error } from '@sveltejs/kit';
import type { Feature } from '$lib/features/dashboard/navigation';
const features: Feature[] = ['calendar', 'analytics', 'settings'];
export const load = ({ params }: import('./$types').PageServerLoadEvent) => {
	if (!features.includes(params.feature as Feature)) error(404, 'This page does not exist.');
	return { feature: params.feature as Feature };
};
