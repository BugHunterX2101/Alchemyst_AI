'use client'

import { useState, FormEvent } from 'react'
import { useStore } from '@/state/store'
import { Message } from '@/types'
import { useWebSocket } from '@/hooks/useWebSocket'

export default function ChatPanel() {
  const [input, setInput] = useState('')
  const { messages, addMessage, connectionState } = useStore()
  const { sendMessage } = useWebSocket()

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!input.trim() || connectionState !== 'open') return
    const streamId = crypto.randomUUID()
    addMessage({ role: 'user', content: input, streamId, status: 'complete', toolCalls: [] })
    sendMessage(input, streamId)
    setInput('')
  }

  return (
    <div className="flex flex-col h-full bg-gray-50 border-r border-gray-200">
      <div className="p-4 border-b border-gray-200 bg-white">
        <h2 className="text-lg font-semibold text-gray-900">Chat</h2>
        <div className="flex items-center gap-2 mt-2 text-sm">
          <span className={`w-2 h-2 rounded-full ${
            connectionState === 'open' ? 'bg-green-500' :
            connectionState === 'connecting' || connectionState === 'reconnecting' ? 'bg-yellow-500' : 'bg-red-500'
          }`} />
          <span className="text-gray-600 capitalize">{connectionState}</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="text-center text-gray-500 mt-8">
            <p className="text-lg font-medium">No messages yet</p>
            <p className="text-sm mt-1">Start a conversation by sending a message</p>
          </div>
        )}
        {messages.map((msg: Message) => (
          <MessageBubble key={msg.id} message={msg} />
        ))}
      </div>

      <form onSubmit={handleSubmit} className="p-4 border-t border-gray-200 bg-white">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={connectionState === 'open' ? 'Type a message...' : 'Connecting...'}
            disabled={connectionState !== 'open'}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
          />
          <button
            type="submit"
            disabled={!input.trim() || connectionState !== 'open'}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Send
          </button>
        </div>
      </form>
    </div>
  )
}

function MessageBubble({ message }: { message: Message }) {
  const isUser = message.role === 'user'
  const isStreaming = message.status === 'streaming'

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-[70%] ${isUser ? 'bg-blue-600 text-white' : 'bg-white text-gray-900 shadow-sm'}`}>
        <div className="p-3">
          <p className="whitespace-pre-wrap">{message.content || (isStreaming ? '▋' : '')}</p>
          {message.toolCalls.length > 0 && (
            <div className="mt-2 space-y-1">
              {message.toolCalls.map((tc) => (
                <div key={tc.callId} className="text-xs bg-gray-100 p-2 rounded">
                  <div className="font-mono text-blue-600">{tc.toolName}({JSON.stringify(tc.args)})</div>
                  {tc.result && (
                    <div className="text-green-600 mt-1 font-mono">{JSON.stringify(tc.result)}</div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}