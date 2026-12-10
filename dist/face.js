import { mountAccessories } from "./accessories.js";

// A geometria, a interação inicial e as molas partem do HTML web aprovado.
const neutral = [168,165,165,165,165,166,165,168,165,170,166,171,168,171,176,171,184,171,192,171,194,171,195,170,195,168,195,166,195,165,192,165,184,165,176,165,168,165];
const smile = [168,152,161,152,159,155,164,161,169,169,175,179,180,179,185,179,191,169,196,161,201,155,199,152,192,152,184,152,176,152,168,152,168,152,168,152,168,152];
const durations = { wink: 1.8, wave: 2.1, peace: 2.05, celebrate: 2.05, shy: 1.9, sleep: 2.8, cool: 3.35 };
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const mix = (from, to, t) => from + (to - from) * t;
const $ = (id) => document.getElementById(id);

export function mountFace(onFinish) {
  const left = $("leftEye");
  const right = $("rightEye");
  const mouth = $("mouth");
  const stars = $("stars");
  const accessories = mountAccessories($("accessories"));
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const onScreen = new Set();
  let frame = 0;
  let last = performance.now();
  let nextBlink = last + 4400;
  let kind = "neutral";
  let amount = 0;
  let velocity = 0;
  let time = 0;
  let hold = false;
  let paused = false;
  let speed = 1;

  function eye(element, x, y, w, h, r, angle) {
    element.setAttribute("x", x - w / 2);
    element.setAttribute("y", y - h / 2);
    element.setAttribute("width", w);
    element.setAttribute("height", h);
    element.setAttribute("rx", Math.min(r, h / 2));
    element.setAttribute("transform", "rotate(" + angle + " " + x + " " + y + ")");
  }

  function draw(now = performance.now()) {
    const k = clamp(amount, 0, 1);
    const blink = !motion.matches && kind === "neutral" && now >= nextBlink
      ? Math.sin(Math.PI * clamp((now - nextBlink) / 150, 0, 1)) : 0;
    const wink = kind === "wink" || kind === "cool" ? k : 0;
    const sleep = kind === "sleep" ? k : 0;
    const shy = kind === "shy" ? k : 0;
    const celebrate = kind === "celebrate" ? Math.sin(time * 11) * k * 6 : 0;
    const restingHeight = 100 * (1 - .94 * blink) - 88 * sleep - 16 * shy;
    eye(left, 121.5 + shy * 4, 87 + celebrate + shy * 5, 65, restingHeight, 22, 0);
    eye(right, 238.5 - shy * 4, mix(87, 85, wink) + celebrate + shy * 5, mix(65, 71, wink),
      mix(restingHeight, 17, wink), 22, mix(0, -25, wink));
    const smileAmount = Math.max(wink, kind === "celebrate" || kind === "peace" ? k * .82 : 0);
    const m = neutral.map((value, index) => mix(value, smile[index], smileAmount).toFixed(2));
    let path = "M" + m[0] + " " + m[1];
    for (let i = 2; i < m.length; i += 6) path += " C" + m.slice(i, i + 6).join(" ");
    mouth.setAttribute("d", path + " Z");
    const sparkle = ["wink", "peace", "celebrate", "cool"].includes(kind) ? k : 0;
    stars.setAttribute("opacity", sparkle);
    stars.setAttribute("transform", "translate(51 60) scale(" + Math.max(.01, sparkle) + ") translate(-51 -60)");
    accessories(kind, time, k);
  }

  function tick(now) {
    frame = 0;
    const dt = clamp((now - last) / 1000, 0, .032);
    last = now;
    if (!paused) {
      time += dt * speed;
      const duration = durations[kind] || 0;
      const target = duration && (hold || time < duration - .43) && (kind !== "cool" || time > .53) ? 1 : 0;
      velocity += (target - amount) * 95 * dt;
      velocity *= Math.exp(-14 * dt);
      amount += velocity * dt;
      if (Math.abs(target - amount) < .0005 && Math.abs(velocity) < .002) {
        amount = target;
        velocity = 0;
      }
      if (kind !== "neutral" && !hold && time >= duration && Math.abs(amount) <= .002) {
        kind = "neutral";
        nextBlink = now + 2100;
        onFinish();
      } else if (kind === "neutral" && now > nextBlink + 150) {
        nextBlink = now + 4200 + Math.random() * 1800;
      }
      draw(now);
    }
    schedule();
  }

  function schedule() {
    if (frame || document.hidden || motion.matches || !onScreen.size || paused) return;
    frame = requestAnimationFrame(tick);
  }

  function wake() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    last = performance.now();
    nextBlink = last + 3100;
    if (motion.matches) draw(last);
    else schedule();
  }

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) onScreen.add(entry.target);
      else onScreen.delete(entry.target);
    }
    wake();
  });
  observer.observe(document.querySelector(".face-stage"));
  observer.observe(document.querySelector(".studio-face"));
  document.addEventListener("visibilitychange", wake);
  motion.addEventListener("change", () => {
    if (motion.matches) {
      amount = kind === "neutral" ? 0 : 1;
      velocity = 0;
      if (kind === "cool") time = 1.45;
    }
    wake();
  });
  draw();

  return {
    play(expression, linger = false, newSpeed = 1) {
      kind = Object.hasOwn(durations, expression) ? expression : "neutral";
      paused = false;
      speed = newSpeed;
      time = motion.matches ? 1.45 : 0;
      hold = linger;
      if (motion.matches) amount = kind === "neutral" ? 0 : 1;
      draw();
      wake();
    },
    reset() {
      paused = false;
      if (kind === "cool") speed = Math.max(speed, 1.5);
      else time = durations[kind] || 0;
      hold = false;
      if (motion.matches) {
        kind = "neutral";
        amount = 0;
        velocity = 0;
      }
      draw();
      wake();
    },
    pause(value) {
      paused = value;
      wake();
    },
    setSpeed(value) { speed = value; },
    reduced() { return motion.matches; },
  };
}
