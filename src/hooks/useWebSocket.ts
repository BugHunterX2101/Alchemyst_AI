import { useEffect, useRef } from 'react'
import { useStore } from '@/state/store'
import { WebSocketClient } from '@/services/websocket/WebSocketClient'
import { protocolHandler } from '@/services/protocol/protocolHandler'

export function useWebSocket() {
  const wsClientRef = useRef<WebSocketClient | null>(null)
  const {
    connectionState,
    setConnectionState,
    setLastProcessedSeq,
    lastProcessedSeq,
    setWsClient,
  } = useStore()

  useEffect(() => {
    const url = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:4747/ws'

    const client = new WebSocketClient(
      url,
      lastProcessedSeq,
      (msg) => {
        protocolHandler(msg)
      },
      (state) => {
        setConnectionState(state)
      }
    )

    wsClientRef.current = client
    setWsClient(client)

    return () => {
      client.close()
      setWsClient(null)
    }
  }, [setConnectionState, setLastProcessedSeq, lastProcessedSeq, setWsClient])

  // Send user message
  const sendMessage = (content: string, streamId: string) => {
    const client = wsClientRef.current
    if (client) {
      client.send({ type: 'USER_MESSAGE', content, streamId })
    } else {
      console.warn('WebSocket not connected')
    }
  }

  return { sendMessage, connectionState }
}