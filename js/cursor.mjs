/**
 * Cursor personalizado NIX & Amber.
 *
 * - Ativo apenas em dispositivos com mouse preciso (hover: hover + pointer: fine)
 *   e sem prefers-reduced-motion.
 * - Ponteiro SVG com latência zero + anel cósmico com inércia suave.
 * - Adapta cor e emblema ao passar sobre o NIX (lilás + ✦), Amber (rosa + ♥),
 *   botões/links (foco luminoso) e campos de texto (restaura cursor de texto nativo).
 * - Pausa automaticamente o loop rAF quando o ponteiro fica em repouso (0% CPU ocioso).
 * - Respeita <dialog open> (top-layer) restaurando o cursor SVG nativo via CSS.
 */

const TEXT_SELECTOR = 'input:not([type="range"]):not([type="checkbox"]):not([type="radio"]):not([type="color"]), textarea, [contenteditable="true"]';
const NIX_SELECTOR = '.pet.nix, [data-choose="nix"], [data-persona="ai"], .expr-slot-nix, .is-nix, #assistentes[data-who="nix"] .na-face';
const AMBER_SELECTOR = '.pet.amber, [data-choose="amber"], [data-persona="amber"], .expr-slot-amber, .is-amber, #assistentes[data-who="amber"] .na-face';
const INTERACTIVE_SELECTOR = 'a, button, summary, label, select, [role="button"], .expr-card, .duo-swatch, .duo-swatch-custom, .link-tile, .nix-scrollbar, .nix-scrollbar-thumb, input[type="range"], input[type="checkbox"], input[type="color"]';

export function mountCustomCursor() {
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!fine.matches || reduced.matches) return null;

  const layer = document.createElement('div');
  layer.className = 'nix-cursor';
  layer.setAttribute('aria-hidden', 'true');

  const ring = document.createElement('div');
  ring.className = 'nix-cursor-ring';
  const badge = document.createElement('span');
  badge.className = 'nix-cursor-badge';
  ring.appendChild(badge);

  const pointer = document.createElement('div');
  pointer.className = 'nix-cursor-pointer';
  pointer.innerHTML =
    '<svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true">' +
    '<defs><linearGradient id="nix-cur-grad" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0%" stop-color="#ffffff"/>' +
    '<stop offset="52%" stop-color="var(--cur-mid, #e2d2ff)"/>' +
    '<stop offset="100%" stop-color="var(--cur-end, #ffadc7)"/>' +
    '</linearGradient></defs>' +
    '<path d="M5.5 3.6 C5.5 2.5 6.7 1.9 7.6 2.6 L24.6 15.2 C25.6 15.9 25.1 17.5 23.9 17.6 L15.5 18.4 L11.4 25.8 C10.8 26.9 9.1 26.6 8.9 25.3 Z" ' +
    'fill="url(#nix-cur-grad)" stroke="#171030" stroke-width="1.8" stroke-linejoin="round"/>' +
    '<circle cx="11.2" cy="11.8" r="1.5" fill="#ffffff" opacity="0.92"/>' +
    '</svg>';

  layer.append(ring, pointer);
  document.body.appendChild(layer);
  document.body.classList.add('has-custom-cursor');

  let targetX = -100;
  let targetY = -100;
  let ringX = -100;
  let ringY = -100;
  let visible = false;
  let pressed = false;
  let mode = 'default'; // default | interactive | nix | amber | text
  let rafId = 0;
  let activeRipples = 0;

  function setMode(next) {
    if (mode === next) return;
    mode = next;
    layer.dataset.mode = next;
    if (next === 'nix') badge.textContent = '✦';
    else if (next === 'amber') badge.textContent = '♥';
    else badge.textContent = '';
    document.body.classList.toggle('cursor-native-text', next === 'text');
  }

  function detectMode(target) {
    if (!target || !(target instanceof Element)) return 'default';
    if (target.closest('dialog[open]')) return 'text';
    if (target.closest(TEXT_SELECTOR)) return 'text';
    if (target.closest(NIX_SELECTOR)) return 'nix';
    if (target.closest(AMBER_SELECTOR)) return 'amber';
    if (target.closest(INTERACTIVE_SELECTOR)) return 'interactive';
    return 'default';
  }

  function tick() {
    const dx = targetX - ringX;
    const dy = targetY - ringY;
    ringX += dx * 0.22;
    ringY += dy * 0.22;
    ring.style.transform = `translate3d(${ringX.toFixed(1)}px, ${ringY.toFixed(1)}px, 0)`;

    if (Math.hypot(dx, dy) > 0.35 && visible) {
      rafId = requestAnimationFrame(tick);
    } else {
      ringX = targetX;
      ringY = targetY;
      ring.style.transform = `translate3d(${ringX.toFixed(1)}px, ${ringY.toFixed(1)}px, 0)`;
      rafId = 0;
    }
  }

  function startLoop() {
    if (!rafId) rafId = requestAnimationFrame(tick);
  }

  function show() {
    if (!visible) {
      visible = true;
      ringX = targetX;
      ringY = targetY;
      layer.classList.add('is-visible');
    }
  }

  function hide() {
    visible = false;
    pressed = false;
    layer.classList.remove('is-visible', 'is-down');
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  function spawnRipple(x, y, currentMode) {
    if (activeRipples >= 4) return;
    activeRipples += 1;
    const wave = document.createElement('span');
    wave.className = 'nix-cursor-ripple';
    if (currentMode === 'amber') wave.dataset.tone = 'amber';
    else if (currentMode === 'nix') wave.dataset.tone = 'nix';
    wave.style.left = `${x}px`;
    wave.style.top = `${y}px`;
    document.body.appendChild(wave);
    const anim = wave.animate(
      [
        { transform: 'translate(-50%,-50%) scale(0.35)', opacity: 0.85 },
        { transform: 'translate(-50%,-50%) scale(1.9)', opacity: 0 },
      ],
      { duration: 420, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
    );
    anim.onfinish = () => {
      wave.remove();
      activeRipples = Math.max(0, activeRipples - 1);
    };
  }

  function onPointerMove(e) {
    if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') {
      hide();
      return;
    }
    targetX = e.clientX;
    targetY = e.clientY;
    pointer.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
    setMode(detectMode(e.target));
    show();
    startLoop();
  }

  function onPointerDown(e) {
    if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    targetX = e.clientX;
    targetY = e.clientY;
    pointer.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
    const nextMode = detectMode(e.target);
    setMode(nextMode);
    if (nextMode !== 'text') {
      pressed = true;
      layer.classList.add('is-down');
      spawnRipple(targetX, targetY, nextMode);
    }
  }

  function onPointerUp() {
    if (pressed) {
      pressed = false;
      layer.classList.remove('is-down');
    }
  }

  document.addEventListener('pointermove', onPointerMove, { passive: true });
  document.addEventListener('pointerdown', onPointerDown, { passive: true });
  window.addEventListener('pointerup', onPointerUp, { passive: true });
  document.addEventListener('pointerleave', hide);
  window.addEventListener('blur', hide);

  const onMediaChange = () => {
    if (!fine.matches || reduced.matches) {
      hide();
      document.body.classList.remove('has-custom-cursor', 'cursor-native-text');
      layer.hidden = true;
    } else {
      layer.hidden = false;
      document.body.classList.add('has-custom-cursor');
    }
  };
  fine.addEventListener('change', onMediaChange);
  reduced.addEventListener('change', onMediaChange);

  return {
    getState: () => ({ visible, mode, x: targetX, y: targetY }),
  };
}
