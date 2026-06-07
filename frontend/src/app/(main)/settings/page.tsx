'use client'

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Copy, Trash2, Plus, Key } from 'lucide-react'

const members = [
  { name: 'Jane Doe', email: 'jane.doe@company.com', role: 'Admin', initials: 'JD' },
  { name: 'John Doe', email: 'john.doe@company.com', role: 'Engineer', initials: 'JO' },
  { name: 'Alex Smith', email: 'alex.smith@company.com', role: 'Viewer', initials: 'AS' },
  { name: 'Sam Taylor', email: 'sam.taylor@company.com', role: 'Engineer', initials: 'ST' },
]

const apiKeys = [
  { name: 'CI/CD Integration', key: 'kg_live_***********************abc1', created: '2026-05-01', lastUsed: '2 hours ago' },
  { name: 'Monitoring Webhook', key: 'kg_live_***********************def2', created: '2026-04-15', lastUsed: '1 day ago' },
]

const roleColors: Record<string, string> = { Admin: 'text-[#06b6d4] border-[#06b6d4]/30 bg-[#06b6d4]/10', Engineer: 'text-[#10b981] border-[#10b981]/30 bg-[#10b981]/10', Viewer: 'border-border text-muted-foreground' }

export default function SettingsPage() {
  return (
    <div className="p-6 max-w-4xl">
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-foreground">Settings</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Manage your organization, security, and preferences</p>
      </div>

      <Tabs defaultValue="organization">
        <TabsList className="bg-muted border border-border mb-6 h-9">
          {['organization', 'security', 'notifications', 'appearance'].map(tab => (
            <TabsTrigger key={tab} value={tab} className="capitalize text-xs data-[state=active]:bg-card">{tab}</TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="organization" className="space-y-6 mt-0">
          <div className="bg-card border border-border rounded-xl p-5">
            <h3 className="text-sm font-semibold text-foreground mb-4">Organization</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-xs text-muted-foreground">Company Name</Label>
                <Input defaultValue="Acme Corp" className="mt-1 h-8 text-xs bg-muted border-border" />
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">Domain</Label>
                <Input defaultValue="acme.com" className="mt-1 h-8 text-xs bg-muted border-border" />
              </div>
            </div>
          </div>

          <div className="bg-card border border-border rounded-xl overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-border">
              <h3 className="text-sm font-semibold text-foreground">Team Members</h3>
              <button className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-[#06b6d4] text-black font-medium hover:bg-[#0891b2] transition-colors">
                <Plus className="w-3 h-3" /> Invite Member
              </button>
            </div>
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <th className="text-left px-4 py-2.5 text-muted-foreground font-medium">Member</th>
                  <th className="text-left px-4 py-2.5 text-muted-foreground font-medium">Email</th>
                  <th className="text-left px-4 py-2.5 text-muted-foreground font-medium">Role</th>
                </tr>
              </thead>
              <tbody>
                {members.map(m => (
                  <tr key={m.email} className="border-b border-border/50">
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-2">
                        <Avatar className="w-6 h-6 shrink-0">
                          <AvatarFallback className="text-[10px] bg-[#06b6d4]/20 text-[#06b6d4]">{m.initials}</AvatarFallback>
                        </Avatar>
                        <span className="font-medium text-foreground">{m.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-2.5 text-muted-foreground">{m.email}</td>
                    <td className="px-4 py-2.5">
                      <Badge variant="outline" className={`text-[10px] ${roleColors[m.role]}`}>{m.role}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>

        <TabsContent value="security" className="space-y-6 mt-0">
          <div className="bg-card border border-border rounded-xl p-5 space-y-4">
            <h3 className="text-sm font-semibold text-foreground">Authentication</h3>
            {[
              { label: 'Single Sign-On (SSO)', desc: 'Enforce SAML 2.0 or OIDC authentication', enabled: false },
              { label: 'Multi-Factor Authentication (MFA)', desc: 'Require MFA for all team members', enabled: true },
              { label: 'Session Timeout', desc: 'Auto-logout after 8 hours of inactivity', enabled: true },
            ].map(({ label, desc, enabled }) => (
              <div key={label} className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-foreground">{label}</p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">{desc}</p>
                </div>
                <Switch defaultChecked={enabled} />
              </div>
            ))}
          </div>

          <div className="bg-card border border-border rounded-xl overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-border">
              <h3 className="text-sm font-semibold text-foreground">API Keys</h3>
              <button className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-[#06b6d4] text-black font-medium hover:bg-[#0891b2] transition-colors">
                <Key className="w-3 h-3" /> New Key
              </button>
            </div>
            <div className="divide-y divide-border">
              {apiKeys.map(k => (
                <div key={k.name} className="flex items-center gap-3 px-4 py-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-foreground">{k.name}</p>
                    <p className="text-[11px] font-mono text-muted-foreground mt-0.5">{k.key}</p>
                    <p className="text-[10px] text-muted-foreground/60 mt-0.5">Created {k.created} · Last used {k.lastUsed}</p>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button className="text-muted-foreground hover:text-foreground transition-colors"><Copy className="w-3.5 h-3.5" /></button>
                    <button className="text-muted-foreground hover:text-red-400 transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-6 mt-0">
          <div className="bg-card border border-border rounded-xl p-5 space-y-4">
            <h3 className="text-sm font-semibold text-foreground">Notification Channels</h3>
            {[
              { label: 'Email Alerts', desc: 'Send critical findings to team email list', enabled: true },
              { label: 'Slack', desc: 'Post alerts to #security-alerts channel', enabled: true },
              { label: 'Microsoft Teams', desc: 'Send notifications to Teams webhook', enabled: false },
              { label: 'PagerDuty', desc: 'Create incidents for critical findings', enabled: false },
            ].map(({ label, desc, enabled }) => (
              <div key={label} className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-foreground">{label}</p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">{desc}</p>
                </div>
                <Switch defaultChecked={enabled} />
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="appearance" className="space-y-6 mt-0">
          <div className="bg-card border border-border rounded-xl p-5 space-y-4">
            <h3 className="text-sm font-semibold text-foreground">Theme</h3>
            <div className="grid grid-cols-3 gap-3">
              {[
                { value: 'dark', label: 'Dark', desc: 'Dark background' },
                { value: 'light', label: 'Light', desc: 'Light background' },
                { value: 'system', label: 'System', desc: 'Follow OS preference' },
              ].map(t => (
                <button
                  key={t.value}
                  className={`p-3 rounded-xl border text-left transition-all ${t.value === 'dark' ? 'border-[#06b6d4] bg-[#06b6d4]/10' : 'border-border hover:border-muted-foreground'}`}
                >
                  <p className="text-xs font-medium text-foreground">{t.label}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">{t.desc}</p>
                </button>
              ))}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
