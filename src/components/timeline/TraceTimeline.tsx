'use client'

import { useStore } from '@/state/store'
import { TimelineEvent } from '@/types'

export default function TraceTimeline() {
  const { timelineEvents } = useStore()

  const eventColors: Record<string, string> = {
    TOKEN: 'bg-blue-100 text-blue-800 border-blue-200',
    TOOL_CALL: 'bg-purple-100 text-purple-800 border-purple-200',
    TOOL_RESULT: 'bg-green-100 text-green-800 border-green-200',
    CONTEXT_SNAPSHOT: 'bg-amber-100 text-amber-800 border-amber-200',
    PING: 'bg-gray-100 text-gray-800 border-gray-200',
    PONG: 'bg-gray-100 text-gray-800 border-gray-200',
    ERROR: 'bg-red-100 text-red-800 border-red-200',
    STREAM_END: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  }

  const formatPayload = (event: TimelineEvent) => {
    try {
      if (event.type === 'TOKEN') {
        return `Token: "${event.payload}"`
      }
      if (event.type === 'TOOL_CALL') {
        return `${event.payload.toolName}(${JSON.stringify(event.payload.args)})`
      }
      if (event.type === 'TOOL_RESULT') {
        return `Result: ${JSON.stringify(event.payload.result)}`
      }
      if (event.type === 'CONTEXT_SNAPSHOT') {
        return `Context: ${event.payload.contextId}`
      }
      return JSON.stringify(event.payload, null, 2)
    } catch {
      return String(event.payload)
    }
  }

  return (
    <div className="flex flex-col h-full bg-gray-50 border-l border-gray-200">
      <div className="p-4 border-b border-gray-200 bg-white">
        <h2 className="text-lg font-semibold text-gray-900">Trace Timeline</h2>
        <p className="text-sm text-gray-500 mt-1">{timelineEvents.length} events</p>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {timelineEvents.length === 0 && (
          <div className="text-center text-gray-500 mt-8">
            <p className="text-lg font-medium">No events yet</p>
            <p className="text-sm mt-1">Events will appear here as the conversation progresses</p>
          </div>
        )}
        {[...timelineEvents].reverse().map((event: TimelineEvent) => (
          <div key={`${event.seq}-${event.timestamp}`} className="bg-white rounded-lg border p-3 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-start gap-3">
              <span className={`px-2 py-0.5 text-xs font-mono rounded border ${eventColors[event.type] || 'bg-gray-100 text-gray-800 border-gray-200'}`}>
                {event.type}
              </span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 text-xs text-gray-500 mb-1">
                  <span className="font-mono">seq: {event.seq}</span>
                  <span>•</span>
                  <span className="font-mono">{new Date(event.timestamp).toLocaleTimeString()}</span>
                  {event.streamId && <span className="font-mono text-blue-600">stream: {event.streamId.slice(0, 8)}...</span>}
                </div>
                <pre className="text-sm font-mono text-gray-800 whitespace-pre-wrap break-words">{formatPayload(event)}</pre>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}