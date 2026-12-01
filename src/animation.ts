export class Animation {
  startedAt: number | null = null;
  duration: number;

  constructor(duration: number) {
    this.duration = duration;
  }

  start(now: number) {
    this.startedAt = now;
  }

  progress(now: number) {
    if (this.startedAt === null) return 0;
    return Math.min((now - this.startedAt) / this.duration, 1);
  }

  isFinished(now: number) {
    return this.progress(now) >= 1;
  }

  reset() {
    this.startedAt = null;
  }
}
