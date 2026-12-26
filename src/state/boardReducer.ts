import { checkMove } from '../domain/moveRules.ts'
import type { BoardData, Task, User } from '../domain/types.ts'

export type BoardState = {
  phase: 'loading' | 'error' | 'ready'
  users: User[]
  tasks: Task[]
}

export type BoardAction =
  | { type: 'loadStarted' }
  | { type: 'loaded'; data: BoardData }
  | { type: 'loadFailed' }
  | { type: 'taskAdded'; task: Task }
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

    case 'taskAdded':
      return { ...state, tasks: [...state.tasks, action.task] }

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
        return move.allowed ? { ...task, status: move.to } : task
      })
  }
}

function updateTask(state: BoardState, taskId: number, update: (task: Task) => Task): BoardState {
  return {
    ...state,
    tasks: state.tasks.map((task) => (task.id === taskId ? update(task) : task)),
  }
}
