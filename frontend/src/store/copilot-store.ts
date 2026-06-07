'use client'
import { create } from 'zustand'

export interface CopilotMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: string
}

interface CopilotStore {
  isOpen: boolean
  toggleCopilot: () => void
  setOpen: (v: boolean) => void
  messages: CopilotMessage[]
  addMessage: (msg: Omit<CopilotMessage, 'id' | 'timestamp'>) => void
  clearMessages: () => void
  isLoading: boolean
  setLoading: (v: boolean) => void
}

export const useCopilotStore = create<CopilotStore>((set, get) => ({
  isOpen: false,
  toggleCopilot: () => set(s => ({ isOpen: !s.isOpen })),
  setOpen: (v) => set({ isOpen: v }),
  messages: [
    {
      id: 'welcome',
      role: 'assistant',
      content: 'Hello! I\'m your KubeGuard AI Security Copilot. I can help you understand findings, analyze attack paths, and recommend remediation steps. What would you like to know?',
      timestamp: new Date().toISOString(),
    },
  ],
  addMessage: (msg) => {
    const id = `msg-${get().messages.length + 1}`
    set(s => ({ messages: [...s.messages, { ...msg, id, timestamp: new Date().toISOString() }] }))
  },
  clearMessages: () => set({ messages: [] }),
  isLoading: false,
  setLoading: (v) => set({ isLoading: v }),
}))
