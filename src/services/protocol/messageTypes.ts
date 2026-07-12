// All possible server messages
export type ServerMessage =
  | { type: 'TOKEN'; seq: number; text: string; stream_id: string }
  | { type: 'TOOL_CALL'; seq: number; call_id: string; tool_name: string; args: any; stream_id: string }
  | { type: 'TOOL_RESULT'; seq: number; call_id: string; result: any; stream_id: string }
  | { type: 'CONTEXT_SNAPSHOT'; seq: number; context_id: string; data: any }
  | { type: 'PING'; seq: number; challenge: string }
  | { type: 'STREAM_END'; seq: number; stream_id: string }
  | { type: 'ERROR'; seq: number; code: string; message: string }

export function parseServerMessage(raw: any): ServerMessage {
  // Basic validation: ensure type and seq exist
  if (!raw.type || typeof raw.seq !== 'number') {
    throw new Error('Invalid server message')
  }
  return raw as ServerMessage
}

// Client messages
export type ClientMessage =
  | { type: 'USER_MESSAGE'; content: string }
  | { type: 'PONG'; echo: string }
  | { type: 'RESUME'; last_seq: number }
  | { type: 'TOOL_ACK'; call_id: string }