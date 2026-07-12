import { StateCreator } from 'zustand'
import { Message } from '@/types'

export interface MessagesSlice {
  messages: Message[]
  addMessage: (message: Omit<Message, 'id'> & { id?: string }) => void
  appendToken: (streamId: string, text: string) => void
  setMessageStatus: (streamId: string, status: 'streaming' | 'complete' | 'error') => void
  addToolCallToMessage: (streamId: string, toolCall: ToolCall) => void
  updateToolCallInMessage: (callId: string, result: any) => void
}

// ToolCall import from types
import { ToolCall } from '@/types'

export const createMessagesSlice: StateCreator<MessagesSlice, [], [], MessagesSlice> = (set, get, _api) => ({
  messages: [],
  addMessage: (message) => {
    const id = message.id || crypto.randomUUID()
    set((state) => ({
      messages: [...state.messages, { ...message, id }],
    }))
  },
  appendToken: (streamId, text) => {
    set((state) => {
      const messageIndex = state.messages.findIndex(m => m.streamId === streamId)
      if (messageIndex === -1) {
        // Create a new assistant message
        const newMsg: Message = {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: text,
          streamId,
          status: 'streaming',
          toolCalls: [],
        }
        return { messages: [...state.messages, newMsg] }
      }
      const updated = [...state.messages]
      updated[messageIndex] = {
        ...updated[messageIndex],
        content: updated[messageIndex].content + text,
      }
      return { messages: updated }
    })
  },
  setMessageStatus: (streamId, status) => {
    set((state) => {
      const index = state.messages.findIndex(m => m.streamId === streamId)
      if (index === -1) return state
      const updated = [...state.messages]
      updated[index] = { ...updated[index], status }
      return { messages: updated }
    })
  },
  addToolCallToMessage: (streamId, toolCall) => {
    set((state) => {
      const index = state.messages.findIndex(m => m.streamId === streamId)
      if (index === -1) {
        // Create a placeholder message with the tool call
        const newMsg: Message = {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: '',
          streamId,
          status: 'streaming',
          toolCalls: [toolCall],
        }
        return { messages: [...state.messages, newMsg] }
      }
      const updated = [...state.messages]
      updated[index] = {
        ...updated[index],
        toolCalls: [...updated[index].toolCalls, toolCall],
      }
      return { messages: updated }
    })
  },
  updateToolCallInMessage: (callId, result) => {
    set((state) => {
      let updatedMessages = [...state.messages]
      for (let i = 0; i < updatedMessages.length; i++) {
        const msg = updatedMessages[i]
        const toolIndex = msg.toolCalls.findIndex(tc => tc.callId === callId)
        if (toolIndex !== -1) {
          const newToolCalls = [...msg.toolCalls]
          newToolCalls[toolIndex] = { ...newToolCalls[toolIndex], result, status: 'resolved' }
          updatedMessages[i] = { ...msg, toolCalls: newToolCalls }
          break
        }
      }
      return { messages: updatedMessages }
    })
  },
})