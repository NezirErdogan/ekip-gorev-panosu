import { useEffect, useState } from 'react'
import styles from './App.module.css'
import { Board } from './components/Board.tsx'
import { LoadErrorMessage, LoadingMessage, NoResultsMessage } from './components/BoardStatus.tsx'
import { cardId } from './components/cardId.ts'
import { FilterBar } from './components/FilterBar.tsx'
import { NewTaskDialog } from './components/NewTaskDialog.tsx'
import { Notices } from './components/Notices.tsx'
import { todayIso } from './domain/dueDate.ts'
import { EMPTY_FILTERS, filterTasks } from './domain/filters.ts'
import { STATUS_LABELS } from './domain/labels.ts'
import { checkMoveTo } from './domain/moveRules.ts'
import type { NewTask } from './domain/newTask.ts'
import type { Status, Task } from './domain/types.ts'
import { useBoard } from './state/useBoard.ts'
import { useFilters } from './state/useFilters.ts'
import { useNotices } from './state/useNotices.ts'

export function App() {
  const { notices, notify, dismiss } = useNotices()
  const board = useBoard(handleMoveFailed)
  const [filters, setFilters] = useFilters()
  const [selectedStatus, setSelectedStatus] = useState<Status>('todo')
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [lastAddedId, setLastAddedId] = useState<number | null>(null)
  const today = todayIso()
  const visibleTasks = filterTasks(board.tasks, filters)

  useEffect(() => {
    if (lastAddedId !== null) document.getElementById(cardId(lastAddedId))?.focus()
  }, [lastAddedId])

  function clearFilters() {
    setFilters(EMPTY_FILTERS)
  }

  function handleMove(task: Task) {
    const move = board.moveTask(task)
    notify({
      kind: 'info',
      taskId: task.id,
      text: move.allowed
        ? `Moved to ${STATUS_LABELS[move.to]}: ${task.title}`
        : `Cannot move: ${move.reason}`,
    })
    return move.allowed
  }

  function handleDrop(task: Task, target: Status) {
    const move = checkMoveTo(task, target)
    if (move.allowed) handleMove(task)
    else notify({ kind: 'info', taskId: task.id, text: `Cannot move: ${move.reason}` })
  }

  function handleMoveFailed(task: Task) {
    notify({
      kind: 'error',
      taskId: task.id,
      text: `Not saved, returned to ${STATUS_LABELS[task.status]}: ${task.title}`,
    })
  }

  function handleRetryMove(taskId: number) {
    const task = board.tasks.find((candidate) => candidate.id === taskId)
    if (task) handleMove(task)
  }

  function handleCreate(task: NewTask) {
    const added = board.addTask(task)
    const isVisible = filterTasks([added], filters).length > 0
    setLastAddedId(added.id)
    setSelectedStatus('todo')
    notify({
      kind: 'info',
      taskId: added.id,
      text: isVisible
        ? `Added to To Do: ${task.title}`
        : `Added, but hidden by the current filters: ${task.title}`,
    })
  }

  return (
    <main className={styles.app}>
      <header className={styles.header}>
        <div>
          <h1>Team Task Board</h1>
          <p>Tasks move one way: To&nbsp;Do → In&nbsp;Progress → Done</p>
        </div>
        {board.phase === 'ready' && (
          <button
            type="button"
            className="button buttonPrimary"
            onClick={() => setIsDialogOpen(true)}
          >
            New task
          </button>
        )}
      </header>

      {board.phase === 'loading' && <LoadingMessage />}
      {board.phase === 'error' && <LoadErrorMessage onRetry={board.reload} />}
      {board.phase === 'ready' && (
        <>
          <FilterBar
            filters={filters}
            users={board.users}
            onChange={setFilters}
            onClear={clearFilters}
          />
          {visibleTasks.length === 0 ? (
            <NoResultsMessage onClear={clearFilters} />
          ) : (
            <Board
              tasks={visibleTasks}
              users={board.users}
              savingIds={board.savingIds}
              today={today}
              selectedStatus={selectedStatus}
              onSelectStatus={setSelectedStatus}
              lastAddedId={lastAddedId}
              onMove={handleMove}
              onDrop={handleDrop}
              onToggleSubtask={board.toggleSubtask}
            />
          )}
        </>
      )}

      {isDialogOpen && (
        <NewTaskDialog
          users={board.users}
          today={today}
          onCreate={handleCreate}
          onClose={() => setIsDialogOpen(false)}
        />
      )}

      <Notices notices={notices} onDismiss={dismiss} onRetryMove={handleRetryMove} />
    </main>
  )
}
