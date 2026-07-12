import { StateCreator } from 'zustand'
import { ToolCall } from '@/types'

export interface ToolCallsSlice {
  toolCalls: Record<string, ToolCall>
  addToolCall: (toolCall: ToolCall) => void
  resolveToolCall: (callId: string, result: any) => void
}

export const createToolCallsSlice: StateCreator<ToolCallsSlice, [], [], ToolCallsSlice> = (set, _get, _api) => ({
  toolCalls: {},
  addToolCall: (toolCall) => {
    set((state) => ({
      toolCalls: { ...state.toolCalls, [toolCall.callId]: toolCall },
    }))
  },
  resolveToolCall: (callId, result) => {
    set((state) => {
      const existing = state.toolCalls[callId]
      if (!existing) return state
      return {
        toolCalls: {
          ...state.toolCalls,
          [callId]: { ...existing, result, status: 'resolved' },
        },
      }
    })
  },
})