import { StateCreator } from 'zustand'

export interface ConnectionSlice {
  connectionState: 'connecting' | 'open' | 'reconnecting' | 'closed'
  lastProcessedSeq: number
  reconnectionAttempts: number
  lastPingReceived: number
  pendingPingChallenge?: string
  setConnectionState: (state: ConnectionSlice['connectionState']) => void
  setLastProcessedSeq: (seq: number) => void
  incrementReconnectionAttempts: () => void
  resetReconnectionAttempts: () => void
  setLastPingReceived: (time: number) => void
  setPendingPingChallenge: (challenge?: string) => void
}

export const createConnectionSlice: StateCreator<ConnectionSlice, [], [], ConnectionSlice> = (set) => ({
  connectionState: 'connecting',
  lastProcessedSeq: -1,
  reconnectionAttempts: 0,
  lastPingReceived: Date.now(),
  pendingPingChallenge: undefined,
  setConnectionState: (state) => set({ connectionState: state }),
  setLastProcessedSeq: (seq) => set({ lastProcessedSeq: seq }),
  incrementReconnectionAttempts: () => set((s) => ({ reconnectionAttempts: s.reconnectionAttempts + 1 })),
  resetReconnectionAttempts: () => set({ reconnectionAttempts: 0 }),
  setLastPingReceived: (time) => set({ lastPingReceived: time }),
  setPendingPingChallenge: (challenge) => set({ pendingPingChallenge: challenge }),
})