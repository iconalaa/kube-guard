import { useQuery } from '@tanstack/react-query'
import { fetchComplianceFrameworks } from '@/lib/mock-data/compliance'

export function useComplianceFrameworks() {
  return useQuery({ queryKey: ['compliance'], queryFn: fetchComplianceFrameworks, staleTime: 60_000 })
}
