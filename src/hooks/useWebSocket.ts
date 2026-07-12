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

    // Store client in state for sending messages (e.g., TOOL_ACK)
    useStore.setState({ wsClient: client })

    return () => {
      client.close()
      useStore.setState({ wsClient: null })
    }
  }, []) // only once

  // Send user message
  const sendUserMessage = (content: string) => {
    const client = wsClientRef.current
    if (client) {
      client.send({ type: 'USER_MESSAGE', content })
      useStore.getState().addMessage({
        role: 'user',
        content,
        status: 'complete',
        toolCalls: [],
      })
    } else {
      console.warn('WebSocket not connected')
    }
  }

  return { sendUserMessage, connectionState }
}