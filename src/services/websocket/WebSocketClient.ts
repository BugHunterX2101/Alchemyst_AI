import { ReconnectionManager } from './ReconnectionManager'
import { HeartbeatManager } from './HeartbeatManager'
import { SeqBuffer } from './SeqBuffer'
import { ServerMessage, parseServerMessage } from '../protocol/messageTypes'
import { protocolHandler } from '../protocol/protocolHandler'

type MessageHandler = (msg: ServerMessage) => void
type StateChangeHandler = (state: 'connecting' | 'open' | 'reconnecting' | 'closed') => void

export class WebSocketClient {
  private ws: WebSocket | null = null
  private url: string
  private reconnectManager: ReconnectionManager
  private heartbeatManager: HeartbeatManager | null = null
  private seqBuffer: SeqBuffer
  private messageHandler: MessageHandler
  private stateChangeHandler: StateChangeHandler
  private isClosed = false

  constructor(
    url: string,
    initialSeq: number,
    messageHandler: MessageHandler,
    stateChangeHandler: StateChangeHandler
  ) {
    this.url = url
    this.messageHandler = messageHandler
    this.stateChangeHandler = stateChangeHandler
    this.seqBuffer = new SeqBuffer(initialSeq)
    this.reconnectManager = new ReconnectionManager(() => this.connect())
    this.stateChangeHandler('connecting')
    this.connect()
  }

  private connect() {
    if (this.isClosed) return
    this.stateChangeHandler('connecting')
    this.ws = new WebSocket(this.url)

    this.ws.onopen = () => {
      this.stateChangeHandler('open')
      this.reconnectManager.reset()
      // Send RESUME with last processed seq
      const lastSeq = this.seqBuffer.getNextExpected() - 1
      this.send({
        type: 'RESUME',
        last_seq: lastSeq,
      })
      // Start heartbeat
      this.heartbeatManager = new HeartbeatManager(() => {
        // Missed heartbeat: close and reconnect
        this.ws?.close()
      })
    }

    this.ws.onmessage = (event) => {
      try {
        const raw = JSON.parse(event.data)
        const msg = parseServerMessage(raw)
        // Record ping if applicable
        if (msg.type === 'PING') {
          this.heartbeatManager?.recordPing()
          // Send PONG immediately
          this.send({
            type: 'PONG',
            echo: msg.payload.challenge,
          })
        }
        // Add to buffer and process if ready
        const ready = this.seqBuffer.add(msg)
        for (const m of ready) {
          this.messageHandler(m)
        }
      } catch (e) {
        console.warn('Failed to parse message:', event.data, e)
      }
    }

    this.ws.onclose = () => {
      this.stateChangeHandler('reconnecting')
      this.heartbeatManager?.destroy()
      this.heartbeatManager = null
      if (!this.isClosed) {
        this.reconnectManager.start()
      }
    }

    this.ws.onerror = (err) => {
      console.error('WebSocket error:', err)
    }
  }

  send(data: any) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(data))
    } else {
      console.warn('Cannot send, WebSocket not open')
    }
  }

  close() {
    this.isClosed = true
    this.reconnectManager.destroy()
    this.heartbeatManager?.destroy()
    this.ws?.close()
  }

  // Update last processed seq externally (when we fully process a message)
  updateLastProcessed(seq: number) {
    // seqBuffer's nextExpected will be updated when messages are emitted.
    // We don't need to do anything here because the buffer automatically advances.
  }
}