/** Ba pedal của đàn: vang (damper), giữ (sostenuto), giảm (soft). Trả về các nốt cần tắt tiếng. */
export class Pedals {
  private down = new Set<number>();
  private ringing = new Set<number>();
  private caught = new Set<number>();
  private damper = false;

  noteOn(midi: number) {
    this.down.add(midi);
    this.ringing.delete(midi);
  }

  /** true = tắt tiếng ngay; false = pedal đang giữ */
  noteOff(midi: number) {
    this.down.delete(midi);
    if (!this.damper && !this.caught.has(midi)) return true;
    this.ringing.add(midi);
    return false;
  }

  setDamper(on: boolean) {
    this.damper = on;
    return this.flush();
  }

  /** Chỉ giữ những phím đang bấm tại lúc đạp. */
  setSostenuto(on: boolean) {
    this.caught = on ? new Set(this.down) : new Set();
    return this.flush();
  }

  private flush() {
    if (this.damper) return [];
    const out = [...this.ringing].filter((m) => !this.caught.has(m));
    out.forEach((m) => this.ringing.delete(m));
    return out;
  }
}
