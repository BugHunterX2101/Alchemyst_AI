export class HeartbeatManager {
  private pingTimeout: NodeJS.Timeout | null = null
  private readonly pingInterval = 10000 // 10s
  private lastPingReceived: number = Date.now()
  private onMissedHeartbeat: () => void

  constructor(onMissedHeartbeat: () => void) {
    this.onMissedHeartbeat = onMissedHeartbeat
    this.scheduleCheck()
  }

  private scheduleCheck() {
    if (this.pingTimeout) clearTimeout(this.pingTimeout)
    this.pingTimeout = setTimeout(() => {
      if (Date.now() - this.lastPingReceived > this.pingInterval * 1.5) {
        this.onMissedHeartbeat()
      } else {
        this.scheduleCheck()
      }
    }, this.pingInterval * 0.5)
  }

  recordPing() {
    this.lastPingReceived = Date.now()
  }

  destroy() {
    if (this.pingTimeout) {
      clearTimeout(this.pingTimeout)
      this.pingTimeout = null
    }
  }
}