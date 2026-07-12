import { ServerMessage } from '../protocol/messageTypes'

export class SeqBuffer {
  private buffer: Map<number, ServerMessage> = new Map()
  private nextExpected: number

  constructor(lastProcessedSeq: number) {
    this.nextExpected = lastProcessedSeq + 1
  }

  // Returns an array of messages that are now ready to be processed (in order)
  add(message: ServerMessage): ServerMessage[] {
    const seq = message.seq
    // Deduplicate: if seq already processed or in buffer, ignore
    if (seq < this.nextExpected) return []
    if (this.buffer.has(seq)) return []

    this.buffer.set(seq, message)
    return this.emitReady()
  }

  private emitReady(): ServerMessage[] {
    const result: ServerMessage[] = []
    while (this.buffer.has(this.nextExpected)) {
      const msg = this.buffer.get(this.nextExpected)!
      this.buffer.delete(this.nextExpected)
      result.push(msg)
      this.nextExpected++
    }
    return result
  }

  // For handling gaps: if we have messages beyond nextExpected, we wait.
  // We could implement a timeout, but for simplicity we just wait indefinitely.
  // In chaos mode, gaps may be filled later.
  getNextExpected(): number {
    return this.nextExpected
  }

  // Optionally, to handle long gaps, we could flush after a timeout.
}