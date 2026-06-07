'use client'

import { useState } from 'react'
import { useFindings } from '@/lib/hooks/use-findings'
import { useFindingsStore } from '@/store/findings-store'
import { FindingDrawer } from '@/components/findings/finding-drawer'
import { SeverityBadge } from '@/components/shared/severity-badge'
import { RiskScorePill } from '@/components/shared/risk-score-pill'
import { StatusDot } from '@/components/shared/status-dot'
import { Skeleton } from '@/components/ui/skeleton'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { timeAgo, truncate } from '@/lib/utils'
import { Search, X, Filter, ChevronUp, ChevronDown } from 'lucide-react'
import { Severity, FindingStatus } from '@/types'

const PAGE_SIZE = 20

export default function FindingsPage() {
  const { data: findings, isLoading } = useFindings()
  const { filters, setFilter, resetFilters, openFinding, currentPage, setPage, sortColumn, sortDirection, setSorting } = useFindingsStore()
  const hasFilters = filters.severity.length > 0 || filters.status.length > 0 || filters.environment.length > 0 || filters.search

  const totalPages = Math.ceil((findings?.length ?? 0) / PAGE_SIZE)
  const paginated = findings?.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE) ?? []

  const toggleSeverity = (s: Severity) => {
    const next = filters.severity.includes(s) ? filters.severity.filter(x => x !== s) : [...filters.severity, s]
    setFilter('severity', next)
  }

  const toggleStatus = (s: FindingStatus) => {
    const next = filters.status.includes(s) ? filters.status.filter(x => x !== s) : [...filters.status, s]
    setFilter('status', next)
  }

  const handleSort = (col: string) => {
    if (sortColumn === col) setSorting(col, sortDirection === 'asc' ? 'desc' : 'asc')
    else setSorting(col, 'desc')
  }

  const SortIcon = ({ col }: { col: string }) => {
    if (sortColumn !== col) return null
    return sortDirection === 'asc' ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />
  }

  return (
    <div className="p-6 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-foreground">Findings</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {findings?.length ?? 0} findings across all clusters
          </p>
        </div>
        {hasFilters && (
          <button onClick={resetFilters} className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors">
            <X className="w-3.5 h-3.5" /> Clear filters
          </button>
        )}
      </div>

      {/* Filter Bar */}
      <div className="bg-card border border-border rounded-xl p-3 space-y-3">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
          <Input
            value={filters.search}
            onChange={e => setFilter('search', e.target.value)}
            placeholder="Search findings, assets, clusters..."
            className="pl-8 h-8 text-xs bg-muted border-border"
          />
        </div>

        {/* Quick filters */}
        <div className="flex flex-wrap gap-2 items-center">
          <Filter className="w-3.5 h-3.5 text-muted-foreground shrink-0" />

          {/* Severity chips */}
          <div className="flex gap-1.5 flex-wrap">
            {(['critical', 'high', 'medium', 'low', 'info'] as Severity[]).map(s => (
              <button
                key={s}
                onClick={() => toggleSeverity(s)}
                className={`text-[10px] px-2 py-0.5 rounded border transition-colors capitalize ${
                  filters.severity.includes(s)
                    ? 'bg-foreground/10 border-foreground/30 text-foreground'
                    : 'border-border text-muted-foreground hover:border-muted-foreground'
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          <div className="w-px h-4 bg-border" />

          {/* Status filter */}
          <Select
            value={filters.status[0] ?? ''}
            onValueChange={v => v ? setFilter('status', [v as FindingStatus]) : setFilter('status', [])}
          >
            <SelectTrigger className="h-7 text-[11px] w-[130px] bg-muted border-border">
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent className="bg-card border-border">
              <SelectItem value="" className="text-xs">All Statuses</SelectItem>
              {(['open', 'in_progress', 'resolved', 'accepted_risk', 'false_positive'] as FindingStatus[]).map(s => (
                <SelectItem key={s} value={s} className="text-xs capitalize">{s.replace('_', ' ')}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Environment filter */}
          <Select
            value={filters.environment[0] ?? ''}
            onValueChange={v => v ? setFilter('environment', [v as 'production' | 'staging' | 'development']) : setFilter('environment', [])}
          >
            <SelectTrigger className="h-7 text-[11px] w-[130px] bg-muted border-border">
              <SelectValue placeholder="All Envs" />
            </SelectTrigger>
            <SelectContent className="bg-card border-border">
              <SelectItem value="" className="text-xs">All Environments</SelectItem>
              {['production', 'staging', 'development'].map(e => (
                <SelectItem key={e} value={e} className="text-xs capitalize">{e}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="text-left px-4 py-2.5 text-muted-foreground font-medium">Severity</th>
                <th className="text-left px-4 py-2.5 text-muted-foreground font-medium">Finding</th>
                <th className="text-left px-4 py-2.5 text-muted-foreground font-medium hidden md:table-cell">Asset</th>
                <th className="text-left px-4 py-2.5 text-muted-foreground font-medium hidden lg:table-cell">Category</th>
                <th
                  className="text-left px-4 py-2.5 text-muted-foreground font-medium cursor-pointer hover:text-foreground select-none"
                  onClick={() => handleSort('riskScore')}
                >
                  <span className="flex items-center gap-1">Risk <SortIcon col="riskScore" /></span>
                </th>
                <th className="text-left px-4 py-2.5 text-muted-foreground font-medium">Status</th>
                <th className="text-left px-4 py-2.5 text-muted-foreground font-medium hidden xl:table-cell">Last Seen</th>
              </tr>
            </thead>
            <tbody>
              {isLoading
                ? Array.from({ length: 12 }).map((_, i) => (
                  <tr key={i} className="border-b border-border/50">
                    <td className="px-4 py-2.5"><Skeleton className="h-5 w-14" /></td>
                    <td className="px-4 py-2.5"><Skeleton className="h-4 w-48" /></td>
                    <td className="px-4 py-2.5 hidden md:table-cell"><Skeleton className="h-4 w-24" /></td>
                    <td className="px-4 py-2.5 hidden lg:table-cell"><Skeleton className="h-4 w-20" /></td>
                    <td className="px-4 py-2.5"><Skeleton className="h-5 w-10" /></td>
                    <td className="px-4 py-2.5"><Skeleton className="h-4 w-16" /></td>
                    <td className="px-4 py-2.5 hidden xl:table-cell"><Skeleton className="h-4 w-14" /></td>
                  </tr>
                ))
                : paginated.map(f => (
                  <tr
                    key={f.id}
                    className="border-b border-border/50 hover:bg-muted/30 cursor-pointer transition-colors"
                    onClick={() => openFinding(f.id)}
                  >
                    <td className="px-4 py-2.5"><SeverityBadge severity={f.severity} /></td>
                    <td className="px-4 py-2.5">
                      <p className="text-foreground font-medium">{truncate(f.title, 60)}</p>
                    </td>
                    <td className="px-4 py-2.5 hidden md:table-cell">
                      <span className="text-muted-foreground font-mono">{truncate(f.assetName, 22)}</span>
                    </td>
                    <td className="px-4 py-2.5 hidden lg:table-cell">
                      <Badge variant="outline" className="text-[10px] capitalize border-border text-muted-foreground">
                        {f.category.replace('_', ' ')}
                      </Badge>
                    </td>
                    <td className="px-4 py-2.5"><RiskScorePill score={f.riskScore} /></td>
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-1.5">
                        <StatusDot status={f.status} />
                        <span className="capitalize text-muted-foreground">{f.status.replace('_', ' ')}</span>
                      </div>
                    </td>
                    <td className="px-4 py-2.5 hidden xl:table-cell text-muted-foreground">{timeAgo(f.lastSeen)}</td>
                  </tr>
                ))
              }
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {!isLoading && totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-border">
            <span className="text-xs text-muted-foreground">
              Showing {currentPage * PAGE_SIZE + 1}–{Math.min((currentPage + 1) * PAGE_SIZE, findings?.length ?? 0)} of {findings?.length ?? 0}
            </span>
            <div className="flex gap-1.5">
              <button
                onClick={() => setPage(currentPage - 1)}
                disabled={currentPage === 0}
                className="text-xs px-2.5 py-1 rounded border border-border text-muted-foreground hover:text-foreground hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                Previous
              </button>
              <button
                onClick={() => setPage(currentPage + 1)}
                disabled={currentPage >= totalPages - 1}
                className="text-xs px-2.5 py-1 rounded border border-border text-muted-foreground hover:text-foreground hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      <FindingDrawer />
    </div>
  )
}
