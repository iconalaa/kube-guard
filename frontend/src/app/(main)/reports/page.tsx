'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { fetchReports } from '@/lib/mock-data/reports'
import { Report } from '@/types'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Shield, BarChart2, CheckSquare, AlertTriangle, Server, Download, RefreshCw, Calendar } from 'lucide-react'
import { timeAgo, formatDate } from '@/lib/utils'

const iconMap: Record<string, React.ElementType> = {
  shield: Shield, 'bar-chart-2': BarChart2, 'check-square': CheckSquare,
  'alert-triangle': AlertTriangle, server: Server,
}

const typeColors: Record<string, string> = {
  'security-summary': '#ef4444', executive: '#8b5cf6', compliance: '#10b981',
  vulnerability: '#f97316', infrastructure: '#06b6d4',
}

export default function ReportsPage() {
  const { data: reports, isLoading } = useQuery({ queryKey: ['reports'], queryFn: fetchReports })
  const [scheduleReport, setScheduleReport] = useState<Report | null>(null)
  const [generating, setGenerating] = useState<string | null>(null)

  const handleGenerate = async (id: string) => {
    setGenerating(id)
    await new Promise(r => setTimeout(r, 1500))
    setGenerating(null)
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-foreground">Reports</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Generate and schedule security reports</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {isLoading
          ? Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-[200px] rounded-xl" />)
          : reports?.map(report => {
            const Icon = iconMap[report.icon] ?? Shield
            const color = typeColors[report.type] ?? '#06b6d4'
            return (
              <div key={report.id} className="bg-card border border-border rounded-xl p-5 hover:border-[#1e2330] transition-colors">
                <div className="flex items-start gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: `${color}20` }}>
                    <Icon className="w-5 h-5" style={{ color }} />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-foreground">{report.title}</h3>
                    <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{report.description}</p>
                  </div>
                </div>

                <div className="space-y-1.5 mb-4 text-xs text-muted-foreground">
                  {report.lastGenerated && (
                    <p>Last generated: <span className="text-foreground">{timeAgo(report.lastGenerated)}</span>
                      {report.size && <span className="ml-2 text-muted-foreground/60">{report.size}</span>}
                    </p>
                  )}
                  {report.nextScheduled && (
                    <p>Next scheduled: <span className="text-foreground">{formatDate(report.nextScheduled)}</span></p>
                  )}
                  {report.frequency && (
                    <p>Frequency: <span className="text-foreground capitalize">{report.frequency}</span></p>
                  )}
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => handleGenerate(report.id)}
                    disabled={generating === report.id}
                    className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-[#06b6d4] text-black font-medium hover:bg-[#0891b2] disabled:opacity-60 transition-colors"
                  >
                    <RefreshCw className={`w-3 h-3 ${generating === report.id ? 'animate-spin' : ''}`} />
                    {generating === report.id ? 'Generating...' : 'Generate'}
                  </button>
                  <button
                    onClick={() => setScheduleReport(report)}
                    className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border border-border text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                  >
                    <Calendar className="w-3 h-3" /> Schedule
                  </button>
                  {report.lastGenerated && (
                    <button className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border border-border text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
                      <Download className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>
            )
          })
        }
      </div>

      <Dialog open={!!scheduleReport} onOpenChange={() => setScheduleReport(null)}>
        <DialogContent className="bg-card border-border w-[360px]">
          <DialogHeader>
            <DialogTitle className="text-sm">Schedule Report</DialogTitle>
          </DialogHeader>
          {scheduleReport && (
            <div className="space-y-4 pt-2">
              <p className="text-xs text-muted-foreground">{scheduleReport.title}</p>
              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-1.5">Frequency</label>
                <Select defaultValue={scheduleReport.frequency ?? 'weekly'}>
                  <SelectTrigger className="h-8 text-xs bg-muted border-border">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-card border-border">
                    {['daily', 'weekly', 'monthly'].map(f => (
                      <SelectItem key={f} value={f} className="text-xs capitalize">{f}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-1.5">Format</label>
                <Select defaultValue={scheduleReport.format}>
                  <SelectTrigger className="h-8 text-xs bg-muted border-border">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-card border-border">
                    {['pdf', 'csv', 'json'].map(f => (
                      <SelectItem key={f} value={f} className="text-xs uppercase">{f}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <button
                onClick={() => setScheduleReport(null)}
                className="w-full py-2 text-xs rounded-lg bg-[#06b6d4] text-black font-medium hover:bg-[#0891b2] transition-colors"
              >
                Save Schedule
              </button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
