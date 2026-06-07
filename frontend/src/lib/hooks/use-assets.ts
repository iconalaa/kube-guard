import { useQuery } from '@tanstack/react-query'
import { fetchClusters } from '@/lib/mock-data/clusters'

export function useClusters() {
  return useQuery({ queryKey: ['clusters'], queryFn: fetchClusters, staleTime: 60_000 })
}
