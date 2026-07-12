import { StateCreator } from 'zustand'
import { ContextSnapshot } from '@/types'

export interface ContextSlice {
  contextSnapshots: Record<string, ContextSnapshot[]>
  addContextSnapshot: (contextId: string, snapshot: ContextSnapshot) => void
}

export const createContextSlice: StateCreator<ContextSlice, [], [], ContextSlice> = (set) => ({
  contextSnapshots: {},
  addContextSnapshot: (contextId, snapshot) => {
    set((state) => {
      const existing = state.contextSnapshots[contextId] || []
      return {
        contextSnapshots: {
          ...state.contextSnapshots,
          [contextId]: [...existing, snapshot],
        },
      }
    })
  },
})