export interface Assignment {
  id: string
  user_id: string
  title: string
  course: string
  raw_content: string
  due_date: string
  suggested_start_date: string
  time_estimate_hours: number
  summary: string
  subtasks: string[]
  difficulty: 'easy' | 'medium' | 'hard'
  status: 'pending' | 'in_progress' | 'complete'
  created_at: string
  completed_at: string | null
}

export interface GeminiAnalysisResponse {
  summary: string
  time_estimate_hours: number
  subtasks: string[]
  difficulty: 'easy' | 'medium' | 'hard'
}
