import type { BoardData } from '../domain/types.ts'

const DELAY_MS = 1000

function wait() {
  return new Promise((resolve) => setTimeout(resolve, DELAY_MS))
}

/** Hata simülasyonu adres satırından açılır: ?hata=1 */
function simulatedFailure() {
  return new URLSearchParams(window.location.search).get('hata')
}

export async function fetchBoard(): Promise<BoardData> {
  await wait()
  if (simulatedFailure() === '1') {
    throw new Error('Görevler yüklenemedi')
  }
  const { default: data } = await import('./gorevler.json')
  return data as BoardData
}
