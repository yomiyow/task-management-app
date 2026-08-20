export interface Task {
  id: string;
  title: string;
  description: string | null;
  is_completed: boolean;
  created_at: string;
  updated_at: string;
}

export type TaskFormData = Pick<Task, 'title' | 'description'>;

export type TaskStatus = 'all' | 'completed' | 'incomplete';