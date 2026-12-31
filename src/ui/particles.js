/**
 * Lightweight Canvas2D particle & atmospheric lighting engine.
 * Renders drifting dungeon dust/embers and reactive bursts on gold/damage/magic events.
 */

export class ParticleFX {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas ? canvas.getContext('2d') : null;
    this.ambient = [];
    this.bursts = [];
    this.width = 0;
    this.height = 0;
    this.running = false;
    this.ambientColor = 'rgba(244, 197, 66, 0.25)';
    this.rafId = null;

    if (this.canvas && this.ctx) {
      this.resize();
      this._seedAmbient();
      window.addEventListener('resize', () => this.resize());
      this.start();
    }
  }

  resize() {
    if (!this.canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = this.canvas.clientWidth || window.innerWidth;
    this.height = this.canvas.clientHeight || window.innerHeight;
    this.canvas.width = Math.max(1, Math.floor(this.width * dpr));
    this.canvas.height = Math.max(1, Math.floor(this.height * dpr));
    if (this.ctx) {
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  setAmbientColor(color) {
    if (color) this.ambientColor = color;
  }

  _seedAmbient() {
    this.ambient = [];
    for (let i = 0; i < 28; i += 1) {
      this.ambient.push({
        x: Math.random() * (this.width || 400),
        y: Math.random() * (this.height || 800),
        size: Math.random() < 0.7 ? 2 : 3,
        vy: -0.18 - Math.random() * 0.35,
        vx: (Math.random() - 0.5) * 0.22,
        alpha: 0.15 + Math.random() * 0.5,
        phase: Math.random() * Math.PI * 2
      });
    }
  }

  burst({ color = '#f4c542', count = 18 } = {}) {
    const cx = this.width / 2;
    const cy = this.height * 0.42;
    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const speed = 1.6 + Math.random() * 4.2;
      this.bursts.push({
        x: cx + (Math.random() - 0.5) * 28,
        y: cy + (Math.random() - 0.5) * 24,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.2,
        size: Math.random() < 0.5 ? 3 : 5,
        life: 1,
        decay: 0.018 + Math.random() * 0.018,
        color
      });
    }
  }

  pulse({ color = '#a855f7' } = {}) {
    this.burst({ color, count: 14 });
  }

  start() {
    if (this.running || !this.ctx) return;
    this.running = true;
    const loop = (time) => {
      if (!this.running) return;
      this._tick(time);
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  _tick(time) {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    // Ambient pixel motes
    for (const p of this.ambient) {
      p.y += p.vy;
      p.x += p.vx + Math.sin(time * 0.001 + p.phase) * 0.12;
      if (p.y < -10) {
        p.y = this.height + 10;
        p.x = Math.random() * this.width;
      }
      if (p.x < -10) p.x = this.width + 10;
      if (p.x > this.width + 10) p.x = -10;

      ctx.globalAlpha = p.alpha * (0.65 + 0.35 * Math.sin(time * 0.002 + p.phase));
      ctx.fillStyle = this.ambientColor;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
    }

    // Reactive bursts
    for (let i = this.bursts.length - 1; i >= 0; i -= 1) {
      const b = this.bursts[i];
      b.x += b.vx;
      b.y += b.vy;
      b.vy += 0.09;
      b.life -= b.decay;
      if (b.life <= 0) {
        this.bursts.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = Math.max(0, b.life);
      ctx.fillStyle = b.color;
      ctx.fillRect(Math.round(b.x), Math.round(b.y), b.size, b.size);
    }

    ctx.globalAlpha = 1;
  }
}
