'use client'

import { useStore } from '@/state/store'

export default function ConnectionStatus() {
  const { connectionState, reconnect } = useStore()

  const statusConfig = {
    open: { label: 'Connected', color: 'bg-green-500', text: 'text-green-600', icon: '●' },
    connecting: { label: 'Connecting...', color: 'bg-yellow-500', text: 'text-yellow-600', icon: '◐' },
    reconnecting: { label: 'Reconnecting...', color: 'bg-orange-500', text: 'text-orange-600', icon: '◐' },
    closed: { label: 'Disconnected', color: 'bg-red-500', text: 'text-red-600', icon: '○' },
    failed: { label: 'Failed', color: 'bg-red-500', text: 'text-red-600', icon: '✕' },
  } as const

  const config = statusConfig[connectionState]

  return (
    <div className="flex items-center gap-2">
      <span className={`w-2 h-2 rounded-full ${config.color} animate-pulse`} />
      <span className={`text-xs font-medium ${config.text}`}>{config.label}</span>
      {(connectionState === 'closed') && (
        <button
          onClick={reconnect}
          className="text-xs text-blue-600 hover:underline px-2 py-0.5"
        >
          Reconnect
        </button>
      )}
    </div>
  )
}