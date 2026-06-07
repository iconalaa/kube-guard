import { useQuery } from '@tanstack/react-query'
import { fetchAttackPaths } from '@/lib/mock-data/attack-paths'

export function useAttackPaths() {
  return useQuery({ queryKey: ['attack-paths'], queryFn: fetchAttackPaths, staleTime: 60_000 })
}
