export interface ToolCall {
  callId: string;
  toolName: string;
  args: any;
  result?: any;
  status: 'pending' | 'resolved';
  streamId: string;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  streamId?: string;
  status: 'streaming' | 'complete' | 'error';
  toolCalls: ToolCall[];
}

export interface TimelineEvent {
  seq: number;
  type: 'TOKEN' | 'TOOL_CALL' | 'TOOL_RESULT' | 'CONTEXT_SNAPSHOT' | 'PING' | 'PONG' | 'ERROR' | 'STREAM_END';
  payload: any;
  timestamp: number;
  streamId?: string;
}

export interface ContextSnapshot {
  contextId: string;
  seq: number;
  data: any;
  timestamp: number;
}

export interface AppState {
  messages: Message[];
  toolCalls: Record<string, ToolCall>;
  contextSnapshots: Record<string, ContextSnapshot[]>;
  timelineEvents: TimelineEvent[];
  connectionState: 'connecting' | 'open' | 'reconnecting' | 'closed';
  lastProcessedSeq: number;
  reconnectionAttempts: number;
  lastPingReceived: number;
  pendingPingChallenge?: string;
}