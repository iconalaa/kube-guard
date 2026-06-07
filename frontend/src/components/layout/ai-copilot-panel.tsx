'use client'

import { useState } from 'react'
import { usePathname } from 'next/navigation'
import { X, Send, Sparkles, Bot, User } from 'lucide-react'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { useCopilotStore } from '@/store/copilot-store'
import { cn, timeAgo } from '@/lib/utils'

const MOCK_RESPONSES: Record<string, string> = {
  default: "I can help you analyze your Kubernetes security posture. Try asking me to explain a specific finding, show your highest-risk assets, or summarize your compliance failures.",
  finding: "Based on the current findings, your most critical issue is **CVE-2024-21626 (runc container escape)** with a risk score of 98. This vulnerability allows attackers to escape the container and access the host node. Immediate remediation: upgrade runc to 1.1.12+ on all cluster nodes.",
  risk: "Your **3 highest-risk assets** are:\n1. `coredns pod` in kube-system (risk score: 95) — running privileged with critical CVEs\n2. `aws-credentials-secret` in default (risk score: 97) — exposed AWS keys\n3. `api-service-account` in default (risk score: 92) — cluster-admin binding\n\nStart with rotating the AWS credentials immediately.",
  compliance: "Your compliance failures summary:\n- **CIS Kubernetes**: 16 controls failing — mostly around Pod Security Admission and etcd encryption\n- **Internal Policies**: Worst score at 69% — 15 controls failing, primarily around resource limits and network policies\n\nTop priority: Enable PodSecurityAdmission at `restricted` level to fix 8 CIS controls at once.",
  remediation: "For the privileged container finding, here's the remediation:\n```yaml\nsecurityContext:\n  privileged: false\n  runAsNonRoot: true\n  readOnlyRootFilesystem: true\n  seccompProfile:\n    type: RuntimeDefault\n```\nApply this to your pod spec and verify with `kubectl describe pod <name>`.",
}

function getResponse(message: string): string {
  const lower = message.toLowerCase()
  if (lower.includes('finding') || lower.includes('cve') || lower.includes('explain')) return MOCK_RESPONSES.finding
  if (lower.includes('risk') || lower.includes('asset') || lower.includes('highest')) return MOCK_RESPONSES.risk
  if (lower.includes('compliance') || lower.includes('cis') || lower.includes('fail')) return MOCK_RESPONSES.compliance
  if (lower.includes('remedia') || lower.includes('fix') || lower.includes('how')) return MOCK_RESPONSES.remediation
  return MOCK_RESPONSES.default
}

function getPageContext(pathname: string): string {
  const map: Record<string, string> = {
    '/dashboard': 'Dashboard',
    '/findings': 'Findings',
    '/attack-paths': 'Attack Paths',
    '/assets': 'Assets',
    '/compliance': 'Compliance',
    '/incidents': 'Incidents',
    '/reports': 'Reports',
    '/integrations': 'Integrations',
    '/settings': 'Settings',
  }
  const key = Object.keys(map).find(k => pathname.startsWith(k)) || '/dashboard'
  return map[key]
}

export function AiCopilotPanel() {
  const { isOpen, setOpen, messages, addMessage, isLoading, setLoading } = useCopilotStore()
  const [input, setInput] = useState('')
  const pathname = usePathname()
  const pageContext = getPageContext(pathname)

  const handleSend = async () => {
    if (!input.trim() || isLoading) return
    const userMsg = input.trim()
    setInput('')
    addMessage({ role: 'user', content: userMsg })
    setLoading(true)
    await new Promise(r => setTimeout(r, 800 + Math.random() * 600))
    addMessage({ role: 'assistant', content: getResponse(userMsg) })
    setLoading(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <Sheet open={isOpen} onOpenChange={setOpen}>
      <SheetContent side="right" className="w-[420px] sm:w-[420px] p-0 bg-card border-l border-border flex flex-col">
        <SheetHeader className="px-4 py-3 border-b border-border shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-[#06b6d4]/20 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-[#06b6d4]" />
              </div>
              <SheetTitle className="text-sm font-semibold">AI Security Copilot</SheetTitle>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-[10px] text-[#06b6d4] border-[#06b6d4]/30">
                {pageContext}
              </Badge>
              <button onClick={() => setOpen(false)} className="text-muted-foreground hover:text-foreground transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </SheetHeader>

        <ScrollArea className="flex-1 px-4 py-3">
          <div className="space-y-4">
            {messages.map(msg => (
              <div key={msg.id} className={cn('flex gap-2.5', msg.role === 'user' ? 'flex-row-reverse' : 'flex-row')}>
                <div className={cn(
                  'w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5',
                  msg.role === 'user' ? 'bg-[#06b6d4]/20' : 'bg-muted'
                )}>
                  {msg.role === 'user' ? <User className="w-3.5 h-3.5 text-[#06b6d4]" /> : <Bot className="w-3.5 h-3.5 text-muted-foreground" />}
                </div>
                <div className={cn(
                  'max-w-[280px] rounded-xl px-3 py-2.5 text-xs leading-relaxed',
                  msg.role === 'user' ? 'bg-[#06b6d4] text-black rounded-tr-none' : 'bg-muted text-foreground rounded-tl-none'
                )}>
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                  <p className={cn('text-[10px] mt-1', msg.role === 'user' ? 'text-black/60' : 'text-muted-foreground')}>
                    {timeAgo(msg.timestamp)}
                  </p>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex gap-2.5">
                <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center shrink-0">
                  <Bot className="w-3.5 h-3.5 text-muted-foreground" />
                </div>
                <div className="bg-muted rounded-xl rounded-tl-none px-3 py-2.5">
                  <div className="flex gap-1 items-center h-4">
                    <span className="w-1.5 h-1.5 bg-muted-foreground/50 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-1.5 h-1.5 bg-muted-foreground/50 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-1.5 h-1.5 bg-muted-foreground/50 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </div>
            )}
          </div>
        </ScrollArea>

        <div className="px-4 py-3 border-t border-border shrink-0">
          <div className="flex gap-2 text-[10px] text-muted-foreground mb-2 flex-wrap">
            {['Explain top finding', 'Highest risk assets', 'Compliance summary'].map(s => (
              <button
                key={s}
                onClick={() => setInput(s)}
                className="px-2 py-1 rounded border border-border hover:border-[#06b6d4]/50 hover:text-[#06b6d4] transition-colors"
              >
                {s}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <Textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about findings, compliance, attack paths..."
              className="min-h-[60px] max-h-[120px] resize-none bg-muted border-border text-xs"
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || isLoading}
              className="self-end w-8 h-8 rounded-lg bg-[#06b6d4] text-black flex items-center justify-center hover:bg-[#0891b2] disabled:opacity-40 disabled:cursor-not-allowed transition-colors shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
