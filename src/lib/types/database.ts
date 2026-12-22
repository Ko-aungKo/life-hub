export type TaskPriority = 'low' | 'medium' | 'high';
export type TaskStatus = 'pending' | 'in_progress' | 'completed';
export type RecurrenceFrequency = 'daily' | 'weekly' | 'monthly' | 'custom';
export type HabitFrequency = 'daily' | 'weekdays';

export type Database = {
	public: {
		Tables: {
			profiles: {
				Row: { id: string; full_name: string; created_at: string; updated_at: string };
				Insert: { id: string; full_name?: string; created_at?: string; updated_at?: string };
				Update: { full_name?: string };
				Relationships: [];
			};
			task_recurrence_rules: {
				Row: {
					id: string;
					user_id: string;
					title: string;
					description: string;
					priority: TaskPriority;
					category: string | null;
					due_time: string | null;
					frequency: RecurrenceFrequency;
					interval_count: number;
					weekdays: number[];
					month_day: number | null;
					start_date: string;
					end_date: string | null;
					is_active: boolean;
					created_at: string;
					updated_at: string;
				};
				Insert: {
					id?: string;
					user_id: string;
					title: string;
					description?: string;
					priority?: TaskPriority;
					category?: string | null;
					due_time?: string | null;
					frequency: RecurrenceFrequency;
					interval_count?: number;
					weekdays?: number[];
					month_day?: number | null;
					start_date: string;
					end_date?: string | null;
					is_active?: boolean;
					created_at?: string;
					updated_at?: string;
				};
				Update: {
					title?: string;
					description?: string;
					priority?: TaskPriority;
					category?: string | null;
					due_time?: string | null;
					frequency?: RecurrenceFrequency;
					interval_count?: number;
					weekdays?: number[];
					month_day?: number | null;
					start_date?: string;
					end_date?: string | null;
					is_active?: boolean;
				};
				Relationships: [];
			};
			tasks: {
				Row: {
					id: string;
					user_id: string;
					recurrence_rule_id: string | null;
					occurrence_date: string | null;
					title: string;
					description: string;
					due_at: string | null;
					priority: TaskPriority;
					status: TaskStatus;
					category: string | null;
					completed_at: string | null;
					created_at: string;
					updated_at: string;
				};
				Insert: {
					id?: string;
					user_id: string;
					recurrence_rule_id?: string | null;
					occurrence_date?: string | null;
					title: string;
					description?: string;
					due_at?: string | null;
					priority?: TaskPriority;
					status?: TaskStatus;
					category?: string | null;
					completed_at?: string | null;
					created_at?: string;
					updated_at?: string;
				};
				Update: {
					recurrence_rule_id?: string | null;
					occurrence_date?: string | null;
					title?: string;
					description?: string;
					due_at?: string | null;
					priority?: TaskPriority;
					status?: TaskStatus;
					category?: string | null;
					completed_at?: string | null;
				};
				Relationships: [];
			};
			habits: {
				Row: {
					id: string;
					user_id: string;
					name: string;
					description: string;
					icon: string;
					color: string;
					frequency: HabitFrequency;
					selected_weekdays: number[];
					start_date: string;
					is_archived: boolean;
					created_at: string;
					updated_at: string;
				};
				Insert: {
					id?: string;
					user_id: string;
					name: string;
					description?: string;
					icon?: string;
					color?: string;
					frequency?: HabitFrequency;
					selected_weekdays?: number[];
					start_date?: string;
					is_archived?: boolean;
					created_at?: string;
					updated_at?: string;
				};
				Update: {
					name?: string;
					description?: string;
					icon?: string;
					color?: string;
					frequency?: HabitFrequency;
					selected_weekdays?: number[];
					start_date?: string;
					is_archived?: boolean;
				};
				Relationships: [];
			};
			habit_completions: {
				Row: {
					id: string;
					user_id: string;
					habit_id: string;
					completed_date: string;
					created_at: string;
				};
				Insert: {
					id?: string;
					user_id: string;
					habit_id: string;
					completed_date: string;
					created_at?: string;
				};
				Update: never;
				Relationships: [];
			};
			notes: {
				Row: {
					id: string;
					user_id: string;
					title: string;
					content: string;
					category: string | null;
					tags: string[];
					is_pinned: boolean;
					created_at: string;
					updated_at: string;
				};
				Insert: {
					id?: string;
					user_id: string;
					title: string;
					content?: string;
					category?: string | null;
					tags?: string[];
					is_pinned?: boolean;
					created_at?: string;
					updated_at?: string;
				};
				Update: {
					title?: string;
					content?: string;
					category?: string | null;
					tags?: string[];
					is_pinned?: boolean;
				};
				Relationships: [];
			};
		};
		Views: { [_ in never]: never };
		Functions: { [_ in never]: never };
		Enums: { [_ in never]: never };
		CompositeTypes: { [_ in never]: never };
	};
};

export type Profile = Database['public']['Tables']['profiles']['Row'];
export type TaskRecurrenceRule = Database['public']['Tables']['task_recurrence_rules']['Row'];
export type Task = Database['public']['Tables']['tasks']['Row'];
export type Habit = Database['public']['Tables']['habits']['Row'];
export type HabitCompletion = Database['public']['Tables']['habit_completions']['Row'];
export type Note = Database['public']['Tables']['notes']['Row'];
