import type { BoardData, Status } from '../domain/types.ts'

const DELAY_MS = 1000

function wait() {
  return new Promise((resolve) => setTimeout(resolve, DELAY_MS))
}

// ?hata=1 makes loading fail, ?hata=save makes saving a move fail.
function simulatedFailure() {
  return new URLSearchParams(window.location.search).get('hata')
}

export async function fetchBoard(): Promise<BoardData> {
  await wait()
  if (simulatedFailure() === '1') {
    throw new Error('Tasks could not be loaded')
  }
  const { default: data } = await import('./gorevler.json')
  return data as BoardData
}

export async function saveTaskStatus(_taskId: number, _status: Status): Promise<void> {
  await wait()
  if (simulatedFailure() === 'save') {
    throw new Error('Task status could not be saved')
  }
}
