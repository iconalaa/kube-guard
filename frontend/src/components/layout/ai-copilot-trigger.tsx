'use client'

import { Sparkles } from 'lucide-react'
import { useCopilotStore } from '@/store/copilot-store'
import { cn } from '@/lib/utils'

export function AiCopilotTrigger() {
  const { isOpen, toggleCopilot } = useCopilotStore()

  return (
    <button
      onClick={toggleCopilot}
      className={cn(
        'fixed bottom-6 right-6 z-50 w-12 h-12 rounded-full flex items-center justify-center shadow-lg transition-all duration-200',
        'bg-[#06b6d4] hover:bg-[#0891b2] text-black',
        isOpen && 'rotate-12 scale-95'
      )}
    >
      <Sparkles className="w-5 h-5" />
    </button>
  )
}
