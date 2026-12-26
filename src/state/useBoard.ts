import { useEffect, useReducer, useState } from 'react'
import { fetchBoard, saveTaskStatus } from '../api/boardApi.ts'
import { checkMove } from '../domain/moveRules.ts'
import type { MoveCheck } from '../domain/moveRules.ts'
import type { NewTask } from '../domain/newTask.ts'
import type { Task } from '../domain/types.ts'
import { boardReducer, initialState } from './boardReducer.ts'

export function useBoard(onMoveFailed: (task: Task) => void) {
  const [state, dispatch] = useReducer(boardReducer, initialState)
  const [loadAttempt, setLoadAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false
    dispatch({ type: 'loadStarted' })
    fetchBoard().then(
      (data) => !cancelled && dispatch({ type: 'loaded', data }),
      () => !cancelled && dispatch({ type: 'loadFailed' }),
    )
    return () => {
      cancelled = true
    }
  }, [loadAttempt])

  function reload() {
    setLoadAttempt((attempt) => attempt + 1)
  }

  function addTask({ subtaskTitles, ...fields }: NewTask) {
    const id = Math.max(0, ...state.tasks.map((existing) => existing.id)) + 1
    const subtasks = subtaskTitles.map((title, index) => ({
      id: id * 100 + index + 1,
      title,
      isDone: false,
    }))
    const task: Task = { ...fields, id, status: 'todo', subtasks }
    dispatch({ type: 'taskAdded', task })
    return task
  }

  function toggleSubtask(taskId: number, subtaskId: number) {
    dispatch({ type: 'subtaskToggled', taskId, subtaskId })
  }

  function moveTask(task: Task): MoveCheck {
    const move = checkMove(task)
    if (move.allowed) {
      dispatch({ type: 'taskMoved', taskId: task.id })
      saveTaskStatus(task.id, move.to).then(
        () => dispatch({ type: 'moveSaved', taskId: task.id }),
        () => {
          dispatch({ type: 'moveReverted', taskId: task.id, previousStatus: task.status })
          onMoveFailed(task)
        },
      )
    }
    return move
  }

  return { ...state, reload, addTask, toggleSubtask, moveTask }
}
