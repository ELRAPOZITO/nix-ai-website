/**
 * Camada visual e interativa do Hero (NIX & Amber).
 *
 * Mantém separação estrita entre:
 * 1. Camada visual do site: cenário cósmico, flutuação (.drift), perspectiva 3D (.body),
 *    partículas (burst), áudio procedural (tone/melody) e botão "Rever despertar".
 * 2. Camada facial oficial: duas instâncias independentes de createOfficialFaceController
 *    (amber-expressions.mjs + amber-art.mjs + NixOrganicFaceEngine) renderizadas dentro
 *    dos visores originais sem jamais deformar geometrias de olhos, delineado ou boca.
 */

import { createOfficialFaceController } from '../face/web-face-adapter.mjs';
import { createCosmicScenery } from './scenery.mjs';
import { createAmbientAudio } from './audio.mjs';

const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));

const NIX_CLICK_SEQUENCE = [
  { kind: 'expr', id: 'happy' },
  { kind: 'react', id: 'idea_spark' },
  { kind: 'react', id: 'curious_tilt' },
  { kind: 'expr', id: 'laughing' },
  { kind: 'react', id: 'celebrate_win' },
];

const AMBER_CLICK_SEQUENCE = [
  { kind: 'expr', id: 'happy' },
  { kind: 'expr', id: 'wink' },
  { kind: 'expr', id: 'shy' },
  { kind: 'react', id: 'affection_kawaii' },
  { kind: 'expr', id: 'laughing' },
];

export function mountHero({ onReactionChange } = {}) {
  const hero = document.querySelector('.hero');
  const land = document.querySelector('#land');
  const air = document.querySelector('#air');
  const particlesRoot = document.querySelector('#particles');
  const replayButton = document.querySelector('#replay');
  const audioButton = document.querySelector('#audio');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  if (!hero || !land || !air) return null;

  let visible = true;
  let frameId = 0;
  let lastTs = 0;
  let skyFrame = 0;
  const pointer = { x: 0, y: 0, active: false };
  let glanceTarget = { active: false, toward: -1, until: 0 };

  const sceneryApi = createCosmicScenery(hero, land, air);
  const audio = createAmbientAudio(audioButton, () => visible);

  const pets = Array.from(hero.querySelectorAll('.pet')).map((el, i) => {
    const persona = el.dataset.persona === 'amber' ? 'amber' : 'nix';
    const canvas = el.querySelector('.official-face-canvas');
    const controller = createOfficialFaceController(canvas, {
      persona,
      eyeScale: 1.0,
      glowIntensity: 0.78,
      maxDpr: 2,
      sleepModeEnabled: false,
      seed: persona === 'amber' ? 4099 : 1337,
    });
    return {
      el,
      i,
      persona,
      body: el.querySelector('.body'),
      controller,
      x: 0,
      y: 0,
      proximity: 0,
      wake: 0,
      joy: 0,
      awakeTriggered: false,
      clickIndex: 0,
      cue: 0,
      wakeTimer: 0,
      css: '',
    };
  });

  function gaze(e) {
    const bounds = hero.getBoundingClientRect();
    pointer.x = e.clientX - bounds.left;
    pointer.y = e.clientY - bounds.top;
    pointer.active = true;
  }

  hero.addEventListener('pointermove', gaze, { passive: true });
  hero.addEventListener('pointerdown', gaze, { passive: true });
  hero.addEventListener('pointerleave', () => {
    pointer.active = false;
  });
  hero.addEventListener('pointerup', (e) => {
    if (e.pointerType === 'touch') {
      window.setTimeout(() => {
        pointer.active = false;
      }, 900);
    }
  });
  window.addEventListener('blur', () => {
    pointer.active = false;
  });

  function burst(p) {
    if (!particlesRoot) return;
    const b = p.el.getBoundingClientRect();
    const h = hero.getBoundingClientRect();
    const glyphs = p.persona === 'amber' ? ['♥', '✦', '♥', '✦'] : ['✦', '✧', '✦'];
    for (let i = 0; i < 7; i++) {
      const particle = document.createElement('span');
      particle.className = 'pop';
      particle.textContent = glyphs[i % glyphs.length];
      const x = b.left - h.left + b.width * (0.17 + Math.random() * 0.66);
      const y = b.top - h.top + b.height * (0.21 + Math.random() * 0.3);
      const tint = p.persona === 'amber' ? (i % 2 === 0 ? '#ffaccf' : '#ffd8eb') : '#dfd3ff';
      particle.style.cssText = `left:${x}px;top:${y}px;--tint:${tint};font-size:${13 + Math.random() * 16}px`;
      particlesRoot.appendChild(particle);
      const v = (Math.random() - 0.5) * 160;
      const anim = particle.animate(
        [
          { transform: 'scale(.08)', opacity: 0 },
          { transform: `translate(${v * 0.5}px,-48px) scale(1.1)`, opacity: 1, offset: 0.32 },
          { transform: `translate(${v}px,-135px) scale(.52) rotate(23deg)`, opacity: 0 },
        ],
        { duration: 950 + Math.random() * 450, easing: 'ease-out' }
      );
      anim.onfinish = () => particle.remove();
    }
  }

  function rest() {
    const now = performance.now();
    const isReduced = reduced.matches;
    glanceTarget = { active: false, toward: -1, until: 0 };

    pets.forEach((p) => {
      clearTimeout(p.cue);
      clearTimeout(p.wakeTimer);
      p.joy = 0;
      p.x = 0;
      p.y = 0;
      p.proximity = 0;
      p.controller.setReducedMotion(isReduced);
      p.controller.setGaze(0, 0);

      const delay = 720 + p.i * 620;
      if (isReduced) {
        p.wake = now - 1400;
        p.awakeTriggered = true;
        p.el.classList.remove('sleep');
        p.body.style.transform = 'none';
        p.css = 'none';
        p.controller.resetToNeutral();
        p.controller.warmup(0.2, true);
      } else {
        p.wake = now + delay;
        p.awakeTriggered = false;
        p.el.classList.add('sleep');
        // Começam dormindo usando a expressão oficial 'sleepy' do motor (pose fechada desde o quadro 0)
        p.controller.setExpression('sleepy');
        p.controller.warmup(0.05, true);
        p.cue = window.setTimeout(() => {
          audio.tone(p.i ? 659 : 440, 0.5);
          audio.tone(p.i ? 880 : 554, 0.66, 0.115);
        }, delay);
      }
    });
    resume();
  }

  function track(p, now, dtMs) {
    const dtSec = dtMs / 1000;
    const d = now - p.wake;
    const open = clamp((d - 80) / 620);

    // Despertar sequencial comandado via eventos do motor facial oficial
    if (!p.awakeTriggered && d >= 0) {
      p.awakeTriggered = true;
      p.el.classList.remove('sleep');
      p.controller.setExpression('neutral');
      p.wakeTimer = window.setTimeout(() => {
        p.controller.triggerBlink();
      }, 650);
    }

    const bounds = p.el.getBoundingClientRect();
    const root = hero.getBoundingClientRect();
    const cx = bounds.left + bounds.width * 0.5 - root.left;
    const cy = bounds.top + bounds.height * 0.55 - root.top;
    const dx = pointer.x - cx;
    const dy = pointer.y - cy;
    const dist = Math.hypot(dx, dy);
    const scale = Math.max(bounds.width * 0.64, dist);

    let tx = pointer.active ? dx / scale : 0;
    let ty = pointer.active ? dy / scale : 0;

    // Quando o outro personagem recebe clique, este olha brevemente para o parceiro
    if (glanceTarget.active && now < glanceTarget.until && glanceTarget.toward !== p.i) {
      tx = p.i === 0 ? 0.68 : -0.68;
      ty = -0.06;
    }

    const smooth = 1 - Math.exp(-dtMs / (p.i === 0 ? 105 : 130));
    p.x += (open * tx - p.x) * smooth;
    p.y += (open * ty - p.y) * smooth;

    const targetProx = pointer.active ? clamp(1 - dist / (bounds.width * 1.65), 0, 1) * open : 0;
    p.proximity += (targetProx - p.proximity) * smooth;

    const bounce = d < 0 ? 0 : Math.sin(clamp(d / 870) * Math.PI) * 0.115;
    const sleep = 0.086 * (1 - open);
    const joy = p.joy ? clamp((now - p.joy) / 930) : 1;
    const lift = Math.sin(joy * Math.PI) * 0.145;
    const tilt = Math.sin(joy * Math.PI * 2) * 9;
    const proxBoost = p.proximity * 0.032;

    const css =
      `translate3d(${(p.x * 2.6).toFixed(2)}%,${((sleep - bounce - lift) * 100 + p.y * 2.8).toFixed(2)}%,0) ` +
      `rotateY(${(p.x * 13).toFixed(1)}deg) ` +
      `rotateX(${(-p.y * 10).toFixed(1)}deg) ` +
      `rotateZ(${(p.x * 3 + tilt + sleep * (p.i ? 75 : -75)).toFixed(2)}deg) ` +
      `scale(${(1 - sleep * 0.5 + lift * 0.4 + proxBoost).toFixed(3)})`;

    if (css !== p.css) {
      p.body.style.transform = css;
      p.css = css;
    }

    // Camada de controle externa: desloca o conjunto facial inteiro dentro do visor sem deformar olhos/boca
    p.controller.setGaze(p.x * 16, p.y * 11 + (1 - open) * 5);
    p.controller.stepAndRender(dtSec, false);
  }

  pets.forEach((p) => {
    p.el.addEventListener('click', () => {
      clearTimeout(p.cue);
      clearTimeout(p.wakeTimer);
      p.wake = performance.now() - 1500;
      p.awakeTriggered = true;
      p.el.classList.remove('sleep');
      p.joy = performance.now();

      const seq = p.persona === 'amber' ? AMBER_CLICK_SEQUENCE : NIX_CLICK_SEQUENCE;
      const item = seq[p.clickIndex % seq.length];
      p.clickIndex += 1;

      if (item.kind === 'expr') {
        p.controller.setExpression(item.id, { preview: true });
      } else {
        p.controller.setReaction(item.id, { duration: 2.9, intensity: 0.9 });
      }

      if (reduced.matches) {
        p.controller.warmup(0.25, true);
        clearTimeout(p.wakeTimer);
        p.wakeTimer = window.setTimeout(() => {
          p.controller.resetToNeutral();
          p.controller.warmup(0.15, true);
        }, 1200);
      } else {
        burst(p);
      }

      // Parceiro olha para quem recebeu carinho/clique
      glanceTarget = { active: true, toward: p.i, until: performance.now() + 1850 };

      const f = p.persona === 'amber' ? 660 : 493.88;
      audio.tone(f, 0.35);
      audio.tone(f * 1.25, 0.46, 0.085);
      audio.tone(f * 1.5, 0.5, 0.19);
      onReactionChange?.(p.persona, item.id);
    });
  });

  function tick(t) {
    frameId = 0;
    if (!visible || document.hidden || reduced.matches) return;
    const dt = clamp(t - lastTs, 1, 60);
    lastTs = t;
    pets.forEach((p) => track(p, t, dt));
    if (t - skyFrame > 42) {
      sceneryApi.drawAir(t);
      skyFrame = t;
    }
    resume();
  }

  function resume() {
    if (!frameId && visible && !document.hidden && !reduced.matches) {
      lastTs = performance.now();
      frameId = requestAnimationFrame(tick);
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) resume();
  });

  const io = new IntersectionObserver((entries) => {
    visible = entries[0]?.isIntersecting ?? true;
    if (visible) resume();
  });
  io.observe(hero);

  reduced.addEventListener('change', () => {
    pets.forEach((p) => {
      p.css = '';
    });
    rest();
  });

  replayButton?.addEventListener('click', () => {
    if (reduced.matches) {
      pets.forEach((p) => {
        p.controller.setExpression(p.persona === 'amber' ? 'wink' : 'happy', { preview: true });
        p.controller.warmup(0.25, true);
        clearTimeout(p.wakeTimer);
        p.wakeTimer = window.setTimeout(() => {
          p.controller.resetToNeutral();
          p.controller.warmup(0.15, true);
        }, 1200);
      });
      audio.tone(494);
      audio.tone(660, 0.5, 0.15);
    } else {
      rest();
      replayButton
        .querySelector('svg')
        ?.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-360deg)' }], {
          duration: 650,
          easing: 'ease-out',
        });
    }
  });

  rest();

  return {
    pets,
    audio,
    replay: rest,
    setPointerInactive: () => {
      pointer.active = false;
    },
    getControllers: () => ({
      nix: pets[0]?.controller,
      amber: pets[1]?.controller,
    }),
  };
}
