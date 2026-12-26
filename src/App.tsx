import { useState } from 'react'
import styles from './App.module.css'
import { Board } from './components/Board.tsx'
import { LoadErrorMessage, LoadingMessage } from './components/BoardStatus.tsx'
import { Notices } from './components/Notices.tsx'
import { todayIso } from './domain/dueDate.ts'
import { STATUS_LABELS } from './domain/labels.ts'
import type { Status, Task } from './domain/types.ts'
import { useBoard } from './state/useBoard.ts'
import { useNotices } from './state/useNotices.ts'

export function App() {
  const board = useBoard()
  const { notices, notify, dismiss } = useNotices()
  const [selectedStatus, setSelectedStatus] = useState<Status>('todo')
  const today = todayIso()

  function handleMove(task: Task) {
    const move = board.moveTask(task)
    notify(
      move.allowed
        ? { kind: 'info', text: `“${task.title}” ${STATUS_LABELS[move.to]} sütununa taşındı` }
        : { kind: 'error', text: `Taşınamadı: ${move.reason}` },
    )
    return move.allowed
  }

  return (
    <main className={styles.app}>
      <header className={styles.header}>
        <div>
          <h1>Ekip Görev Panosu</h1>
          <p>Görevler tek yönde ilerler: To Do → In Progress → Done</p>
        </div>
      </header>

      {board.phase === 'loading' && <LoadingMessage />}
      {board.phase === 'error' && <LoadErrorMessage onRetry={board.reload} />}
      {board.phase === 'ready' && (
        <Board
          tasks={board.tasks}
          users={board.users}
          today={today}
          selectedStatus={selectedStatus}
          onSelectStatus={setSelectedStatus}
          lastAddedId={null}
          onMove={handleMove}
          onToggleSubtask={board.toggleSubtask}
        />
      )}

      <Notices notices={notices} onDismiss={dismiss} />
    </main>
  )
}
