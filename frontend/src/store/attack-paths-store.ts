'use client'
import { create } from 'zustand'

interface AttackPathsStore {
  selectedNodeId: string | null
  isDetailPanelOpen: boolean
  selectNode: (id: string) => void
  closeDetailPanel: () => void
}

export const useAttackPathsStore = create<AttackPathsStore>((set) => ({
  selectedNodeId: null,
  isDetailPanelOpen: false,
  selectNode: (id) => set({ selectedNodeId: id, isDetailPanelOpen: true }),
  closeDetailPanel: () => set({ isDetailPanelOpen: false, selectedNodeId: null }),
}))
