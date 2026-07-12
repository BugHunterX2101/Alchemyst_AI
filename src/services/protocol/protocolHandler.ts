import { ServerMessage } from './messageTypes'
import { useStore } from '@/state/store'

export function protocolHandler(msg: ServerMessage) {
  const store = useStore.getState()
  const {
    appendToken,
    addToolCallToMessage,
    updateToolCallInMessage,
    setMessageStatus,
    addToolCall,
    resolveToolCall,
    addContextSnapshot,
    addTimelineEvent,
    setLastProcessedSeq,
  } = store

  // Add to timeline
  addTimelineEvent({
    seq: msg.seq,
    type: msg.type,
    payload: msg,
    streamId: 'stream_id' in msg ? msg.stream_id : undefined,
  })

  // Process based on type
  switch (msg.type) {
    case 'TOKEN': {
      appendToken(msg.stream_id, msg.text)
      // Update last processed seq after rendering
      setLastProcessedSeq(msg.seq)
      break
    }
    case 'TOOL_CALL': {
      const toolCall = {
        callId: msg.call_id,
        toolName: msg.tool_name,
        args: msg.args,
        status: 'pending' as const,
        streamId: msg.stream_id,
      }
      addToolCall(toolCall)
      addToolCallToMessage(msg.stream_id, toolCall)
      // Send TOOL_ACK immediately (after rendering)
      const wsClient = useStore.getState().wsClient // we'll store wsClient in store later
      if (wsClient) {
        wsClient.send({ type: 'TOOL_ACK', call_id: msg.call_id })
      }
      setLastProcessedSeq(msg.seq)
      break
    }
    case 'TOOL_RESULT': {
      resolveToolCall(msg.call_id, msg.result)
      updateToolCallInMessage(msg.call_id, msg.result)
      setLastProcessedSeq(msg.seq)
      break
    }
    case 'CONTEXT_SNAPSHOT': {
      addContextSnapshot(msg.context_id, {
        contextId: msg.context_id,
        seq: msg.seq,
        data: msg.data,
        timestamp: Date.now(),
      })
      setLastProcessedSeq(msg.seq)
      break
    }
    case 'STREAM_END': {
      setMessageStatus(msg.stream_id, 'complete')
      setLastProcessedSeq(msg.seq)
      break
    }
    case 'ERROR': {
      console.error('Server error:', msg.code, msg.message)
      // Optionally display error in chat
      setLastProcessedSeq(msg.seq)
      break
    }
    case 'PING': {
      // Already handled in WebSocketClient
      break
    }
  }
}