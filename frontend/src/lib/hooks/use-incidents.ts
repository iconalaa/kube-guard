import { useQuery } from '@tanstack/react-query'
import { fetchIncidents } from '@/lib/mock-data/incidents'

export function useIncidents() {
  return useQuery({ queryKey: ['incidents'], queryFn: fetchIncidents })
}
