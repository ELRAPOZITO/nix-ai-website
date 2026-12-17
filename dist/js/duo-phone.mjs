/**
 * Celular interativo da seção "Conheça a dupla" (#assistentes / #nix-welcome).
 *
 * Combina a interface interativa do protótipo Android (NIX Amber · Android)
 * com duas instâncias independentes dos motores faciais oficiais do aplicativo
 * (createOfficialFaceController: amber-expressions.mjs + amber-art.mjs + NixOrganicFaceEngine).
 *
 * Padrão inicial: Amber com olhos rosa pastel e fundo translúcido luminoso rosa (#f384ac),
 * com personalização completa de cor dos olhos, cor da luz ambiente, modo Luz/Seda,
 * brilho, tamanho do rosto e orientação Retrato/Paisagem para AMBOS (Amber e NIX).
 */

import { createOfficialFaceController, EYE_COLOR_PRESETS } from '../face/web-face-adapter.mjs';

const EYE_PRESET_HEX = {
  rose: '#ffadc7',
  lilac: '#ceaef6',
  gold: '#ffe774',
  blue: '#7ec4ff',
  mint: '#7be3ca',
};

const POSE_TO_OFFICIAL = {
  neutra: { kind: 'expr', id: 'neutral' },
  feliz: { kind: 'expr', id: 'happy' },
  piscada: { kind: 'expr', id: 'wink' },
  timida: { kind: 'expr', id: 'shy' },
  risada: { kind: 'expr', id: 'laughing' },
  curiosa: { kind: 'react', id: 'curious_tilt' },
};

const POSE_ORDER = Object.keys(POSE_TO_OFFICIAL);

const TEXTS = {
  'pt-BR': {
    titles: {
      engine: 'Inteligência',
      chat: 'Conversa',
      settings: 'Configurações',
      agenda: 'Agenda de hoje',
      house: 'Minha casa',
      faces: 'Expressões',
    },
    poses: {
      amber: {
        neutra: 'Vamos cuidar do seu dia?',
        feliz: 'Que bom te ver!',
        piscada: 'Pode deixar comigo.',
        timida: 'Ah, que carinho!',
        risada: 'Essa foi boa!',
        curiosa: 'Me conta mais?',
      },
      ai: {
        neutra: 'Pronto pra conversar.',
        feliz: 'Tudo pronto por aqui!',
        piscada: 'Pode deixar comigo.',
        timida: 'Opa, valeu pelo carinho!',
        risada: 'Essa foi boa!',
        curiosa: 'Interessante… me conta mais?',
      },
    },
    chooseGreeting: 'Seu assistente',
    chooseIntro: 'Escolha seu assistente. Cada um tem seu visual, cores e jeito de conversar.',
    continueWith: (classic) => (classic ? 'Continuar com o NIX' : 'Continuar com a Amber'),
    placeholder: (classic) => (classic ? 'Mensagem para o NIX' : 'Mensagem para a Amber'),
    mineSample: (name) => `${name}, o que tenho hoje?`,
    on: 'Ligada',
    off: 'Desligada',
    replyAgenda: 'Na agenda de exemplo, a revisão do projeto começa às 16h.',
    replyColor: 'Você pode trocar a cor dos meus olhos e da luz de fundo aqui ao lado ou em Configurações!',
    replyDefault: (name) => `Oi! Aqui você está testando o visual interativo do app com ${name}.`,
    wallLight: 'Luz',
    wallSilk: 'Seda',
    portrait: 'Retrato',
    landscape: 'Paisagem',
  },
  en: {
    titles: {
      engine: 'Intelligence',
      chat: 'Chat',
      settings: 'Settings',
      agenda: "Today's schedule",
      house: 'Smart home',
      faces: 'Expressions',
    },
    poses: {
      amber: {
        neutra: 'Ready to take care of your day?',
        feliz: 'So good to see you!',
        piscada: 'Leave it to me.',
        timida: 'Aww, how sweet!',
        risada: 'Haha, that was great!',
        curiosa: 'Tell me more?',
      },
      ai: {
        neutra: 'Ready to talk.',
        feliz: 'All set over here!',
        piscada: 'Got it covered.',
        timida: 'Hey, thanks!',
        risada: 'Good one!',
        curiosa: 'Interesting… tell me more?',
      },
    },
    chooseGreeting: 'Your companion',
    chooseIntro: 'Pick your assistant. Each has their own look, colors and personality.',
    continueWith: (classic) => (classic ? 'Continue with NIX' : 'Continue with Amber'),
    placeholder: (classic) => (classic ? 'Message NIX' : 'Message Amber'),
    mineSample: (name) => `${name}, what is on my schedule today?`,
    on: 'On',
    off: 'Off',
    replyAgenda: 'In this sample schedule, the project review starts at 4:00 PM.',
    replyColor: 'You can customize my eye colors and ambient light right here or inside Settings!',
    replyDefault: (name) => `Hi! You are trying the live interactive Android preview with ${name}.`,
    wallLight: 'Glow',
    wallSilk: 'Silk',
    portrait: 'Portrait',
    landscape: 'Landscape',
  },
};

function hexToRgbTriplet(hex) {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) return null;
  const r = Number.parseInt(hex.slice(1, 3), 16);
  const g = Number.parseInt(hex.slice(3, 5), 16);
  const b = Number.parseInt(hex.slice(5, 7), 16);
  return `${r} ${g} ${b}`;
}

export function mountDuoPhone({ getLocale = () => 'pt-BR', onPersonaSync } = {}) {
  const explore = document.querySelector('#assistentes');
  const root = document.querySelector('#nix-welcome');
  if (!explore || !root) return null;

  const q = (s) => root.querySelector(s);
  const all = (s) => Array.from(root.querySelectorAll(s));
  const qExp = (s) => explore.querySelector(s);
  const allExp = (s) => Array.from(explore.querySelectorAll(s));

  const phone = q('.na-phone');
  const faceBtn = q('.na-face');
  const statusEl = q('.na-status');
  const page = q('.na-page');
  const homeParts = all('.na-app > header, .na-app > .na-body, .na-app > nav');
  const amberCanvas = q('#duo-phone-canvas-amber');
  const nixCanvas = q('#duo-phone-canvas-nix');
  if (!phone || !faceBtn || !amberCanvas || !nixCanvas) return null;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  // Duas instâncias totalmente independentes dos motores faciais oficiais
  const controllers = {
    amber: createOfficialFaceController(amberCanvas, {
      persona: 'amber',
      eyeScale: 1.0,
      glowIntensity: 0.72,
      maxDpr: 2,
      sleepModeEnabled: false,
      seed: 7109,
    }),
    ai: createOfficialFaceController(nixCanvas, {
      persona: 'nix',
      eyeScale: 1.0,
      glowIntensity: 0.72,
      maxDpr: 2,
      sleepModeEnabled: false,
      seed: 3187,
    }),
  };

  // Estado independente de personalização para Amber e NIX
  // Padrão de abertura: Amber com olhos rosa pastel + fundo translúcido rosa (#f384ac)
  const profiles = {
    amber: {
      eyePreset: 'rose',
      eyeHex: '#ffadc7',
      tint: '#f384ac',
      wall: true,
      glow: 68,
      size: 100,
    },
    ai: {
      eyePreset: 'lilac',
      eyeHex: '#ceaef6',
      tint: '#9c83ff',
      wall: true,
      glow: 68,
      size: 100,
    },
  };

  const model = {
    persona: 'amber',
    confirmed: 'amber',
    choosing: false,
    orientation: 'vertical',
    pose: 'neutra',
    engine: 'Local',
    activePanel: 'home',
    speaking: false,
  };

  const currentProfile = () => profiles[model.persona];
  const strings = () => TEXTS[getLocale()] ?? TEXTS['pt-BR'];

  // Inicializa cores dos botões de amostra (dentro e fora do celular)
  for (const btn of allExp('[data-tint]')) {
    btn.style.setProperty('--sample', btn.dataset.tint);
  }
  for (const btn of allExp('[data-eye-preset]')) {
    const hex = EYE_PRESET_HEX[btn.dataset.eyePreset] || '#ffadc7';
    btn.style.setProperty('--sample', hex);
  }

  function applyOfficialPose(persona, poseKey) {
    const ctrl = controllers[persona];
    const spec = POSE_TO_OFFICIAL[poseKey] ?? POSE_TO_OFFICIAL.neutra;
    if (spec.kind === 'react') {
      ctrl.setReaction(spec.id, { holdMs: 4200 });
    } else {
      ctrl.clearReaction();
      ctrl.setExpression(spec.id);
    }
  }

  function syncOfficialAppearance(persona) {
    const prof = profiles[persona];
    const ctrl = controllers[persona];
    const isPreset = Boolean(prof.eyePreset && Object.hasOwn(EYE_COLOR_PRESETS, prof.eyePreset));
    ctrl.setAppearance({
      eyePreset: isPreset ? prof.eyePreset : undefined,
      eyeHex: isPreset ? undefined : prof.eyeHex,
      eyeScale: prof.size / 100,
      glowIntensity: (prof.glow / 100) * 1.15,
    });
  }

  function resolveTheme(persona, prof) {
    if (persona === 'ai') {
      if (prof.eyePreset === 'gold') return 'gold';
      if (prof.eyePreset === 'rose') return 'rose';
      return 'ai';
    }
    if (prof.eyePreset === 'gold') return 'gold';
    if (prof.eyePreset === 'lilac') return 'ai';
    return 'rose';
  }

  function paint() {
    const s = strings();
    const classic = model.persona === 'ai';
    const prof = currentProfile();
    const name = classic ? 'NIX' : 'Amber';
    const brandFull = classic ? 'NIX.AI' : 'NIX Amber';

    phone.dataset.theme = resolveTheme(model.persona, prof);
    phone.dataset.direction = model.orientation;
    phone.dataset.light = prof.wall ? 'on' : 'off';
    explore.dataset.orient = model.orientation;

    // Sincroniza cor de destaque interna do celular e da seção com a cor escolhida
    const activeEyeHex =
      (prof.eyePreset && EYE_PRESET_HEX[prof.eyePreset]) || prof.eyeHex || (classic ? '#ceaef6' : '#ffadc7');
    phone.style.setProperty('--light-color', prof.tint);
    phone.style.setProperty('--na-accent', activeEyeHex);
    phone.style.setProperty('--na-glow', String(prof.glow / 100));
    phone.style.setProperty('--na-scale', String(prof.size / 100));
    const triplet = hexToRgbTriplet(activeEyeHex);
    if (triplet) phone.style.setProperty('--na-near', triplet);

    const silk = q('.na-silk');
    if (silk) silk.style.opacity = prof.wall ? '0' : '.9';

    // Alterna qual canvas oficial está visível
    amberCanvas.hidden = classic;
    nixCanvas.hidden = !classic;
    syncOfficialAppearance(model.persona);

    // Atualiza brilho da seção .explore para refletir a cor da luz selecionada
    explore.style.setProperty('--accent', activeEyeHex);
    explore.style.setProperty('--bg', `${prof.tint}3d`);

    // Visibilidade dos painéis / modal interno
    const covered = model.choosing || !page.hidden;
    phone.toggleAttribute('data-covered', covered);
    for (const part of homeParts) part.inert = covered;
    const welcomeEl = q('.na-welcome');
    if (welcomeEl) welcomeEl.hidden = !model.choosing;
    const cancelBtn = q('[data-go="cancel"]');
    if (cancelBtn) cancelBtn.hidden = !model.confirmed;

    // Textos dinâmicos da interface do celular
    const greetingEl = q('#nix-greeting');
    const introEl = q('#nix-intro');
    if (greetingEl) greetingEl.textContent = s.chooseGreeting;
    if (introEl) introEl.textContent = s.chooseIntro;
    const beginSpan = q('[data-go="begin"] span');
    if (beginSpan) beginSpan.textContent = s.continueWith(classic);

    const brandBold = q('.na-brand b');
    const brandSpan = q('.na-brand span');
    if (brandBold) brandBold.textContent = classic ? 'NIX' : 'Amber';
    if (brandSpan) brandSpan.textContent = classic ? '.AI' : '';
    q('.na-brand')?.setAttribute('aria-label', `${brandFull}, trocar assistente`);

    const chooseSmall = q('[data-go="choose"] small');
    if (chooseSmall) chooseSmall.textContent = classic ? 'NIX.AI' : 'Amber';

    const mineSample = q('.na-thread .mine');
    if (mineSample && mineSample.dataset.sample === 'true') {
      mineSample.textContent = s.mineSample(name);
    }
    const chatInput = q('form input');
    if (chatInput) chatInput.placeholder = s.placeholder(classic);

    if (statusEl) {
      statusEl.textContent = s.poses[model.persona][model.pose] ?? s.poses[model.persona].neutra;
      statusEl.hidden = model.speaking;
    }
    const wave = q('.na-wave');
    if (wave) wave.hidden = !model.speaking;
    const voiceBtn = q('button[data-go="voice"]');
    if (voiceBtn) {
      voiceBtn.setAttribute('aria-pressed', String(model.speaking));
      voiceBtn.children[0]?.toggleAttribute('hidden', model.speaking);
      voiceBtn.children[1]?.toggleAttribute('hidden', !model.speaking);
    }

    const engineSpan = q('.na-engine span');
    if (engineSpan) engineSpan.textContent = model.engine;

    // Sincroniza todos os controles (dentro do celular E no painel rápido da coluna esquerda)
    all('[data-persona]').forEach((el) =>
      el.setAttribute('aria-pressed', String(el.dataset.persona === model.persona))
    );
    all('[data-engine]').forEach((b) =>
      b.setAttribute('aria-pressed', String(b.dataset.engine === model.engine))
    );
    all('[data-pose]').forEach((b) =>
      b.setAttribute('aria-pressed', String(b.dataset.pose === model.pose))
    );

    // Amostras de cor dos olhos (dentro e fora do celular)
    const eyeIsPreset = Boolean(prof.eyePreset && Object.hasOwn(EYE_PRESET_HEX, prof.eyePreset));
    allExp('[data-eye-preset]').forEach((b) =>
      b.setAttribute('aria-pressed', String(eyeIsPreset && b.dataset.eyePreset === prof.eyePreset))
    );
    allExp('.eye-custom-wrap').forEach((wrap) => {
      wrap.classList.toggle('custom-active', !eyeIsPreset);
      wrap.style.setProperty('--custom-val', prof.eyeHex);
      const inp = wrap.querySelector('input[type="color"]');
      if (inp && inp.value !== prof.eyeHex) inp.value = prof.eyeHex;
    });

    // Amostras de cor da luz de fundo (dentro e fora do celular)
    const presetTints = allExp('[data-tint]');
    const tintIsPreset = presetTints.some((b) => b.dataset.tint === prof.tint);
    presetTints.forEach((b) =>
      b.setAttribute('aria-pressed', String(b.dataset.tint === prof.tint))
    );
    allExp('.tint-custom-wrap').forEach((wrap) => {
      wrap.classList.toggle('custom-active', !tintIsPreset);
      wrap.style.setProperty('--custom-val', prof.tint);
      const inp = wrap.querySelector('input[type="color"]');
      if (inp && inp.value !== prof.tint) inp.value = prof.tint;
    });

    const tintRowInner = q('.na-tints-bg');
    if (tintRowInner) tintRowInner.hidden = !prof.wall;
    const tintRowOuter = qExp('#duo-bg-swatch-row');
    if (tintRowOuter) tintRowOuter.hidden = !prof.wall;

    // Sliders & switch dentro de Configurações
    const glowInput = q('#na-glow');
    const sizeInput = q('#na-size');
    const wallInput = q('#na-wall');
    if (glowInput) glowInput.value = String(prof.glow);
    if (sizeInput) sizeInput.value = String(prof.size);
    if (wallInput) wallInput.checked = prof.wall;

    // Botões rápidos Luz/Seda e Retrato/Paisagem
    allExp('[data-wall-mode]').forEach((b) =>
      b.setAttribute('aria-pressed', String((b.dataset.wallMode === 'light') === prof.wall))
    );
    allExp('[data-orient]').forEach((b) =>
      b.setAttribute('aria-pressed', String(b.dataset.orient === model.orientation))
    );

    // Atualiza título do painel aberto (se houver)
    if (!page.hidden && model.activePanel !== 'home') {
      const strong = q('.na-pagebar strong');
      if (strong) {
        strong.textContent =
          model.activePanel === 'menu' ? brandFull : s.titles[model.activePanel] ?? brandFull;
      }
    }
  }

  function bounce() {
    if (!reduced.matches && faceBtn.animate) {
      faceBtn.animate(
        [{ translate: '0 0' }, { translate: '0 -6px', offset: 0.42 }, { translate: '0 0' }],
        { duration: 480, easing: 'ease-in-out' }
      );
    }
  }

  function show(name) {
    model.speaking = false;
    model.activePanel = name;
    const isHome = name === 'home';
    page.hidden = isHome;
    all('[data-panel]').forEach((x) => {
      x.hidden = x.dataset.panel !== name;
    });
    paint();
    if (!isHome) {
      q('.na-pagebar button')?.focus({ preventScroll: true });
    }
  }

  function setPersona(who, { silent = false } = {}) {
    const next = who === 'nix' || who === 'ai' ? 'ai' : 'amber';
    if (model.persona !== next) {
      model.persona = next;
      model.confirmed = next;
      model.pose = 'neutra';
      model.choosing = false;
      applyOfficialPose(next, 'neutra');
    }
    paint();
    if (!silent && typeof onPersonaSync === 'function') {
      onPersonaSync(next === 'ai' ? 'nix' : 'amber');
    }
  }

  // Eventos de clique na seção inteira (celular + controles rápidos na coluna esquerda)
  explore.addEventListener('click', (event) => {
    const btn = event.target.closest('button');
    if (!btn) return;
    const d = btn.dataset;

    if (d.eyePreset) {
      const prof = currentProfile();
      prof.eyePreset = d.eyePreset;
      prof.eyeHex = EYE_PRESET_HEX[d.eyePreset] || prof.eyeHex;
      paint();
      return;
    }

    if (d.tint) {
      const prof = currentProfile();
      prof.tint = d.tint.toLowerCase();
      prof.wall = true;
      paint();
      return;
    }

    if (d.wallMode) {
      currentProfile().wall = d.wallMode === 'light';
      paint();
      return;
    }

    if (d.orient) {
      model.orientation = d.orient === 'horizontal' ? 'horizontal' : 'vertical';
      paint();
      return;
    }

    if (!root.contains(btn)) return;

    if (d.persona) {
      model.persona = d.persona === 'ai' ? 'ai' : 'amber';
      applyOfficialPose(model.persona, model.pose);
      paint();
      if (!reduced.matches) {
        btn.querySelector('.na-mini')?.animate(
          [
            { transform: 'translateY(0)' },
            { transform: 'translateY(-5px) rotate(-4deg)' },
            { transform: 'translateY(0)' },
          ],
          { duration: 360 }
        );
      }
      return;
    }

    if (d.go === 'choose') {
      page.hidden = true;
      model.activePanel = 'home';
      model.choosing = true;
      model.speaking = false;
      paint();
      q('[data-persona][aria-pressed="true"]')?.focus({ preventScroll: true });
      return;
    }

    if (d.go === 'begin' || d.go === 'cancel') {
      if (d.go === 'cancel') {
        model.persona = model.confirmed;
      } else if (model.confirmed !== model.persona) {
        model.pose = 'neutra';
      }
      model.confirmed = model.persona;
      model.choosing = false;
      applyOfficialPose(model.persona, model.pose);
      show('home');
      bounce();
      if (typeof onPersonaSync === 'function') {
        onPersonaSync(model.persona === 'ai' ? 'nix' : 'amber');
      }
      return;
    }

    if (d.pose) {
      model.pose = d.pose;
      applyOfficialPose(model.persona, model.pose);
      show('home');
      bounce();
      return;
    }

    if (d.engine) {
      model.engine = d.engine;
      show('home');
      return;
    }

    if (btn.hasAttribute('data-appliance')) {
      const enabled = btn.getAttribute('aria-pressed') !== 'true';
      btn.setAttribute('aria-pressed', String(enabled));
      const sm = btn.querySelector('small');
      if (sm) sm.textContent = enabled ? strings().on : strings().off;
      return;
    }

    if (d.go === 'next') {
      model.pose = POSE_ORDER[(POSE_ORDER.indexOf(model.pose) + 1) % POSE_ORDER.length];
      model.speaking = false;
      applyOfficialPose(model.persona, model.pose);
      paint();
      bounce();
    } else if (d.go === 'voice') {
      model.speaking = !model.speaking;
      if (model.speaking) {
        controllers[model.persona].setExpression('talking');
      } else {
        applyOfficialPose(model.persona, model.pose);
      }
      paint();
      bounce();
      if (model.speaking && !reduced.matches) {
        all('.na-wave span').forEach((bar, i) =>
          bar.animate(
            [{ transform: 'scaleY(.36)' }, { transform: 'scaleY(1.2)' }, { transform: 'scaleY(.36)' }],
            { duration: 410 + i * 24, iterations: 4, delay: (i % 3) * 72 }
          )
        );
      }
    } else if (d.go) {
      show(d.go);
    }
  });

  // Inputs de cor personalizada, brilho, tamanho e switch Fundo translúcido
  explore.addEventListener('input', (event) => {
    const target = event.target;
    const prof = currentProfile();
    if (target.matches('.eye-color-input')) {
      prof.eyePreset = 'custom';
      prof.eyeHex = target.value.toLowerCase();
      paint();
    } else if (target.matches('.tint-color-input')) {
      prof.tint = target.value.toLowerCase();
      prof.wall = true;
      paint();
    } else if (target.id === 'na-glow') {
      prof.glow = Number(target.value);
      paint();
    } else if (target.id === 'na-size') {
      prof.size = Number(target.value);
      paint();
    } else if (target.id === 'na-wall') {
      prof.wall = target.checked;
      paint();
    }
  });

  // Tecla Escape fecha painéis internos
  root.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (model.choosing && model.confirmed) q('[data-go="cancel"]')?.click();
    else if (!model.choosing && (!page.hidden || model.speaking)) {
      model.speaking = false;
      applyOfficialPose(model.persona, model.pose);
      show('home');
    }
  });

  // Chat interativo de exemplo
  q('form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const field = q('form input');
    const thread = q('.na-thread');
    const message = field?.value.trim();
    if (!message || !thread) return;
    const s = strings();
    const name = model.persona === 'ai' ? 'NIX' : 'Amber';
    const add = (cls, text) => {
      const row = document.createElement('div');
      row.className = cls;
      row.textContent = text;
      thread.append(row);
    };
    add('mine', message);
    let reply = s.replyDefault(name);
    if (/agenda|hor[aá]|hoje|schedule/i.test(message)) reply = s.replyAgenda;
    else if (/cor|rosa|azul|lil[aá]s|color|pink|theme/i.test(message)) reply = s.replyColor;
    add('hers', reply);
    field.value = '';
    thread.scrollTop = thread.scrollHeight;
  });

  // Loop de animação com pausa automática fora da tela e em aba oculta
  let inViewport = false;
  let frameId = 0;
  let lastTs = 0;

  function step(ts) {
    if (!inViewport || document.hidden) {
      frameId = 0;
      lastTs = 0;
      return;
    }
    const dtSec = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 1 / 60;
    lastTs = ts;
    controllers[model.persona].stepAndRender(dtSec, reduced.matches);
    frameId = requestAnimationFrame(step);
  }

  function ensureRunning() {
    if (inViewport && !document.hidden && !frameId) {
      lastTs = 0;
      frameId = requestAnimationFrame(step);
    }
  }

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        inViewport = Boolean(entries[0]?.isIntersecting);
        if (inViewport) ensureRunning();
      },
      { rootMargin: '140px 0px' }
    );
    observer.observe(explore);
  } else {
    inViewport = true;
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) ensureRunning();
  });

  reduced.addEventListener('change', () => {
    controllers.amber.setReducedMotion(reduced.matches);
    controllers.ai.setReducedMotion(reduced.matches);
    controllers[model.persona].stepAndRender(0, reduced.matches);
  });

  // Warmup inicial dos dois motores oficiais
  syncOfficialAppearance('amber');
  syncOfficialAppearance('ai');
  applyOfficialPose('amber', 'neutra');
  applyOfficialPose('ai', 'neutra');
  controllers.amber.warmup(0.35, reduced.matches);
  controllers.ai.warmup(0.35, reduced.matches);
  paint();
  ensureRunning();

  return {
    setPersona,
    updateLocale: paint,
    getState: () => ({
      persona: model.persona === 'ai' ? 'nix' : 'amber',
      orientation: model.orientation,
      pose: model.pose,
      profile: { ...currentProfile() },
      officialFace: controllers[model.persona].getState(),
    }),
  };
}
