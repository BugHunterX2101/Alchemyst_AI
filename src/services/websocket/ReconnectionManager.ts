export class ReconnectionManager {
  private attempt = 0
  private maxAttempts = 10
  private baseDelay = 500
  private maxDelay = 10000
  private timer: NodeJS.Timeout | null = null
  private onReconnect: () => void

  constructor(onReconnect: () => void) {
    this.onReconnect = onReconnect
  }

  start() {
    this.attempt = 0
    this.schedule()
  }

  private schedule() {
    if (this.timer) clearTimeout(this.timer)
    const delay = Math.min(this.baseDelay * Math.pow(2, this.attempt), this.maxDelay)
    this.timer = setTimeout(() => {
      this.attempt++
      this.onReconnect()
    }, delay)
  }

  reset() {
    this.attempt = 0
    if (this.timer) {
      clearTimeout(this.timer)
      this.timer = null
    }
  }

  getAttempt() {
    return this.attempt
  }

  destroy() {
    if (this.timer) {
      clearTimeout(this.timer)
      this.timer = null
    }
  }
}