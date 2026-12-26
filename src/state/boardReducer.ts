import { checkMove } from '../domain/moveRules.ts'
import type { NewTask } from '../domain/newTask.ts'
import type { BoardData, Status, Task, User } from '../domain/types.ts'

export type BoardState = {
  phase: 'loading' | 'error' | 'ready'
  users: User[]
  tasks: Task[]
}

export type BoardAction =
  | { type: 'loadStarted' }
  | { type: 'loaded'; data: BoardData }
  | { type: 'loadFailed' }
  | { type: 'taskAdded'; id: number; task: NewTask }
  | { type: 'subtaskToggled'; taskId: number; subtaskId: number }
  | { type: 'taskMoved'; taskId: number }

export const initialState: BoardState = { phase: 'loading', users: [], tasks: [] }

export function boardReducer(state: BoardState, action: BoardAction): BoardState {
  switch (action.type) {
    case 'loadStarted':
      return initialState

    case 'loaded':
      return { phase: 'ready', users: action.data.users, tasks: action.data.tasks }

    case 'loadFailed':
      return { ...initialState, phase: 'error' }

    case 'taskAdded': {
      const task: Task = { ...action.task, id: action.id, status: 'todo', subtasks: [] }
      return { ...state, tasks: [...state.tasks, task] }
    }

    case 'subtaskToggled':
      return updateTask(state, action.taskId, (task) => {
        // Done bir görevde alt görev geri açılırsa "açık alt görevle Done olunmaz" kuralı bozulur.
        if (task.status === 'done') return task
        return {
          ...task,
          subtasks: task.subtasks.map((subtask) =>
            subtask.id === action.subtaskId ? { ...subtask, isDone: !subtask.isDone } : subtask,
          ),
        }
      })

    case 'taskMoved':
      return updateTask(state, action.taskId, (task) => {
        const move = checkMove(task)
        return move.allowed ? withStatus(task, move.to) : task
      })
  }
}

function withStatus(task: Task, status: Status): Task {
  return { ...task, status }
}

function updateTask(state: BoardState, taskId: number, update: (task: Task) => Task): BoardState {
  return {
    ...state,
    tasks: state.tasks.map((task) => (task.id === taskId ? update(task) : task)),
  }
}
