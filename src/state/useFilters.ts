import { useEffect, useState } from 'react'
import type { Filters } from '../domain/filters.ts'

const PARAM_NAMES: Record<keyof Filters, string> = {
  search: 'ara',
  assignee: 'kisi',
  priority: 'oncelik',
}

const FILTER_KEYS = Object.keys(PARAM_NAMES) as (keyof Filters)[]

/** Filtreleri adres satırında tutar: yenilemede korunur, bağlantı olarak paylaşılabilir. */
export function useFilters() {
  const [filters, setFilters] = useState(readFromUrl)

  useEffect(() => {
    const url = new URL(window.location.href)
    for (const key of FILTER_KEYS) {
      if (filters[key] === '') url.searchParams.delete(PARAM_NAMES[key])
      else url.searchParams.set(PARAM_NAMES[key], filters[key])
    }
    // Her tuş vuruşu geçmişe yeni sayfa eklemesin diye push değil replace.
    window.history.replaceState(null, '', url)
  }, [filters])

  return [filters, setFilters] as const
}

function readFromUrl(): Filters {
  const params = new URLSearchParams(window.location.search)
  return {
    search: params.get(PARAM_NAMES.search) ?? '',
    assignee: params.get(PARAM_NAMES.assignee) ?? '',
    priority: params.get(PARAM_NAMES.priority) ?? '',
  }
}
