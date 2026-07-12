'use client'

import ChatPanel from '@/components/chat/ChatPanel'
import TraceTimeline from '@/components/timeline/TraceTimeline'
import ConnectionStatus from '@/components/common/ConnectionStatus'
import { useWebSocket } from '@/hooks/useWebSocket'

export default function Home() {
  useWebSocket() // initialise WebSocket connection

  return (
    <main className="flex h-screen">
      <div className="flex-1 flex flex-col min-w-0">
        <div className="flex-1 overflow-hidden">
          <ChatPanel />
        </div>
      </div>
      <div className="w-96 border-l border-gray-200 bg-white flex flex-col">
        <div className="p-2 border-b border-gray-200 bg-gray-50 flex items-center justify-between">
          <h2 className="text-sm font-semibold">Trace Timeline</h2>
          <ConnectionStatus />
        </div>
        <div className="flex-1 overflow-y-auto timeline-scroll">
          <TraceTimeline />
        </div>
      </div>
    </main>
  )
}