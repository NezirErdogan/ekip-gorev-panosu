import { checkMove } from '../domain/moveRules.ts'
import type { BoardData, Status, Task, User } from '../domain/types.ts'

export type BoardState = {
  phase: 'loading' | 'error' | 'ready'
  users: User[]
  tasks: Task[]
  /** Taşıması ekranda görünen ama sunucudan cevabı beklenen görevler. */
  savingIds: number[]
}

export type BoardAction =
  | { type: 'loadStarted' }
  | { type: 'loaded'; data: BoardData }
  | { type: 'loadFailed' }
  | { type: 'taskAdded'; task: Task }
  | { type: 'subtaskToggled'; taskId: number; subtaskId: number }
  | { type: 'taskMoved'; taskId: number }
  | { type: 'moveSaved'; taskId: number }
  | { type: 'moveReverted'; taskId: number; previousStatus: Status }

export const initialState: BoardState = { phase: 'loading', users: [], tasks: [], savingIds: [] }

export function boardReducer(state: BoardState, action: BoardAction): BoardState {
  switch (action.type) {
    case 'loadStarted':
      return initialState

    case 'loaded':
      return { ...initialState, phase: 'ready', ...action.data }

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

    case 'taskMoved': {
      const task = state.tasks.find((candidate) => candidate.id === action.taskId)
      const move = task && checkMove(task)
      if (!move?.allowed) return state
      return {
        ...updateTask(state, action.taskId, (moved) => ({ ...moved, status: move.to })),
        savingIds: [...state.savingIds, action.taskId],
      }
    }

    case 'moveSaved':
      return withoutSaving(state, action.taskId)

    // Bütün panoyu eski haline döndürmek bu sırada yapılan başka değişiklikleri silerdi;
    // yalnızca ilgili görevin durumu geri alınır.
    case 'moveReverted':
      return updateTask(withoutSaving(state, action.taskId), action.taskId, (task) => ({
        ...task,
        status: action.previousStatus,
      }))
  }
}

function withoutSaving(state: BoardState, taskId: number): BoardState {
  return { ...state, savingIds: state.savingIds.filter((id) => id !== taskId) }
}

function updateTask(state: BoardState, taskId: number, update: (task: Task) => Task): BoardState {
  return {
    ...state,
    tasks: state.tasks.map((task) => (task.id === taskId ? update(task) : task)),
  }
}
