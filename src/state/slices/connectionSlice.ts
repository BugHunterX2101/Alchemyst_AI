import { StateCreator } from 'zustand'
import { WebSocketClient } from '@/services/websocket/WebSocketClient'

export interface ConnectionSlice {
  connectionState: 'connecting' | 'open' | 'reconnecting' | 'closed'
  lastProcessedSeq: number
  reconnectionAttempts: number
  lastPingReceived: number
  pendingPingChallenge?: string
  wsClient: WebSocketClient | null
  setConnectionState: (state: ConnectionSlice['connectionState']) => void
  setLastProcessedSeq: (seq: number) => void
  incrementReconnectionAttempts: () => void
  resetReconnectionAttempts: () => void
  setLastPingReceived: (time: number) => void
  setPendingPingChallenge: (challenge?: string) => void
  setWsClient: (client: WebSocketClient | null) => void
  reconnect: () => void
}

export const createConnectionSlice: StateCreator<ConnectionSlice, [], [], ConnectionSlice> = (set, get, _api) => ({
  connectionState: 'connecting',
  lastProcessedSeq: -1,
  reconnectionAttempts: 0,
  lastPingReceived: Date.now(),
  pendingPingChallenge: undefined,
  wsClient: null,
  setConnectionState: (state) => set({ connectionState: state }),
  setLastProcessedSeq: (seq) => set({ lastProcessedSeq: seq }),
  incrementReconnectionAttempts: () => set((s) => ({ reconnectionAttempts: s.reconnectionAttempts + 1 })),
  resetReconnectionAttempts: () => set({ reconnectionAttempts: 0 }),
  setLastPingReceived: (time) => set({ lastPingReceived: time }),
  setPendingPingChallenge: (challenge) => set({ pendingPingChallenge: challenge }),
  setWsClient: (client) => set({ wsClient: client }),
  reconnect: () => {
    const client = get().wsClient
    if (client) {
      client.close()
      set({ connectionState: 'reconnecting' })
      // The WebSocketClient will handle reconnection internally
      // We just need to trigger a reconnect
    }
  },
})