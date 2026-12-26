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

  // Yeni kart 100+ görevlik listede kaybolmasın: ekrana gelir ve klavye odağını alır.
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
        ? `${STATUS_LABELS[move.to]} sütununa taşındı: ${task.title}`
        : `Taşınamadı: ${move.reason}`,
    })
    return move.allowed
  }

  function handleMoveFailed(task: Task) {
    notify({
      kind: 'error',
      taskId: task.id,
      text: `Kaydedilemedi, ${STATUS_LABELS[task.status]} sütununa geri alındı: ${task.title}`,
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
        ? `To Do sütununa eklendi: ${task.title}`
        : `Eklendi ama açık filtreler yüzünden görünmüyor: ${task.title}`,
    })
  }

  return (
    <main className={styles.app}>
      <header className={styles.header}>
        <div>
          <h1>Ekip Görev Panosu</h1>
          <p>Görevler tek yönde ilerler: To&nbsp;Do → In&nbsp;Progress → Done</p>
        </div>
        {board.phase === 'ready' && (
          <button
            type="button"
            className="button buttonPrimary"
            onClick={() => setIsDialogOpen(true)}
          >
            Yeni görev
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
              onMove={handleMove}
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
