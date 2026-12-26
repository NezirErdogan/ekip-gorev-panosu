export type Status = 'todo' | 'in_progress' | 'done'
export type Priority = 'low' | 'medium' | 'high'

export type User = {
  id: number
  name: string
  role: string
}

export type Subtask = {
  id: number
  title: string
  isDone: boolean
}

export type Task = {
  id: number
  title: string
  /** Veride atanmamış görevler var. */
  assigneeId: number | null
  priority: Priority
  /** YYYY-AA-GG. Veride tarihi olmayan görevler var. */
  dueDate: string | null
  status: Status
  subtasks: Subtask[]
}

export type BoardData = {
  users: User[]
  tasks: Task[]
}
