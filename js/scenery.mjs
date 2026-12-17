/**
 * Cenário noturno espacial, montanhas, pinheiros, lago com reflexos luminosos,
 * estrelas cintilantes, poeira cósmica e estrelas cadentes.
 * Reaproveitado diretamente de NIX-Amber-Site.html (paintSky, pine, mountain,
 * slope, streak, scenery, drawAir).
 */

const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
const mix = (a, b, t) => a + (b - a) * t;
const ease = (x) => x * x * (3 - 2 * x);

export function createCosmicScenery(hero, land, air) {
  let sw = 0;
  let sh = 0;
  let horizon = 0;
  let stars = [];
  let dust = [];
  let ripples = [];
  let seed = 47;

  const rand = () => (((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0)) / 4294967296);
  const lattice = Float32Array.from({ length: 65536 }, () => rand());

  function noise(x, y) {
    const i = Math.floor(x);
    const j = Math.floor(y);
    const tx = ease(x - i);
    const ty = ease(y - j);
    const l = (i & 255) + ((j & 255) << 8);
    const r = ((i + 1) & 255) + ((j & 255) << 8);
    const l2 = (l + 256) & 65535;
    const r2 = (r + 256) & 65535;
    return mix(mix(lattice[l], lattice[r], tx), mix(lattice[l2], lattice[r2], tx), ty);
  }

  function fb(x, y) {
    return (
      0.5 * noise(x, y) +
      0.25 * noise(2 * x + 9, 2 * y + 21) +
      0.125 * noise(4 * x, 4 * y) +
      0.0625 * noise(8 * x, 8 * y) +
      0.03125 * noise(16 * x, 16 * y) +
      0.016 * noise(32 * x, 32 * y)
    );
  }

  function star(c, x, y, size, color, alpha) {
    c.save();
    c.translate(x, y);
    c.globalAlpha = alpha;
    c.fillStyle = color;
    if (size > 3.5) {
      c.shadowColor = color;
      c.shadowBlur = size * 1.1;
    }
    c.beginPath();
    c.moveTo(0, -size);
    c.quadraticCurveTo(size * 0.09, -size * 0.1, size * 0.83, 0);
    c.quadraticCurveTo(size * 0.1, size * 0.12, 0, size);
    c.quadraticCurveTo(-size * 0.1, size * 0.12, -size * 0.83, 0);
    c.quadraticCurveTo(-size * 0.1, -size * 0.12, 0, -size);
    c.fill();
    c.restore();
  }

  function paintSky(c, w, h) {
    const sky = document.createElement('canvas');
    const a = (sky.width = Math.min(1450, Math.floor(w * 1.15)));
    const b = (sky.height = Math.floor((horizon * a) / w) + 1);
    const ct = sky.getContext('2d');
    const im = ct.createImageData(a, b);
    const d = im.data;
    const palette = [
      [6, 7, 24],
      [12, 12, 40],
      [20, 19, 59],
      [37, 28, 89],
      [69, 52, 134],
      [120, 87, 179],
      [216, 133, 183],
      [255, 193, 177],
    ];
    for (let j = 0, k = 0; j < b; j++) {
      const y = j / b;
      const t = y * 7;
      const idx = t | 0;
      const f = t - idx;
      const L = palette[idx];
      const R = palette[idx + 1];
      const red = mix(L[0], R[0], f);
      const green = mix(L[1], R[1], f);
      const blue = mix(L[2], R[2], f);
      for (let i = 0; i < a; i++) {
        const x = i / a;
        const xx = x - 0.5;
        const warp = noise(x * 4.3 + 4, y * 4.2 + 8) - 0.5;
        const swirl = y + 0.14 * Math.sin(x * 5.5 + 1.4) + warp * 0.13;
        const v = fb(x * 5 + 4, swirl * 10 - xx * 4 + 55);
        const amp = clamp(1 - Math.abs(y - 0.55 - xx * 0.24) * 2.3);
        const dustVal = (v - 0.45) * amp * (0.65 + Math.abs(xx) * 2.8);
        const haze =
          Math.exp(-Math.pow((y - 0.6 - xx * 0.42 + 0.1 * Math.sin(4 * x + 2) + warp * 0.16) * 7, 2)) *
          Math.pow(v, 2) *
          1.2;
        const clouds =
          clamp((fb(x * 6.6 + 2, 26 * y + v * 3.7 - xx * xx * 19 + 2) - 0.52) * 5) *
          clamp((y - 0.52) * 3.25);
        const edge = 1 - 0.35 * Math.pow(xx * 2, 2);
        const shine = Math.exp(-Math.pow((y - 0.8) * 3, 2));
        const tint = x * x * shine;
        const grain = (rand() - 0.5) * 4;
        d[k++] = (red + dustVal * 57 + haze * 32 + shine * (-15 + 99 * tint) - clouds * 26) * edge + grain;
        d[k++] = (green + dustVal * 39 + haze * 21 + shine * (4 + 6 * tint) - clouds * 24) * edge + grain;
        d[k++] = (blue + dustVal * 108 + haze * 69 + shine * (41 - 42 * tint) - clouds * 13) * edge + grain;
        d[k++] = 255;
      }
    }
    ct.putImageData(im, 0, 0);
    c.drawImage(sky, 0, 0, w, horizon + 1);
    for (let i = 0; i < (w * h) / 1020; i++) {
      const x = rand() * w;
      const y = rand() * horizon;
      const size = 0.25 + Math.pow(rand(), 6) * 1.12;
      c.globalAlpha = (0.18 + rand() * 0.68) * (1 - (0.62 * y) / horizon);
      c.fillStyle = rand() < 0.75 ? '#e9edff' : '#ffd8e6';
      c.beginPath();
      c.arc(x, y, size, 0, 6.29);
      c.fill();
    }
    c.globalAlpha = 1;
    // Bruma de estrelas pequenas que cruza o céu em diagonal.
    for (let i = 0; i < w * 0.93; i++) {
      const x = rand();
      const y = 0.31 + x * 0.4 + Math.sin(x * 6 + 0.9) * 0.06 + (rand() + rand() + rand() - 1.5) * 0.165;
      c.globalAlpha = rand() * 0.42;
      c.fillStyle = '#eedfff';
      c.fillRect(x * w, y * h, 0.35 + rand() * 0.87, 0.35 + rand() * 0.87);
    }
    c.globalAlpha = 1;
  }

  function pine(c, x, y, z, color) {
    c.fillStyle = color;
    c.beginPath();
    const t = x + (rand() - 0.5) * 0.05 * z;
    c.moveTo(t, y - z);
    c.lineTo(x + z * 0.016, y);
    c.lineTo(x - z * 0.016, y);
    c.closePath();
    const count = Math.max(5, Math.floor(z * 0.12));
    for (let i = 0; i < count; i++) {
      const u = (i + 0.25) / count;
      const cy = y - z + z * 0.93 * u;
      const cx = mix(t, x, u);
      const w = z * (0.026 + 0.143 * u);
      for (const side of [-1, 1]) {
        const len = side * w * (0.65 + rand() * 0.53);
        const height = z * (0.05 + rand() * 0.045 + u * 0.035);
        c.moveTo(cx, cy - z * 0.05);
        c.lineTo(cx + len * 0.58, cy + height * 0.32);
        c.lineTo(cx + len * 0.5, cy + height * 0.14);
        c.lineTo(cx + len, cy + height);
        c.lineTo(cx + len * 0.42, cy + height * 0.68);
        c.lineTo(cx + len * 0.68, cy + height * 1.04);
        c.lineTo(cx, cy + height * 0.53);
        c.closePath();
      }
    }
    c.fill();
  }

  function mountain(c, layer, w, h, seedY, top, bottom, tree) {
    const grad = c.createLinearGradient(0, h * 0.45, 0, h * 0.71);
    grad.addColorStop(0, top);
    grad.addColorStop(1, bottom);
    c.fillStyle = grad;
    c.beginPath();
    c.moveTo(0, horizon);
    const p = [];
    for (let i = 0; i <= w + 2; i++) {
      const x = i / w;
      const edge = Math.pow(Math.abs(x - 0.5) * 2, 1.7);
      const height =
        layer[0] +
        edge * layer[1] +
        (fb(x * 9 + 29, seedY) - 0.48) * layer[2] +
        Math.abs(noise(x * 44, seedY + 1) - 0.5) * 0.012;
      const y = horizon - h * height;
      c.lineTo(i, y);
      p.push(y);
    }
    c.lineTo(w, horizon + 2);
    c.lineTo(0, horizon + 2);
    c.fill();
    if (tree) {
      for (let i = 0; i < w; ) {
        const z = tree * (0.25 + rand() * 0.8) * (0.05 + Math.pow(Math.abs((i / w - 0.5) * 2), 2));
        if (p[i] < horizon - 1) pine(c, i, p[i] + 2, z, grad);
        i += 1 + Math.floor(rand() * z * 0.18);
      }
    }
  }

  function slope(c, w, h, side, span, depth, base, trees, fill, offset) {
    const bw = w * span;
    const xy = (x) => (side === 1 ? x : w - x);
    const at = (t) => h * base - h * depth * Math.pow(1 - t, 1.5) * (1 + 0.45 * (fb(t * 7, offset) - 0.5));
    c.fillStyle = fill;
    c.beginPath();
    c.moveTo(xy(0), base * h);
    for (let j = 0; j <= bw; j++) c.lineTo(xy(j), at(j / bw));
    c.lineTo(xy(bw), base * h);
    c.closePath();
    c.fill();
    for (let j = 0; j < bw; ) {
      const t = j / bw;
      const z = trees * (0.08 + Math.pow(1 - t, 1.4)) * (0.16 + Math.pow(rand(), 2) * 0.95);
      pine(c, xy(j), at(t) + 1, z, fill);
      j += 0.7 + rand() * z * 0.095;
    }
  }

  function streak(c, x, y, len, angle, opacity) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    const g = c.createLinearGradient(-len, 0, 1, 0);
    g.addColorStop(0, '#e4e4ff00');
    g.addColorStop(0.7, '#c2c4ff45');
    g.addColorStop(1, '#fff8ff');
    c.globalAlpha = opacity;
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(-len, 0);
    c.lineTo(0, -0.94);
    c.lineTo(0, 1.1);
    c.fill();
    c.shadowColor = '#e9ddff';
    c.shadowBlur = 7;
    c.beginPath();
    c.arc(0, 0, 1.45, 0, 6.3);
    c.fill();
    c.restore();
  }

  function scenery() {
    const w = (sw = hero.clientWidth);
    const h = (sh = hero.clientHeight);
    if (w < 10 || h < 10) return;
    const mobile = w < 650;
    horizon = Math.round(h * (mobile ? 0.64 : 0.677));
    const dpr = Math.min(2, window.devicePixelRatio || 1, 2500 / w);
    land.width = Math.round(dpr * w);
    land.height = Math.round(dpr * h);
    air.width = Math.round(w);
    air.height = Math.round(h);
    const c = land.getContext('2d', { alpha: false });
    c.scale(dpr, dpr);
    seed = 187327;
    paintSky(c, w, h);
    const unit = Math.min(w / 1300, h / 800);
    streak(c, w * 0.14, h * 0.291, w * 0.108, 2.63, 0.89);
    streak(c, w * 0.213, h * 0.218, w * 0.048, 2.63, 0.53);
    streak(c, w * 0.926, h * 0.39, w * 0.053, 2.64, 0.48);
    stars = Array.from({ length: Math.floor((w * h) / 7100) }, () => [
      rand() * w,
      rand() * h * 0.66,
      rand() ** 3 * 3 + 1,
      rand() * 6,
      rand(),
    ]);
    const twinkles = mobile
      ? [
          [0.09, 0.18],
          [0.86, 0.37],
          [0.13, 0.395],
          [0.75, 0.14],
          [0.51, 0.43],
          [0.91, 0.62],
        ]
      : [
          [0.11, 0.379],
          [0.207, 0.315],
          [0.275, 0.207],
          [0.24, 0.477],
          [0.478, 0.435],
          [0.714, 0.167],
          [0.77, 0.393],
          [0.91, 0.49],
          [0.66, 0.354],
          [0.055, 0.227],
          [0.35, 0.39],
          [0.53, 0.62],
        ];
    twinkles.forEach(([x, y], i) =>
      stars.push([x * w, y * h, (6.5 + rand() * 8) * (mobile ? 0.73 : Math.max(0.75, unit)), i * 2, 1])
    );
    mountain(c, [0.061, 0.12, 0.21], w, h, 27.9, '#554287', '#c487bb', 0);
    mountain(c, [0.048, 0.145, 0.16], w, h, 35.2, '#37296d', '#895a9d', 0);
    mountain(c, [0.026, 0.108, 0.12], w, h, 13.9, '#2a2156', '#48336f', h * 0.034);
    mountain(c, [0.009, 0.073, 0.081], w, h, 79.3, '#171335', '#271f4c', h * 0.05);
    const width = mobile ? 0.3 : 0.33;
    slope(c, w, h, 1, width, 0.118, horizon / h, h * 0.147, '#100f30', 32);
    slope(c, w, h, -1, width * 0.93, 0.124, horizon / h, h * 0.125, '#12102e', 54);
    // Reflexo da linha de montanhas no lago, com ondulações horizontais.
    const mirror = document.createElement('canvas');
    mirror.width = land.width;
    mirror.height = Math.ceil(horizon * dpr);
    mirror.getContext('2d').drawImage(land, 0, 0);
    c.fillStyle = '#201844';
    c.fillRect(0, horizon, w, h - horizon);
    for (let y = 0; y < h - horizon; y++) {
      const u = y / (h - horizon);
      const shift = (rand() - 0.5) * (3 + u * 85) + (noise(y * 0.4, 2) - 0.5) * 22;
      const line = Math.max(0, horizon - y * 0.88 + (rand() - 0.5) * (4 + u * 30));
      c.globalAlpha = 0.85 - u * 0.73 + rand() * 0.11;
      c.drawImage(mirror, 0, Math.floor(line * dpr) - 1, mirror.width, Math.max(1, dpr), shift - 45, horizon + y, w + 90, 1.35);
    }
    c.globalAlpha = 1;
    const shade = c.createLinearGradient(0, horizon, 0, h);
    for (const [v, col] of [
      [0, '#49246020'],
      [0.19, '#281c61aa'],
      [0.51, '#0e0c31df'],
      [1, '#07081a'],
    ]) {
      shade.addColorStop(v, col);
    }
    c.fillStyle = shade;
    c.fillRect(0, horizon, w, h - horizon);
    for (let i = 0; i < w * 2.1; i++) {
      const x = rand() * w;
      const u = rand() ** 1.55;
      c.fillStyle = rand() < 0.55 ? '#140f39' : x < w * 0.5 ? '#bcaeff' : '#ffb4d5';
      c.globalAlpha = rand() * 0.26 * (1 - u);
      c.fillRect(x, horizon + u * (h - horizon), rand() * (10 + u * 80), 0.3 + rand() * (0.6 + u));
    }
    c.globalAlpha = 1;
    for (const side of [-1, 1]) {
      const cx = w * 0.5 + side * Math.min(0.158 * w, 0.22 * h);
      const cy = h * (mobile ? 0.658 : 0.715);
      c.save();
      c.translate(cx, cy);
      c.scale(1, 0.25);
      const radius = Math.min(0.18 * w, 0.29 * h);
      const bloom = c.createRadialGradient(0, 0, 0, 0, 0, radius);
      const color = side === -1 ? '#ad99ff' : '#ff94cc';
      bloom.addColorStop(0, color + '99');
      bloom.addColorStop(1, color + '00');
      c.fillStyle = bloom;
      c.fillRect(-radius, -radius, 2 * radius, 2 * radius);
      c.restore();
    }
    slope(c, w, h, 1, 0.218, 0.077, horizon / h + 0.052, h * 0.08, '#0a0923', 6);
    slope(c, w, h, -1, 0.18, 0.087, horizon / h + 0.041, h * 0.102, '#0a0923', 8);
    slope(c, w, h, -1, 0.235, 0.16, 0.99, h * 0.183, '#07081b', 11);
    slope(c, w, h, 1, 0.259, 0.155, 0.998, h * 0.205, '#07081b', 17);
    const fade = c.createLinearGradient(0, 0.77 * h, 0, h);
    fade.addColorStop(0, '#07081a00');
    fade.addColorStop(1, '#07081a');
    c.fillStyle = fade;
    c.fillRect(0, 0.77 * h, w, h * 0.23);
    dust = Array.from({ length: Math.floor(w * 0.063) }, () => [
      rand() * w,
      (0.48 + rand() * 0.37) * h,
      rand() * 1.8 + 0.5,
      rand() * 7,
    ]);
    ripples = Array.from({ length: Math.floor(w * 0.16) }, () => [
      rand() * w,
      rand() ** 2 * 0.157 * h,
      2 + rand() * 30,
      rand() * 6.28,
    ]);
    drawAir(0);
  }

  function drawAir(ms) {
    if (!sw || !sh) return;
    const t = ms / 1000;
    const c = air.getContext('2d');
    c.setTransform(air.width / sw, 0, 0, air.height / sh, 0, 0);
    c.clearRect(0, 0, sw, sh);
    for (const [x, y, r, phase, v] of stars) {
      const pulse = 0.5 + 0.5 * Math.sin(t * (0.78 + v) + phase);
      star(c, x, y, r * (0.7 + 0.35 * pulse), v > 0.6 ? '#ffe1ee' : '#dad5ff', 0.38 + 0.57 * pulse);
    }
    for (const [x, y, r, phase] of dust) {
      c.globalAlpha = 0.22 + 0.2 * Math.sin(t * 1.2 + phase);
      c.fillStyle = x > sw * 0.5 ? '#ffb9dd' : '#bdaaff';
      c.beginPath();
      c.arc(x + Math.sin(t * 0.55 + phase) * 9, y + Math.cos(phase + t * 0.65) * 10, r, 0, 6.3);
      c.fill();
    }
    for (const [x, y, r, phase] of ripples) {
      c.globalAlpha = (1 - y / (0.16 * sh)) * (0.15 + 0.14 * Math.sin(t * 1.4 + phase));
      c.fillStyle = x > sw * 0.5 ? '#ffbbcf' : '#c5b7ff';
      c.fillRect(x + Math.sin(t + phase) * 7, horizon + y, r, 0.85);
    }
    c.globalAlpha = 1;
    const run = (t + 4) % 9;
    if (run < 1.4) {
      const f = run / 1.4;
      streak(c, sw * (0.8 - 0.25 * f), sh * (0.032 + 0.24 * f), sw * 0.135, 2.63, Math.sin(f * Math.PI) * 0.9);
    }
  }

  let paintTimer = 0;
  const resizeObserver = new ResizeObserver(() => {
    if (hero.clientWidth === sw && hero.clientHeight === sh) return;
    clearTimeout(paintTimer);
    paintTimer = setTimeout(scenery, 115);
  });
  resizeObserver.observe(hero);

  scenery();

  return { scenery, drawAir, dispose: () => resizeObserver.disconnect() };
}
