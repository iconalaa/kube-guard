'use client'
import { create } from 'zustand'

interface AssetsStore {
  selectedAssetId: string | null
  selectedAssetType: 'cluster' | 'namespace' | 'deployment' | 'pod' | 'container' | null
  expandedNodes: Set<string>
  searchQuery: string

  selectAsset: (id: string, type: AssetsStore['selectedAssetType']) => void
  toggleNode: (id: string) => void
  setSearchQuery: (q: string) => void
}

export const useAssetsStore = create<AssetsStore>((set, get) => ({
  selectedAssetId: null,
  selectedAssetType: null,
  expandedNodes: new Set(['cluster-prod-us-east']),
  searchQuery: '',

  selectAsset: (id, type) => set({ selectedAssetId: id, selectedAssetType: type }),
  toggleNode: (id) => {
    const next = new Set(get().expandedNodes)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    set({ expandedNodes: next })
  },
  setSearchQuery: (q) => set({ searchQuery: q }),
}))
