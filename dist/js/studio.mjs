/**
 * Expression Studio — Galeria interativa com os motores faciais oficiais do NIX e da Amber.
 *
 * Regras rigorosas aplicadas:
 * - Somente rostos minimalistas originais (sem carcaças ou corpos).
 * - Cada rosto (NIX e Amber em cada cartão) possui instância totalmente independente
 *   de createAmberExpressionPlayer() + NixOrganicFaceEngine (nenhum estado global compartilhado).
 * - Interações: hover reproduz, mouseleave volta ao neutro, clique repete, toque ativa no celular,
 *   teclado (Enter/Space/Escape) controla com acessibilidade.
 * - Performance: loop rAF único, pausa automática fora do viewport (IntersectionObserver),
 *   pausa em aba oculta (visibilitychange), DPR limitado e suporte a prefers-reduced-motion.
 */

import {
  classifyMicroReaction,
  createOfficialFaceController,
} from '../face/web-face-adapter.mjs';
import {
  ALL_STUDIO_CARDS,
  OFFICIAL_EXPRESSION_CARDS,
  OFFICIAL_ORGANIC_CARDS,
  OFFICIAL_REACTION_CARDS,
} from '../face/catalog.mjs';

const MICRO_SAMPLES = {
  'pt-BR': [
    { label: 'Pesquisar na web', text: 'Pesquisar na internet sobre motores locais' },
    { label: 'Arquivo 120 GB', text: 'Esse modelo gigante tem 120 GB, vai lotar o SSD!' },
    { label: 'Terror / susto', text: 'Que susto de terror, parecia um fantasma!' },
    { label: 'Bug / erro', text: 'Deu erro crítico e travou com um bug' },
    { label: 'Ideia brilhante', text: 'Tive uma ideia genial para o projeto!' },
    { label: 'Carinho kawaii', text: 'Obrigado pelo carinho, você é incrível!' },
    { label: 'Comemorar', text: 'Conseguimos! Passou 100%, parabéns!' },
    { label: 'Foco em código', text: 'Vamos programar em TypeScript e compilar o build' },
  ],
  en: [
    { label: 'Web search', text: 'https://github.com search the web' },
    { label: '120 GB file', text: '120 GB gigante download' },
    { label: 'Horror scare', text: 'Horror jumpscare ghost! 😱' },
    { label: 'Bug / crash', text: 'Critical crash bug exception ❌' },
    { label: 'Bright idea', text: 'Eureka! 💡✨' },
    { label: 'Kawaii affection', text: 'Kawaii ❤️🥰' },
    { label: 'Celebrate win', text: '100% 🎉🏆' },
    { label: 'Coding focus', text: 'function build() => typescript' },
  ],
};

function activateSpec(controller, cardSpec) {
  if (cardSpec.kind === 'expression') {
    controller.setExpression(cardSpec.id, { preview: false });
  } else if (cardSpec.kind === 'reaction') {
    controller.setReaction(cardSpec.id, { duration: 10, intensity: 0.9 });
  } else if (cardSpec.kind === 'organic_activity') {
    controller.setOrganicActivity(cardSpec.id);
  } else if (cardSpec.kind === 'organic_sleep') {
    controller.setOrganicSleep(cardSpec.id);
  } else if (cardSpec.kind === 'organic_kawaii') {
    controller.playOrganicKawaii(cardSpec.id, true);
  }
}

export function mountExpressionStudio({ getLocale = () => 'pt-BR' } = {}) {
  const section = document.querySelector('#expression-studio');
  const grid = document.querySelector('#studio-grid');
  const filterButtons = Array.from(document.querySelectorAll('[data-studio-filter]'));
  const liveNixCanvas = document.querySelector('#studio-live-nix');
  const liveAmberCanvas = document.querySelector('#studio-live-amber');
  const microInput = document.querySelector('#micro-ai-input');
  const microSamplesRoot = document.querySelector('#micro-ai-samples');
  const microOutput = document.querySelector('#micro-ai-output');
  const microReset = document.querySelector('#micro-ai-reset');

  if (!section || !grid) return null;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let currentFilter = 'expressions';
  let frameId = 0;
  let lastTs = 0;
  let liveVisible = false;
  const visibleEntries = new Set();

  // Instâncias independentes da bancada Micro-IA ao vivo
  let livePair = null;
  if (liveNixCanvas && liveAmberCanvas) {
    livePair = {
      nix: createOfficialFaceController(liveNixCanvas, {
        persona: 'nix',
        eyeScale: 1.0,
        glowIntensity: 0.78,
        maxDpr: 2,
        seed: 7001,
      }),
      amber: createOfficialFaceController(liveAmberCanvas, {
        persona: 'amber',
        eyeScale: 1.0,
        glowIntensity: 0.78,
        maxDpr: 2,
        seed: 7009,
      }),
      resetTimer: 0,
      lastDraw: 0,
      active: false,
    };
    livePair.nix.setReducedMotion(reduced.matches);
    livePair.amber.setReducedMotion(reduced.matches);
    livePair.nix.warmup(0.25, reduced.matches);
    livePair.amber.warmup(0.25, reduced.matches);
  }

  // Cria os 34 cartões oficiais — cada rosto com instância própria do motor oficial
  const entries = ALL_STUDIO_CARDS.map((spec, index) => {
    const card = document.createElement('article');
    card.className = 'expr-card';
    card.dataset.category = spec.category;
    card.dataset.key = spec.key;
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.setAttribute('aria-pressed', 'false');

    const stage = document.createElement('div');
    stage.className = 'expr-pair';

    const makeSlot = (persona, tagText) => {
      const slot = document.createElement('div');
      slot.className = `expr-slot expr-slot-${persona}`;
      const canvas = document.createElement('canvas');
      canvas.className = 'expr-canvas';
      canvas.width = 240;
      canvas.height = 160;
      canvas.setAttribute('aria-hidden', 'true');
      const tag = document.createElement('span');
      tag.className = 'expr-tag';
      tag.textContent = tagText;
      slot.append(canvas, tag);
      return { slot, canvas };
    };

    const nixSlot = makeSlot('nix', 'NIX');
    const amberSlot = makeSlot('amber', 'Amber');
    stage.append(nixSlot.slot, amberSlot.slot);

    const meta = document.createElement('div');
    meta.className = 'expr-meta';
    const head = document.createElement('div');
    head.className = 'expr-head';
    const title = document.createElement('h3');
    title.className = 'expr-title';
    const badge = document.createElement('code');
    badge.className = 'expr-id';
    badge.textContent = spec.badge;
    head.append(title, badge);
    const note = document.createElement('p');
    note.className = 'expr-note';
    const stateHint = document.createElement('span');
    stateHint.className = 'expr-state';
    meta.append(head, note, stateHint);

    card.append(stage, meta);
    grid.appendChild(card);

    const nix = createOfficialFaceController(nixSlot.canvas, {
      persona: 'nix',
      eyeScale: 1.0,
      glowIntensity: 0.72,
      maxDpr: 1.75,
      seed: 2000 + index * 37,
    });
    const amber = createOfficialFaceController(amberSlot.canvas, {
      persona: 'amber',
      eyeScale: 1.0,
      glowIntensity: 0.72,
      maxDpr: 1.75,
      seed: 5000 + index * 53,
    });
    nix.setReducedMotion(reduced.matches);
    amber.setReducedMotion(reduced.matches);

    const entry = {
      spec,
      card,
      title,
      note,
      stateHint,
      nix,
      amber,
      active: false,
      inView: false,
      initialized: false,
      lastIdleDraw: 0,
      touchTimer: 0,
    };

    function play(fromTouch = false) {
      clearTimeout(entry.touchTimer);
      entry.active = true;
      card.classList.add('is-active');
      card.setAttribute('aria-pressed', 'true');
      activateSpec(nix, spec);
      activateSpec(amber, spec);
      updateEntryText(entry);
      if (reduced.matches) {
        const warm = spec.kind === 'organic_kawaii' ? 1.0 : 0.45;
        nix.warmup(warm, true);
        amber.warmup(warm, true);
      } else {
        ensureLoop();
      }
      if (fromTouch) {
        entry.touchTimer = window.setTimeout(() => {
          stop();
        }, 3400);
      }
    }

    function stop() {
      clearTimeout(entry.touchTimer);
      if (!entry.active) return;
      entry.active = false;
      card.classList.remove('is-active');
      card.setAttribute('aria-pressed', 'false');
      nix.resetToNeutral();
      amber.resetToNeutral();
      updateEntryText(entry);
      if (reduced.matches) {
        nix.warmup(0.15, true);
        amber.warmup(0.15, true);
      } else {
        ensureLoop();
      }
    }

    card.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'touch') return;
      play(false);
    });
    card.addEventListener('pointerleave', (e) => {
      if (e.pointerType === 'touch') return;
      stop();
    });
    card.addEventListener('click', (e) => {
      const isTouch = e.pointerType === 'touch' || window.matchMedia('(pointer: coarse)').matches;
      // Reproduz novamente desde o início
      nix.resetToNeutral();
      amber.resetToNeutral();
      play(isTouch);
    });
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        nix.resetToNeutral();
        amber.resetToNeutral();
        play(false);
      } else if (e.key === 'Escape') {
        stop();
      }
    });
    card.addEventListener('blur', () => {
      stop();
    });

    entry.play = play;
    entry.stop = stop;
    return entry;
  });

  function updateEntryText(entry) {
    const lang = getLocale();
    const isEn = lang === 'en';
    entry.title.textContent = isEn ? entry.spec.titleEn : entry.spec.titlePt;
    entry.note.textContent = isEn ? entry.spec.noteEn : entry.spec.notePt;
    entry.card.setAttribute(
      'aria-label',
      `${entry.title.textContent} (${entry.spec.badge}) — ${isEn ? 'Play official expression on NIX and Amber' : 'Reproduzir expressão oficial no NIX e na Amber'}`
    );
    entry.stateHint.textContent = entry.active
      ? isEn ? 'Playing · click to replay' : 'Reproduzindo · clique para repetir'
      : isEn ? 'Neutral · hover or tap' : 'Neutro · passe o mouse ou toque';
  }

  function applyFilter(nextFilter) {
    currentFilter = nextFilter;
    filterButtons.forEach((btn) => {
      const selected = btn.dataset.studioFilter === currentFilter;
      btn.setAttribute('aria-pressed', String(selected));
      btn.classList.toggle('is-selected', selected);
    });
    entries.forEach((entry) => {
      const show = currentFilter === 'all' || entry.spec.category === currentFilter;
      entry.card.hidden = !show;
      if (!show) {
        entry.stop();
        visibleEntries.delete(entry);
        entry.inView = false;
      } else if (entry.inView) {
        visibleEntries.add(entry);
      }
    });
    // Garante desenho inicial dos cartões recém-exibidos
    requestAnimationFrame(() => {
      entries.forEach((entry) => {
        if (!entry.card.hidden && !entry.initialized) {
          entry.initialized = true;
          entry.nix.warmup(0.2, reduced.matches);
          entry.amber.warmup(0.2, reduced.matches);
        }
      });
      ensureLoop();
    });
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => applyFilter(btn.dataset.studioFilter));
  });

  // Atualiza contadores oficiais nos botões de categoria
  const counts = {
    expressions: OFFICIAL_EXPRESSION_CARDS.length,
    reactions: OFFICIAL_REACTION_CARDS.length,
    organic: OFFICIAL_ORGANIC_CARDS.length,
    all: ALL_STUDIO_CARDS.length,
  };
  filterButtons.forEach((btn) => {
    const countEl = btn.querySelector('.filter-count');
    if (countEl && Object.hasOwn(counts, btn.dataset.studioFilter)) {
      countEl.textContent = String(counts[btn.dataset.studioFilter]);
    }
  });

  // Bancada Micro-IA local embutida (amber-micro-ai.mjs)
  function triggerMicroSample(rawText) {
    if (!livePair) return;
    const isEn = getLocale() === 'en';
    const text = String(rawText ?? '').trim();
    clearTimeout(livePair.resetTimer);
    if (!text) {
      livePair.nix.resetToNeutral();
      livePair.amber.resetToNeutral();
      livePair.active = false;
      if (microOutput) {
        microOutput.textContent = isEn
          ? 'Built-in Micro-IA idle (< 15 KB, < 1 ms, 100% local in your browser).'
          : 'Micro-IA embutida em repouso (< 15 KB, < 1 ms, 100% local no navegador).';
      }
      if (reduced.matches) {
        livePair.nix.warmup(0.15, true);
        livePair.amber.warmup(0.15, true);
      }
      return;
    }

    const t0 = performance.now();
    const resAmber = classifyMicroReaction({ text, mode: 'amber' });
    const resNix = classifyMicroReaction({ text, mode: 'ai' });
    const elapsedMs = Math.max(0.05, performance.now() - t0).toFixed(2);

    if (!resAmber) {
      livePair.nix.resetToNeutral();
      livePair.amber.resetToNeutral();
      livePair.active = false;
      if (microOutput) {
        microOutput.textContent = isEn
          ? `Neutral (${elapsedMs} ms) — try mentioning a bug, web search, 120 GB, horror, idea or thanks!`
          : `Neutro (${elapsedMs} ms) — tente citar bug, pesquisa web, 120 GB, terror, ideia ou carinho!`;
      }
      return;
    }

    livePair.active = true;
    livePair.nix.setReaction(resAmber.id, { duration: resAmber.duration, intensity: resAmber.intensity });
    livePair.amber.setReaction(resAmber.id, { duration: resAmber.duration, intensity: resAmber.intensity });
    if (microOutput) {
      microOutput.textContent = isEn
        ? `Micro-IA → ${resAmber.id} (${Math.round(resAmber.confidence * 100)}% · ${elapsedMs} ms) · Amber: "${resAmber.caption}" · NIX: "${resNix?.caption ?? ''}"`
        : `Micro-IA → ${resAmber.label} [${resAmber.id}] (${Math.round(resAmber.confidence * 100)}% · ${elapsedMs} ms) · Amber: "${resAmber.caption}" · NIX: "${resNix?.caption ?? ''}"`;
    }
    if (reduced.matches) {
      livePair.nix.warmup(0.45, true);
      livePair.amber.warmup(0.45, true);
    } else {
      ensureLoop();
    }
    livePair.resetTimer = window.setTimeout(() => {
      livePair.active = false;
    }, Math.round(resAmber.duration * 1000) + 120);
  }

  let debounceTimer = 0;
  microInput?.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    debounceTimer = window.setTimeout(() => triggerMicroSample(microInput.value), 180);
  });
  microReset?.addEventListener('click', () => {
    if (microInput) microInput.value = '';
    triggerMicroSample('');
  });

  function renderMicroSamples() {
    if (!microSamplesRoot) return;
    const lang = getLocale() === 'en' ? 'en' : 'pt-BR';
    microSamplesRoot.replaceChildren(
      ...MICRO_SAMPLES[lang].map((item) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'sample-chip';
        btn.textContent = item.label;
        btn.addEventListener('click', () => {
          if (microInput) microInput.value = item.text;
          triggerMicroSample(item.text);
        });
        return btn;
      })
    );
  }

  // Observa visibilidade individual dos cartões e da bancada ao vivo (pausa 100% fora do viewport)
  const cardObserver = new IntersectionObserver(
    (ioEntries) => {
      for (const rec of ioEntries) {
        const entry = entries.find((item) => item.card === rec.target);
        if (!entry) continue;
        entry.inView = rec.isIntersecting && !entry.card.hidden;
        if (entry.inView) {
          visibleEntries.add(entry);
          if (!entry.initialized) {
            entry.initialized = true;
            entry.nix.warmup(0.2, reduced.matches);
            entry.amber.warmup(0.2, reduced.matches);
          }
        } else {
          visibleEntries.delete(entry);
        }
      }
      ensureLoop();
    },
    { rootMargin: '80px 0px' }
  );
  entries.forEach((entry) => cardObserver.observe(entry.card));

  if (liveNixCanvas) {
    const liveStage = liveNixCanvas.closest('.micro-live-box') || liveNixCanvas;
    new IntersectionObserver(
      (ioEntries) => {
        liveVisible = ioEntries[0]?.isIntersecting ?? false;
        if (liveVisible) ensureLoop();
      },
      { rootMargin: '80px 0px' }
    ).observe(liveStage);
  }

  function tick(ts) {
    frameId = 0;
    if (document.hidden || reduced.matches) return;
    if (!liveVisible && visibleEntries.size === 0) return;

    const dtSec = Math.min(0.06, Math.max(0.004, (ts - lastTs) / 1000));
    lastTs = ts;

    if (livePair && liveVisible) {
      if (livePair.active || ts - livePair.lastDraw >= 32) {
        const stepDt = livePair.active ? dtSec : Math.min(0.06, (ts - livePair.lastDraw) / 1000 || dtSec);
        livePair.nix.stepAndRender(stepDt, false);
        livePair.amber.stepAndRender(stepDt, false);
        livePair.lastDraw = ts;
      }
    }

    for (const entry of visibleEntries) {
      if (entry.card.hidden) continue;
      if (entry.active) {
        entry.nix.stepAndRender(dtSec, false);
        entry.amber.stepAndRender(dtSec, false);
        entry.lastIdleDraw = ts;
      } else if (ts - entry.lastIdleDraw >= 45) {
        const idleDt = entry.lastIdleDraw ? Math.min(0.06, (ts - entry.lastIdleDraw) / 1000) : dtSec;
        entry.nix.stepAndRender(idleDt, false);
        entry.amber.stepAndRender(idleDt, false);
        entry.lastIdleDraw = ts;
      }
    }

    ensureLoop();
  }

  function ensureLoop() {
    if (frameId || document.hidden || reduced.matches) return;
    if (!liveVisible && visibleEntries.size === 0) return;
    lastTs = performance.now();
    frameId = requestAnimationFrame(tick);
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) ensureLoop();
  });

  reduced.addEventListener('change', () => {
    const isReduced = reduced.matches;
    if (livePair) {
      livePair.nix.setReducedMotion(isReduced);
      livePair.amber.setReducedMotion(isReduced);
      if (isReduced) {
        livePair.nix.warmup(0.2, true);
        livePair.amber.warmup(0.2, true);
      }
    }
    entries.forEach((entry) => {
      entry.nix.setReducedMotion(isReduced);
      entry.amber.setReducedMotion(isReduced);
      if (isReduced && entry.initialized) {
        entry.nix.warmup(0.2, true);
        entry.amber.warmup(0.2, true);
      }
    });
    ensureLoop();
  });

  function updateLocale() {
    entries.forEach(updateEntryText);
    renderMicroSamples();
    if (!livePair?.active && microOutput && !microInput?.value.trim()) {
      microOutput.textContent =
        getLocale() === 'en'
          ? 'Built-in Micro-IA idle (< 15 KB, < 1 ms, 100% local in your browser).'
          : 'Micro-IA embutida em repouso (< 15 KB, < 1 ms, 100% local no navegador).';
    }
  }

  applyFilter('expressions');
  updateLocale();

  return {
    entries,
    livePair,
    applyFilter,
    updateLocale,
    triggerMicroSample,
  };
}
