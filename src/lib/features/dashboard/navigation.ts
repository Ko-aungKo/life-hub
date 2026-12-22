import {
	LayoutDashboard,
	ListTodo,
	Sprout,
	CalendarDays,
	NotebookPen,
	ChartNoAxesCombined,
	Settings
} from '@lucide/svelte';

export const navigation = [
	{ href: '/overview', label: 'Overview', icon: LayoutDashboard },
	{ href: '/tasks', label: 'Tasks', icon: ListTodo },
	{ href: '/habits', label: 'Habits', icon: Sprout },
	{ href: '/calendar', label: 'Calendar', icon: CalendarDays },
	{ href: '/notes', label: 'Notes', icon: NotebookPen },
	{ href: '/analytics', label: 'Analytics', icon: ChartNoAxesCombined },
	{ href: '/settings', label: 'Settings', icon: Settings }
] as const;

export const featurePages = {
	tasks: {
		title: 'Tasks',
		description: 'A little structure for the things you want to do.',
		empty: 'Make room for your priorities',
		detail:
			'Task lists, due dates, and reminders will live here. Task management is coming in a later phase.',
		icon: ListTodo
	},
	habits: {
		title: 'Habits',
		description: 'Small steps, taken a little more often.',
		empty: 'Build your everyday rhythm',
		detail:
			'Create routines, check in each day, and celebrate your streaks. Habit tracking is coming in a later phase.',
		icon: Sprout
	},
	calendar: {
		title: 'Calendar',
		description: 'See your days with a little more perspective.',
		empty: 'A place for your plans',
		detail:
			'Your events and schedule will come together here. Calendar management is coming in a later phase.',
		icon: CalendarDays
	},
	notes: {
		title: 'Notes',
		description: 'Give your thoughts somewhere to land.',
		empty: 'Keep the ideas worth keeping',
		detail: 'Capture personal notes and organize your thoughts. Notes are coming in a later phase.',
		icon: NotebookPen
	},
	analytics: {
		title: 'Analytics',
		description: 'Notice the progress in your everyday.',
		empty: 'Your progress will tell a story',
		detail:
			'Explore patterns in your tasks and routines once tracking is available. Analytics are coming in a later phase.',
		icon: ChartNoAxesCombined
	},
	settings: {
		title: 'Settings',
		description: 'Make this space feel more like you.',
		empty: 'Your space, your preferences',
		detail:
			'Profile editing and account preferences are coming in a later phase. You can already switch themes and sign out from the top bar.',
		icon: Settings
	}
};
export type Feature = keyof typeof featurePages;
