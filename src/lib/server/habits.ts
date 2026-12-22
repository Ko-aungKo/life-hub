import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database, Habit, HabitCompletion, HabitFrequency } from '$lib/types/database';

const HABIT_COLUMNS =
	'id, user_id, name, description, icon, color, frequency, selected_weekdays, start_date, is_archived, created_at, updated_at';

const COMPLETION_COLUMNS = 'id, user_id, habit_id, completed_date, created_at';

export async function listHabitsWithCompletions(
	supabase: SupabaseClient<Database>,
	userId: string
): Promise<{ habits: Habit[]; completions: HabitCompletion[]; error: string | null }> {
	const [{ data: habits, error: habitsError }, { data: completions, error: completionsError }] =
		await Promise.all([
			supabase
				.from('habits')
				.select(HABIT_COLUMNS)
				.eq('user_id', userId)
				.order('created_at', { ascending: false }),
			supabase
				.from('habit_completions')
				.select(COMPLETION_COLUMNS)
				.eq('user_id', userId)
				.order('completed_date', { ascending: false })
		]);

	if (habitsError || completionsError) {
		return { habits: [], completions: [], error: 'Unable to load habits right now.' };
	}
	return { habits: habits ?? [], completions: completions ?? [], error: null };
}

export async function createHabit(
	supabase: SupabaseClient<Database>,
	userId: string,
	input: {
		name: string;
		description: string;
		icon: string;
		color: string;
		frequency: HabitFrequency;
		selectedWeekdays: number[];
		startDate: string;
	}
): Promise<{ error: string | null }> {
	const { error } = await supabase.from('habits').insert({
		user_id: userId,
		name: input.name,
		description: input.description,
		icon: input.icon,
		color: input.color,
		frequency: input.frequency,
		selected_weekdays: input.selectedWeekdays,
		start_date: input.startDate
	});
	return { error: error ? 'Unable to create habit.' : null };
}

export async function updateHabit(
	supabase: SupabaseClient<Database>,
	userId: string,
	input: {
		id: string;
		name: string;
		description: string;
		icon: string;
		color: string;
		frequency: HabitFrequency;
		selectedWeekdays: number[];
		startDate: string;
	}
): Promise<{ error: string | null }> {
	const { error } = await supabase
		.from('habits')
		.update({
			name: input.name,
			description: input.description,
			icon: input.icon,
			color: input.color,
			frequency: input.frequency,
			selected_weekdays: input.selectedWeekdays,
			start_date: input.startDate
		})
		.eq('id', input.id)
		.eq('user_id', userId);
	return { error: error ? 'Unable to update habit.' : null };
}

export async function setHabitArchived(
	supabase: SupabaseClient<Database>,
	userId: string,
	habitId: string,
	isArchived: boolean
): Promise<{ error: string | null }> {
	const { error } = await supabase
		.from('habits')
		.update({ is_archived: isArchived })
		.eq('id', habitId)
		.eq('user_id', userId);
	return { error: error ? 'Unable to update habit.' : null };
}

export async function deleteHabit(
	supabase: SupabaseClient<Database>,
	userId: string,
	habitId: string
): Promise<{ error: string | null }> {
	const { error } = await supabase.from('habits').delete().eq('id', habitId).eq('user_id', userId);
	return { error: error ? 'Unable to delete habit.' : null };
}

export async function toggleHabitCompletion(
	supabase: SupabaseClient<Database>,
	userId: string,
	habitId: string,
	completedDate: string,
	completed: boolean
): Promise<{ error: string | null }> {
	if (completed) {
		const { error } = await supabase.from('habit_completions').upsert(
			{
				user_id: userId,
				habit_id: habitId,
				completed_date: completedDate
			},
			{ onConflict: 'habit_id,completed_date', ignoreDuplicates: true }
		);
		return { error: error ? 'Unable to mark habit completed.' : null };
	}

	const { error } = await supabase
		.from('habit_completions')
		.delete()
		.eq('habit_id', habitId)
		.eq('user_id', userId)
		.eq('completed_date', completedDate);
	return { error: error ? 'Unable to undo habit completion.' : null };
}
