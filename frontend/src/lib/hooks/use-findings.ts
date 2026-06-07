import { useQuery } from '@tanstack/react-query'
import { useFindingsStore } from '@/store/findings-store'
import { fetchFindings, fetchFindingById, mockFindings } from '@/lib/mock-data/findings'
import { Finding } from '@/types'

export function useFindings() {
  const filters = useFindingsStore(s => s.filters)
  const sortColumn = useFindingsStore(s => s.sortColumn)
  const sortDirection = useFindingsStore(s => s.sortDirection)

  return useQuery({
    queryKey: ['findings', filters, sortColumn, sortDirection],
    queryFn: async (): Promise<Finding[]> => {
      const all = await fetchFindings()
      let filtered = all

      if (filters.severity.length > 0) filtered = filtered.filter(f => filters.severity.includes(f.severity))
      if (filters.status.length > 0) filtered = filtered.filter(f => filters.status.includes(f.status))
      if (filters.environment.length > 0) filtered = filtered.filter(f => filters.environment.includes(f.environment))
      if (filters.namespace.length > 0) filtered = filtered.filter(f => filters.namespace.includes(f.namespace))
      if (filters.assetType.length > 0) filtered = filtered.filter(f => filters.assetType.includes(f.assetType))
      if (filters.category.length > 0) filtered = filtered.filter(f => filters.category.includes(f.category))
      if (filters.search) {
        const q = filters.search.toLowerCase()
        filtered = filtered.filter(f =>
          f.title.toLowerCase().includes(q) ||
          f.assetName.toLowerCase().includes(q) ||
          f.clusterName.toLowerCase().includes(q)
        )
      }

      filtered.sort((a, b) => {
        const mult = sortDirection === 'asc' ? 1 : -1
        const av = a[sortColumn as keyof Finding]
        const bv = b[sortColumn as keyof Finding]
        if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * mult
        return String(av).localeCompare(String(bv)) * mult
      })

      return filtered
    },
  })
}

export function useFinding(id: string | null) {
  return useQuery({
    queryKey: ['finding', id],
    queryFn: () => fetchFindingById(id!),
    enabled: !!id,
  })
}

export function useFindingsStats() {
  return useQuery({
    queryKey: ['findings-stats'],
    queryFn: async () => {
      await new Promise(r => setTimeout(r, 200))
      return {
        total: mockFindings.length,
        critical: mockFindings.filter(f => f.severity === 'critical').length,
        high: mockFindings.filter(f => f.severity === 'high').length,
        medium: mockFindings.filter(f => f.severity === 'medium').length,
        low: mockFindings.filter(f => f.severity === 'low').length,
        open: mockFindings.filter(f => f.status === 'open').length,
      }
    },
  })
}
