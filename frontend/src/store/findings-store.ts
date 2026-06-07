'use client'
import { create } from 'zustand'
import { Severity, FindingStatus, FindingCategory, AssetType, Environment } from '@/types'

export interface FindingsFiltersState {
  severity: Severity[]
  status: FindingStatus[]
  environment: Environment[]
  namespace: string[]
  assetType: AssetType[]
  category: FindingCategory[]
  search: string
}

interface FindingsStore {
  selectedFindingId: string | null
  isDrawerOpen: boolean
  openFinding: (id: string) => void
  closeDrawer: () => void

  filters: FindingsFiltersState
  setFilter: <K extends keyof FindingsFiltersState>(key: K, value: FindingsFiltersState[K]) => void
  resetFilters: () => void

  sortColumn: string
  sortDirection: 'asc' | 'desc'
  setSorting: (column: string, direction: 'asc' | 'desc') => void

  currentPage: number
  setPage: (page: number) => void
}

const defaultFilters: FindingsFiltersState = {
  severity: [],
  status: [],
  environment: [],
  namespace: [],
  assetType: [],
  category: [],
  search: '',
}

export const useFindingsStore = create<FindingsStore>((set) => ({
  selectedFindingId: null,
  isDrawerOpen: false,
  openFinding: (id) => set({ selectedFindingId: id, isDrawerOpen: true }),
  closeDrawer: () => set({ isDrawerOpen: false, selectedFindingId: null }),

  filters: defaultFilters,
  setFilter: (key, value) => set(s => ({ filters: { ...s.filters, [key]: value }, currentPage: 0 })),
  resetFilters: () => set({ filters: defaultFilters, currentPage: 0 }),

  sortColumn: 'riskScore',
  sortDirection: 'desc',
  setSorting: (column, direction) => set({ sortColumn: column, sortDirection: direction }),

  currentPage: 0,
  setPage: (page) => set({ currentPage: page }),
}))
