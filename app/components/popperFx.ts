// Party popper confetti and ribbons for the New Year offer, drawn on two canvases:
// one behind the section's text and one in front of it.

export type Side = "l" | "r";

// [face, back]
const COLOURS = [
  ["#3c7a62", "#1f5241"],
  ["#e8783c", "#b4531f"],
  ["#f2b93b", "#a9790d"],
  ["#f4a97a", "#c9794a"],
  ["#1f5241", "#10261e"],
  ["#f2b93b", "#a9790d"],
];
const MAX_RESTING = 170;

type Bit = {
  x: number; y: number; vx: number; vy: number; w: number; h: number; c: string[];
  round?: boolean; r: number; vr: number; f: number; vf: number; sw: number; drag: number;
  front: boolean; z: number; land?: boolean; floor?: number; rest?: boolean; age: number; wait: number;
};
type Link = { x: number; y: number; vx: number; vy: number; ox?: number; oy?: number };
type Ribbon = { p: Link[]; c: string[]; ph: number; amp: number; w: number; gap: number; age: number; spin: number };
type Puff = { x: number; y: number; vx: number; vy: number; r: number; age: number; life: number; flash?: boolean };

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const pick = () => COLOURS[(Math.random() * COLOURS.length) | 0];

export function createPopperFx(section: HTMLElement, back: HTMLCanvasElement, front: HTMLCanvasElement) {
  const canvases = [back, front];
  const ctx = canvases.map((c) => c.getContext("2d")!);
  const still = window.matchMedia("(prefers-reduced-motion:reduce)").matches;
  const small = window.matchMedia("(max-width:820px)");

  let W = 0;
  let H = 0;
  let bits: Bit[] = [];
  let ribbons: Ribbon[] = [];
  let puffs: Puff[] = [];
  let raf = 0;
  let last = 0;
  let onScreen = true;
  let audio: AudioContext | undefined;
  const busy: Partial<Record<Side, boolean>> = {};
  const timers = new Set<ReturnType<typeof setTimeout>>();

  const later = (run: () => void, ms: number) => {
    const t = setTimeout(() => {
      timers.delete(t);
      run();
    }, ms);
    timers.add(t);
  };

  const moving = () => ribbons.length > 0 || puffs.length > 0 || bits.some((b) => !b.rest);

  // Where a popper's mouth is, in section coordinates
  const mouth = (s: Side) => {
    const el = section.querySelector<HTMLElement>(`.ny-pop.front[data-side="${s}"]`)!;
    const css = getComputedStyle(el);
    const length = parseFloat(css.getPropertyValue("--L"));
    const width = parseFloat(css.getPropertyValue("--w"));
    const sunk = parseFloat(css.getPropertyValue("--py"));
    const t = ((24 * Math.PI) / 180) * (s === "l" ? 1 : -1);
    const reach = length - width * 0.12;
    return { x: (s === "l" ? 0 : W) + Math.sin(t) * reach, y: H + sunk - Math.cos(t) * reach, t, w: width };
  };

  const trimResting = () => {
    const resting = bits.filter((b) => b.rest);
    if (resting.length <= MAX_RESTING) return;
    const oldest = new Set(resting.slice(0, resting.length - MAX_RESTING));
    bits = bits.filter((b) => !oldest.has(b));
  };

  const burst = (s: Side) => {
    const m = mouth(s);
    const k = Math.min(1.12, Math.max(0.62, H / 910));
    const half = small.matches;
    const ax = Math.cos(m.t);
    const ay = Math.sin(m.t);
    for (let i = 0; i < (half ? 75 : 150); i++) {
      const o = rand(-0.38, 0.38) * m.w;
      const a = m.t * 0.75 + (rand(-1, 1) + rand(-1, 1)) * 0.24;
      const v = rand(650, 2500) * k;
      bits.push({
        x: m.x + ax * o, y: m.y + ay * o, vx: Math.sin(a) * v, vy: -Math.cos(a) * v,
        w: rand(7, 14), h: rand(5, 9), c: pick(), round: Math.random() < 0.14,
        r: rand(0, 6.3), vr: rand(-7, 7), f: rand(0, 6.3), vf: rand(7, 17), sw: rand(0, 6.3),
        drag: rand(2.3, 3.3), front: Math.random() < 0.15, z: 1,
        land: Math.random() < 0.4, floor: H - rand(2, 16), age: 0, wait: rand(0, 0.05),
      });
    }
    // A few big, close pieces
    for (let i = 0; i < (half ? 2 : 4); i++) {
      const a = m.t + rand(-0.3, 0.3);
      bits.push({
        x: m.x, y: m.y, vx: Math.sin(a) * rand(900, 1700) * k, vy: -Math.cos(a) * rand(900, 1900) * k,
        w: 26, h: 17, c: pick(), r: rand(0, 6), vr: rand(-5, 5), f: 0, vf: rand(5, 9), sw: 0,
        drag: 2.2, front: true, z: 2, age: 0, wait: 0,
      });
    }
    for (let i = 0; i < (half ? 4 : 7); i++) {
      const a = m.t * 0.7 + rand(-0.42, 0.42);
      const v = rand(1300, 2300) * k;
      const links = 22;
      const p: Link[] = [];
      for (let j = 0; j < links; j++) {
        const q = v * (1 - (j / links) * 0.62);
        p.push({ x: m.x, y: m.y, vx: Math.sin(a) * q, vy: -Math.cos(a) * q });
      }
      ribbons.push({
        p, c: COLOURS[i % 3], ph: rand(0, 6), amp: rand(6, 10), w: rand(6, 9),
        gap: rand(8, 11) * Math.max(0.75, k), age: 0, spin: rand(1, 2.4),
      });
    }
    // Light smoke, then the flash
    for (let i = 0; i < 9; i++) {
      const a = m.t + rand(-0.5, 0.5);
      puffs.push({
        x: m.x, y: m.y, vx: Math.sin(a) * rand(60, 320), vy: -Math.cos(a) * rand(60, 320),
        r: rand(12, 26), age: 0, life: rand(0.4, 0.9),
      });
    }
    puffs.push({ x: m.x, y: m.y, flash: true, r: m.w * 1.9, age: 0, life: 0.16, vx: 0, vy: 0 });
    trimResting();
  };

  const step = (dt: number) => {
    let landed = false;
    for (const p of bits) {
      p.age += dt;
      if (p.rest || p.age < p.wait) continue;
      const d = Math.exp(-p.drag * dt);
      p.vx *= d;
      p.vy = p.vy * d + 440 * dt;
      p.sw += dt * 3.4;
      const slow = Math.min(1, p.age / 1.2);
      p.x += (p.vx + Math.sin(p.sw) * 46 * slow) * dt;
      p.y += (p.vy + Math.cos(p.sw * 2) * 20 * slow) * dt;
      p.r += p.vr * dt * (1.5 - slow);
      p.f += p.vf * dt * (1.6 - slow * 0.8);
      if (p.land && p.vy > 0 && p.y > p.floor!) {
        p.rest = true;
        p.y = p.floor!;
        p.f = rand(-0.9, 0.9);
        p.front = false;
        landed = true;
      }
    }
    bits = bits.filter((p) => p.rest || p.y < H + 40);
    if (landed) trimResting();

    // Each ribbon is a chain: every link flies on its own, then neighbours pull each other back
    for (const b of ribbons) {
      b.age += dt;
      const chain = b.p;
      chain.forEach((q, j) => {
        const d = Math.exp(-(2.5 + j * 0.02) * dt);
        q.vx *= d;
        q.vy = q.vy * d + 330 * dt;
        q.ox = q.x;
        q.oy = q.y;
        q.x += (q.vx + Math.sin(b.age * 2.2 + j * 0.25 + b.ph) * 24) * dt;
        q.y += q.vy * dt;
      });
      for (let k = 0; k < 4; k++) {
        for (let j = 1; j < chain.length; j++) {
          const a = chain[j - 1];
          const c = chain[j];
          const dx = c.x - a.x;
          const dy = c.y - a.y;
          const l = Math.hypot(dx, dy) || 1;
          if (l > b.gap) {
            const e = (l - b.gap) / l / 2;
            a.x += dx * e;
            a.y += dy * e;
            c.x -= dx * e;
            c.y -= dy * e;
          }
        }
      }
      chain.forEach((q) => {
        q.vx = q.vx * 0.6 + ((q.x - q.ox!) / dt) * 0.4;
        q.vy = q.vy * 0.6 + ((q.y - q.oy!) / dt) * 0.4;
      });
    }
    ribbons = ribbons.filter((b) => b.p.some((q) => q.y < H + 20));

    for (const p of puffs) {
      p.age += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.94;
      p.vy *= 0.94;
      p.r += dt * 42 * (p.flash ? 0 : 1);
    }
    puffs = puffs.filter((p) => p.age < p.life);
  };

  const draw = () => {
    ctx.forEach((g) => g.clearRect(0, 0, W, H));
    const g = ctx[0];

    for (const p of puffs) {
      const a = 1 - p.age / p.life;
      const q = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
      q.addColorStop(0, p.flash ? `rgba(255,244,205,${a})` : `rgba(150,135,120,${a * 0.22})`);
      q.addColorStop(1, "rgba(150,135,120,0)");
      g.fillStyle = q;
      g.beginPath();
      g.arc(p.x, p.y, p.r, 0, 7);
      g.fill();
    }

    for (const b of ribbons) {
      const chain = b.p;
      const n = chain.length - 1;
      const points: number[][] = [];
      for (let i = 0; i <= n * 5; i++) {
        const t = i / 5;
        const j = Math.min(n - 1, t | 0);
        const u = t - j;
        const a = chain[j];
        const c = chain[j + 1];
        const x = a.x + (c.x - a.x) * u;
        const y = a.y + (c.y - a.y) * u;
        const l = Math.hypot(c.x - a.x, c.y - a.y) || 1;
        const o = Math.min(1, b.age * 3) * b.amp;
        const curl = t * 1.15 + b.ph + b.age * b.spin;
        points.push([x - ((c.y - a.y) / l) * Math.sin(curl) * o, y + ((c.x - a.x) / l) * Math.sin(curl) * o, Math.cos(curl)]);
      }
      g.lineCap = "round";
      for (let i = 1; i < points.length; i++) {
        const a = points[i - 1];
        const c = points[i];
        const face = c[2];
        g.strokeStyle = face > 0 ? b.c[0] : b.c[1];
        g.lineWidth = b.w * (0.45 + 0.55 * Math.abs(face));
        g.beginPath();
        g.moveTo(a[0], a[1]);
        g.lineTo(c[0], c[1]);
        g.stroke();
        if (face > 0.88) {
          g.strokeStyle = "rgba(255,255,255,.45)";
          g.lineWidth = b.w * 0.3;
          g.stroke();
        }
      }
    }

    for (const p of bits) {
      if (!p.rest && p.age < p.wait) continue;
      const q = ctx[p.front ? 1 : 0];
      const face = Math.cos(p.f);
      q.save();
      q.translate(p.x, p.y);
      if (p.rest) q.scale(1, 0.5);
      q.rotate(p.r);
      q.scale(1, Math.max(0.1, Math.abs(face)));
      if (p.z > 1) q.globalAlpha = 0.85;
      q.fillStyle = face > 0 ? p.c[0] : p.c[1];
      if (p.round) {
        q.beginPath();
        q.arc(0, 0, p.h * 0.62, 0, 7);
        q.fill();
      } else {
        q.beginPath();
        q.moveTo(-p.w / 2, -p.h / 2);
        q.quadraticCurveTo(0, -p.h / 2 - p.h * 0.35, p.w / 2, -p.h / 2);
        q.lineTo(p.w / 2, p.h / 2);
        q.quadraticCurveTo(0, p.h / 2 - p.h * 0.35, -p.w / 2, p.h / 2);
        q.fill();
        if (face > 0.8) {
          q.fillStyle = "rgba(255,255,255,.38)";
          q.fillRect(-p.w * 0.18, -p.h * 0.6, p.w * 0.26, p.h);
        }
      }
      q.restore();
    }
  };

  const stop = () => {
    cancelAnimationFrame(raf);
    raf = 0;
  };

  const loop = (t: number) => {
    const dt = Math.min(0.05, (t - last) / 1000 || 0.016);
    last = t;
    const n = Math.ceil(dt / 0.017);
    for (let i = 0; i < n; i++) step(dt / n);
    draw();
    raf = moving() ? requestAnimationFrame(loop) : 0;
  };

  // Runs only while something is moving and can be seen
  const run = () => {
    if (raf || !onScreen || document.hidden || !moving()) return;
    last = performance.now();
    raf = requestAnimationFrame(loop);
  };

  const size = () => {
    const d = Math.min(window.devicePixelRatio || 1, 2);
    const w = section.clientWidth;
    const h = section.clientHeight;
    if (w === W && h === H) return;
    if (H) {
      bits.forEach((p) => {
        if (!p.rest) return;
        p.y += h - H;
        p.x *= w / W;
      });
    }
    W = w;
    H = h;
    canvases.forEach((c, i) => {
      c.width = W * d;
      c.height = H * d;
      ctx[i].setTransform(d, 0, 0, d, 0, 0);
    });
    if (!raf) draw();
  };

  // Burst, noise and body thump
  const bang = () => {
    try {
      audio ??= new AudioContext();
      audio.resume();
      const t = audio.currentTime;
      const n = (audio.sampleRate * 0.35) | 0;
      const buffer = audio.createBuffer(1, n, audio.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < n; i++) data[i] = (Math.random() * 2 - 1) * (Math.exp((-i / n) * 38) + 0.12 * Math.exp((-i / n) * 6));
      const source = audio.createBufferSource();
      const filter = audio.createBiquadFilter();
      const volume = audio.createGain();
      source.buffer = buffer;
      filter.type = "lowpass";
      filter.frequency.value = 5200;
      volume.gain.value = 0.5;
      source.connect(filter).connect(volume).connect(audio.destination);
      source.start(t);
      const thump = audio.createOscillator();
      const thumpVolume = audio.createGain();
      thump.frequency.setValueAtTime(230, t);
      thump.frequency.exponentialRampToValueAtTime(48, t + 0.12);
      thumpVolume.gain.setValueAtTime(0.55, t);
      thumpVolume.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      thump.connect(thumpVolume).connect(audio.destination);
      thump.start(t);
      thump.stop(t + 0.18);
    } catch {
      // No sound available; the popper still fires
    }
  };

  // A finished burst, frozen, for visitors who turn motion off
  const showStill = () => {
    bits = [];
    ribbons = [];
    burst("l");
    burst("r");
    for (let i = 0; i < 45; i++) step(0.016);
    puffs = [];
    draw();
  };

  const fire = (s: Side, sound = false) => {
    if (still) {
      if (sound) bang();
      showStill();
      return;
    }
    if (busy[s]) return;
    busy[s] = true;
    // Sound has to be unlocked during the click itself, not after the shake
    if (sound) {
      audio ??= new AudioContext();
      audio.resume();
    }
    const layers = section.querySelectorAll(`.ny-pop[data-side="${s}"]`);
    const swap = (from: string[], to?: string) =>
      layers.forEach((e) => {
        e.classList.remove(...from);
        if (to) e.classList.add(to);
      });
    swap(["kick"], "shake");
    later(() => {
      swap(["shake"], "kick");
      if (sound) bang();
      burst(s);
      run();
      later(() => {
        swap(["kick"]);
        busy[s] = false;
      }, 560);
    }, 340);
  };

  const resize = new ResizeObserver(size);
  resize.observe(section);
  size();

  const visible = new IntersectionObserver((entries) => {
    onScreen = entries[entries.length - 1].isIntersecting;
    if (onScreen) run();
    else stop();
  });
  visible.observe(section);

  const onTab = () => (document.hidden ? stop() : run());
  document.addEventListener("visibilitychange", onTab);

  // Both poppers, once, when enough of the section is in view
  const intro = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.intersectionRatio >= 0.35)) return;
      intro.disconnect();
      if (still) return showStill();
      later(() => {
        fire("l");
        later(() => fire("r"), 190);
      }, 500);
    },
    { threshold: 0.35 },
  );
  intro.observe(section);

  return {
    fire,
    destroy() {
      stop();
      timers.forEach(clearTimeout);
      resize.disconnect();
      visible.disconnect();
      intro.disconnect();
      document.removeEventListener("visibilitychange", onTab);
      audio?.close();
    },
  };
}
