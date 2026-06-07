'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { fetchIntegrations } from '@/lib/mock-data/integrations'
import { Integration, IntegrationCategory } from '@/types'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { StatusDot } from '@/components/shared/status-dot'
import { Skeleton } from '@/components/ui/skeleton'
import { Settings, Search } from 'lucide-react'
import { cn, timeAgo } from '@/lib/utils'

const categories: { value: string; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'kubernetes', label: 'Kubernetes' },
  { value: 'cicd', label: 'CI/CD' },
  { value: 'monitoring', label: 'Monitoring' },
  { value: 'notifications', label: 'Notifications' },
  { value: 'scm', label: 'SCM' },
]

const IntegrationIcon = ({ name, color }: { name: string; color: string }) => (
  <div
    className="w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold text-white shrink-0"
    style={{ backgroundColor: color }}
  >
    {name.slice(0, 2).toUpperCase()}
  </div>
)

export default function IntegrationsPage() {
  const { data: integrations, isLoading } = useQuery({ queryKey: ['integrations'], queryFn: fetchIntegrations })
  const [category, setCategory] = useState('all')
  const [search, setSearch] = useState('')
  const [configuring, setConfiguring] = useState<Integration | null>(null)

  const filtered = integrations?.filter(i =>
    (category === 'all' || i.category === category) &&
    i.name.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-foreground">Integrations</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Connect KubeGuard to your infrastructure tools</p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
          <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search integrations..." className="pl-8 h-8 text-xs bg-muted border-border" />
        </div>
        <div className="flex gap-1.5 flex-wrap">
          {categories.map(c => (
            <button
              key={c.value}
              onClick={() => setCategory(c.value)}
              className={cn(
                'text-xs px-3 py-1.5 rounded-lg border transition-colors',
                category === c.value ? 'bg-[#06b6d4] border-[#06b6d4] text-black' : 'border-border text-muted-foreground hover:text-foreground hover:bg-muted'
              )}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {isLoading
          ? Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-[160px] rounded-xl" />)
          : filtered?.map(integration => (
            <div key={integration.id} className="bg-card border border-border rounded-xl p-4 hover:border-[#1e2330] transition-colors">
              <div className="flex items-start gap-3 mb-3">
                <IntegrationIcon name={integration.name} color={integration.logoColor} />
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-semibold text-foreground truncate">{integration.name}</h3>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <StatusDot status={integration.status} pulse={integration.status === 'error'} />
                    <span className={cn(
                      'text-[10px] capitalize',
                      integration.status === 'connected' ? 'text-[#10b981]' : integration.status === 'error' ? 'text-[#ef4444]' : 'text-muted-foreground'
                    )}>
                      {integration.status}
                    </span>
                    {integration.version && <span className="text-[10px] text-muted-foreground/60">{integration.version}</span>}
                  </div>
                </div>
              </div>

              <p className="text-[11px] text-muted-foreground leading-relaxed mb-3 line-clamp-2">{integration.description}</p>

              {integration.lastSync && (
                <p className="text-[10px] text-muted-foreground mb-3">Last sync: <span className="text-foreground">{timeAgo(integration.lastSync)}</span></p>
              )}

              <button
                onClick={() => setConfiguring(integration)}
                className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border border-border text-muted-foreground hover:text-foreground hover:bg-muted transition-colors w-full justify-center"
              >
                <Settings className="w-3.5 h-3.5" /> Configure
              </button>
            </div>
          ))
        }
      </div>

      <Dialog open={!!configuring} onOpenChange={() => setConfiguring(null)}>
        <DialogContent className="bg-card border-border w-[420px]">
          <DialogHeader>
            <DialogTitle className="text-sm flex items-center gap-2">
              {configuring && <IntegrationIcon name={configuring.name} color={configuring.logoColor} />}
              Configure {configuring?.name}
            </DialogTitle>
          </DialogHeader>
          {configuring && (
            <div className="space-y-3 pt-2">
              {configuring.configFields.map(field => (
                <div key={field.key}>
                  <Label className="text-xs text-muted-foreground">{field.label}</Label>
                  <Input
                    type={field.type === 'password' ? 'password' : 'text'}
                    placeholder={field.placeholder}
                    defaultValue={field.value}
                    className="mt-1 h-8 text-xs bg-muted border-border"
                  />
                </div>
              ))}
              <button
                onClick={() => setConfiguring(null)}
                className="w-full py-2 text-xs rounded-lg bg-[#06b6d4] text-black font-medium hover:bg-[#0891b2] transition-colors mt-2"
              >
                Save Configuration
              </button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
