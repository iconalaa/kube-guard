'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard, Server, AlertTriangle, GitBranch, ShieldCheck,
  Siren, FileText, Plug, Settings, Shield, ChevronLeft, ChevronRight,
  Building2, Sun, Moon, LogOut
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useUiStore } from '@/store/ui-store'
import { useTheme } from 'next-themes'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'

const navItems = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/assets', icon: Server, label: 'Assets' },
  { href: '/findings', icon: AlertTriangle, label: 'Findings' },
  { href: '/attack-paths', icon: GitBranch, label: 'Attack Paths' },
  { href: '/compliance', icon: ShieldCheck, label: 'Compliance' },
  { href: '/incidents', icon: Siren, label: 'Incidents' },
  { href: '/reports', icon: FileText, label: 'Reports' },
  { href: '/integrations', icon: Plug, label: 'Integrations' },
  { href: '/settings', icon: Settings, label: 'Settings' },
]

export function Sidebar() {
  const pathname = usePathname()
  const { sidebarCollapsed, toggleSidebar } = useUiStore()
  const { theme, setTheme } = useTheme()

  return (
    <aside
      className={cn(
        'flex flex-col h-full border-r border-border bg-sidebar transition-all duration-300 shrink-0',
        sidebarCollapsed ? 'w-16' : 'w-64'
      )}
    >
      {/* Logo */}
      <div className={cn('flex items-center h-14 px-4 border-b border-border shrink-0', sidebarCollapsed ? 'justify-center' : 'justify-between')}>
        {!sidebarCollapsed && (
          <Link href="/dashboard" className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-[#06b6d4] flex items-center justify-center">
              <Shield className="w-4 h-4 text-black" />
            </div>
            <span className="font-semibold text-sm text-foreground tracking-wide">KubeGuard</span>
          </Link>
        )}
        {sidebarCollapsed && (
          <div className="w-7 h-7 rounded-lg bg-[#06b6d4] flex items-center justify-center">
            <Shield className="w-4 h-4 text-black" />
          </div>
        )}
        <button
          onClick={toggleSidebar}
          className={cn(
            'w-6 h-6 rounded flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-accent transition-colors',
            sidebarCollapsed && 'hidden'
          )}
        >
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Nav items */}
      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5">
        {navItems.map(item => {
          const active = pathname === item.href || pathname.startsWith(item.href + '/')
          return (
            <Link
              key={item.href}
              href={item.href}
              title={sidebarCollapsed ? item.label : undefined}
              className={cn(
                'flex items-center gap-3 rounded-md px-2.5 py-2 text-sm transition-colors group',
                active
                  ? 'bg-[#06b6d4]/10 text-[#06b6d4] border-l-2 border-[#06b6d4] ml-0 rounded-l-none'
                  : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                sidebarCollapsed && 'justify-center px-0 border-l-0 rounded-md ml-0'
              )}
            >
              <item.icon className={cn('shrink-0', sidebarCollapsed ? 'w-5 h-5' : 'w-4 h-4')} />
              {!sidebarCollapsed && <span>{item.label}</span>}
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="border-t border-border p-2 space-y-1 shrink-0">
        {/* Expand button when collapsed */}
        {sidebarCollapsed && (
          <button
            onClick={toggleSidebar}
            className="w-full flex items-center justify-center p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        )}

        {/* Org switcher */}
        {!sidebarCollapsed && (
          <button className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md hover:bg-sidebar-accent transition-colors text-sm text-sidebar-foreground">
            <div className="w-5 h-5 rounded bg-[#06b6d4]/20 flex items-center justify-center shrink-0">
              <Building2 className="w-3 h-3 text-[#06b6d4]" />
            </div>
            <span className="flex-1 text-left truncate font-medium">Acme Corp</span>
          </button>
        )}

        {/* Theme toggle */}
        <button
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className={cn(
            'w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md hover:bg-sidebar-accent transition-colors text-sm text-sidebar-foreground',
            sidebarCollapsed && 'justify-center'
          )}
        >
          {theme === 'dark' ? <Sun className="w-4 h-4 shrink-0" /> : <Moon className="w-4 h-4 shrink-0" />}
          {!sidebarCollapsed && <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>}
        </button>

        {/* User profile */}
        <div className={cn(
          'flex items-center gap-2.5 px-2.5 py-2 rounded-md hover:bg-sidebar-accent transition-colors cursor-pointer',
          sidebarCollapsed && 'justify-center'
        )}>
          <Avatar className="w-6 h-6 shrink-0">
            <AvatarFallback className="text-[10px] bg-[#06b6d4]/20 text-[#06b6d4]">JD</AvatarFallback>
          </Avatar>
          {!sidebarCollapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-foreground truncate">Jane Doe</p>
              <p className="text-[10px] text-muted-foreground truncate">jane.doe@company.com</p>
            </div>
          )}
          {!sidebarCollapsed && <LogOut className="w-3.5 h-3.5 text-muted-foreground shrink-0" />}
        </div>
      </div>
    </aside>
  )
}
