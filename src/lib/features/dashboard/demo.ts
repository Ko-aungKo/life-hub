// Illustrative records only. These must never be presented as the user's real activity.
export type DemoTask = { title: string; category: string; time: string; completed: boolean };
export type DemoEvent = { title: string; time: string; category: string };
export const demoEvents: DemoEvent[] = [
	{ title: 'A moment to reset', time: '12:30 – 1:00 PM', category: 'Personal time' },
	{ title: 'Weekly planning', time: '4:00 – 4:30 PM', category: 'Focus time' }
];
