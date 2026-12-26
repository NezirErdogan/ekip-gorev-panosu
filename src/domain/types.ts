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
  assigneeId: number | null
  priority: Priority
  dueDate: string | null
  status: Status
  subtasks: Subtask[]
}

export type BoardData = {
  users: User[]
  tasks: Task[]
}
