/**
 * Adaptador Web Oficial para os motores faciais do NIX e da Amber.
 *
 * Reutiliza integralmente os módulos originais do aplicativo (branch feature/microsoft-store-edition):
 * - amber-expressions.mjs (createAmberExpressionPlayer, molas 105/19, 10 expressões + 14 reações)
 * - amber-art.mjs (drawFaceArt, delineado, gradiente, Ambient Glow, sparkles, mãozinha)
 * - amber-hand.mjs (contornos vetoriais originais da mãozinha)
 * - amber-micro-ai.mjs (Micro-IA embutida < 15 KB)
 * - android/nix-organic-face-physics.mjs (NixOrganicFaceEngine, sono orgânico, Thinking 3.0)
 * - android/ui/NixOrganicFace.mjs (drawOrganicFaceFrame, linguinha, 3 pontinhos, Zzz, Cool Charm)
 * - activity-face.mjs (paletas Online Awareness azul-bebê e execução verde)
 *
 * Cada rosto instanciado possui seu próprio expression player e NixOrganicFaceEngine
 * independentes — nenhum estado global é compartilhado entre personagens ou cartões.
 *
 * Licença: GNU GPL-3.0 (preservada do repositório oficial NIX.AI / Super-LOOI).
 */

import {
  amberExpressionIds,
  amberReactionIds,
  createAmberExpressionPlayer,
} from './amber-expressions.mjs';
import { drawFaceArt } from './amber-art.mjs';
import {
  classifyMicroReaction,
  MICRO_REACTION_IDS,
  MICRO_REACTION_META,
} from './amber-micro-ai.mjs';
import {
  blendOrganicFacePalettes,
  DEFAULT_NIX_FACE_CONFIG,
  NixOrganicFaceEngine,
  resolveOnlineAwarenessPalette,
  resolveOrganicFacePalette,
} from './android/nix-organic-face-physics.mjs';
import {
  AUTHORIZED_CONTEXTUAL_EXPRESSIONS,
  CONTEXTUAL_EXPRESSION_CATALOG,
  NixContextualExpressionCoordinator,
} from './android/nix-contextual-expressions.mjs';
import { KAWAII_GESTURES } from './android/nix-kawaii-gesture.mjs';
import { drawOrganicFaceFrame as drawOriginalOrganicFace } from './android/ui/NixOrganicFace.mjs';
import { createActivityFace } from './activity-face.mjs';

export {
  amberExpressionIds,
  amberReactionIds,
  AUTHORIZED_CONTEXTUAL_EXPRESSIONS,
  classifyMicroReaction,
  CONTEXTUAL_EXPRESSION_CATALOG,
  KAWAII_GESTURES,
  MICRO_REACTION_IDS,
  MICRO_REACTION_META,
};

const AMBER_PINK_COLORS = ['#fff7fc', '#ffd8eb', '#ffadc7', '#e06c9f', '#ff9ec6'];
const AMBER_GOLD_COLORS = ['#fff8e2', '#fff3bd', '#ffe774', '#e69a34', '#ffd161'];
const NIX_LILAC_COLORS = ['#f9f2ff', '#ead8fc', '#ceaef6', '#9365cd', '#debcff'];
const EYE_BLUE_COLORS = ['#f0f9ff', '#cdeaff', '#7ec4ff', '#3a7fd5', '#8bd0ff'];
const EYE_MINT_COLORS = ['#f0fffb', '#c6f7ea', '#7be3ca', '#2ea88e', '#7decd2'];

export const EYE_COLOR_PRESETS = Object.freeze({
  rose: AMBER_PINK_COLORS,
  lilac: NIX_LILAC_COLORS,
  gold: AMBER_GOLD_COLORS,
  blue: EYE_BLUE_COLORS,
  mint: EYE_MINT_COLORS,
});

const AMBER_ORGANIC_PALETTE = {
  ...resolveOrganicFacePalette('custom', '#FFADC7'),
  gradStart: '#FFF7FC',
  gradEnd: '#FFADC7',
};
const NIX_LAVENDER_PALETTE = {
  ...resolveOrganicFacePalette('custom', '#CEAEF6'),
  gradStart: '#F9F2FF',
  gradEnd: '#CEAEF6',
};
const ONLINE_BLUE_PALETTE = resolveOnlineAwarenessPalette('#E0F6FF', '#97D3FF');
const EXECUTION_GREEN_PALETTE = resolveOnlineAwarenessPalette('#E0FFE8', '#8DE8A7');

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

function mixHexColor(from, to, progress) {
  if (progress <= 0 || !to) return from;
  if (progress >= 1) return to;
  const ch = [1, 3, 5].map((idx) => {
    const a = Number.parseInt(from.slice(idx, idx + 2), 16);
    const b = Number.parseInt(to.slice(idx, idx + 2), 16);
    return Math.round(a + (b - a) * progress).toString(16).padStart(2, '0');
  });
  return '#' + ch.join('');
}

export function buildEyeColorsFromHex(hex) {
  if (typeof hex !== 'string' || !/^#[0-9a-f]{6}$/i.test(hex)) return null;
  const base = hex.toLowerCase();
  return [
    mixHexColor('#ffffff', base, 0.14),
    mixHexColor('#ffffff', base, 0.52),
    base,
    mixHexColor('#180e24', base, 0.72),
    mixHexColor('#ffffff', base, 0.28),
  ];
}

/**
 * Cria uma instância totalmente independente do motor facial oficial para um `<canvas>`.
 *
 * @param {HTMLCanvasElement} canvas
 * @param {object} [options]
 * @param {'nix'|'amber'} [options.persona='nix'] Identidade facial (NIX = aiMix 1 sem delineado; Amber = aiMix 0 com delineado)
 * @param {number} [options.eyeScale=1] Escala proporcional oficial (0.75..1.30)
 * @param {number} [options.glowIntensity=0.72] Intensidade do Ambient Glow (0..1.5)
 * @param {number} [options.speed=1] Velocidade das animações (0.6..1.5)
 * @param {number} [options.maxDpr=2] Limite superior de devicePixelRatio
 * @param {boolean} [options.sleepModeEnabled=false] Se o modo dormir automático do Organic Engine roda por inatividade
 * @param {number} [options.seed] Semente determinística para piscadas naturais dessincronizadas
 */
export function createOfficialFaceController(canvas, options = {}) {
  const persona = options.persona === 'amber' ? 'amber' : 'nix';
  const aiMix = persona === 'nix' ? 1 : 0;
  const maxDpr = options.maxDpr ?? 2;
  const eyeScale = clamp(options.eyeScale ?? 1.0, 0.75, 1.3);
  const glowIntensity = clamp(options.glowIntensity ?? 0.72, 0, 1.5);
  const speed = clamp(options.speed ?? 1.0, 0.6, 1.5);
  const seed = options.seed ?? (persona === 'amber' ? 4099 : 1337);

  const ctx = canvas.getContext('2d');
  const player = createAmberExpressionPlayer();
  const engine = new NixOrganicFaceEngine(
    {
      ...DEFAULT_NIX_FACE_CONFIG,
      eyeScale,
      glowIntensity,
      sleepModeEnabled: Boolean(options.sleepModeEnabled),
      idleGlanceFrequency: 'rarely',
      naturalBlinks: true,
    },
    seed
  );
  const activity = createActivityFace(engine);
  const coordinator = new NixContextualExpressionCoordinator();

  let basePalette = persona === 'nix' ? NIX_LAVENDER_PALETTE : AMBER_ORGANIC_PALETTE;
  let customEyeColors = persona === 'amber' ? AMBER_PINK_COLORS : null;
  let mode = 'idle';
  let organicOverride = false;
  let lastPose = player.advance(0, true);
  let lastFrame = engine.step(0);
  let gazeTargetX = 0;
  let gazeTargetY = 0;
  let gazeX = 0;
  let gazeY = 0;
  let currentWidth = 0;
  let currentHeight = 0;
  let currentDpr = 1;

  function syncCanvasSize() {
    const width = canvas.clientWidth || canvas.width || 240;
    const height = canvas.clientHeight || canvas.height || 150;
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    const pxW = Math.max(1, Math.round(width * dpr));
    const pxH = Math.max(1, Math.round(height * dpr));
    if (canvas.width !== pxW) canvas.width = pxW;
    if (canvas.height !== pxH) canvas.height = pxH;
    currentWidth = width;
    currentHeight = height;
    currentDpr = dpr;
  }

  function clearOrganic() {
    organicOverride = false;
    if (mode !== 'idle') {
      activity.present('idle');
      mode = 'idle';
    }
    engine.setSleepPreviewPhase(null);
    engine.clearContextualExpression();
    engine.setAgentState('idle');
    engine.recordUserInteraction('face_touch');
  }

  function setExpression(id, opts = {}) {
    clearOrganic();
    return player.setExpression(id, opts);
  }

  function setReaction(id, opts = {}) {
    clearOrganic();
    return player.setReaction(id, opts);
  }

  function clearReaction() {
    player.clearReaction();
  }

  function setOrganicActivity(nextMode) {
    player.clearReaction();
    player.setExpression('neutral');
    engine.setSleepPreviewPhase(null);
    engine.clearContextualExpression();
    organicOverride = nextMode !== 'idle';
    if (nextMode === 'discovery') {
      activity.present('idle');
      engine.setAgentState('local_thinking', { turnId: Date.now() });
      engine.setAgentState('discovery');
      mode = 'discovery';
      return true;
    }
    const ok = activity.present(nextMode);
    if (ok) mode = nextMode;
    return ok;
  }

  function setOrganicSleep(phase) {
    player.clearReaction();
    player.setExpression('neutral');
    if (mode !== 'idle') {
      activity.present('idle');
      mode = 'idle';
    }
    engine.clearContextualExpression();
    organicOverride = phase !== null && phase !== 'awake';
    return engine.setSleepPreviewPhase(phase);
  }

  function playOrganicKawaii(gesture, preview = true) {
    if (!KAWAII_GESTURES.includes(gesture)) return false;
    player.clearReaction();
    player.setExpression('neutral');
    if (mode !== 'idle') {
      activity.present('idle');
      mode = 'idle';
    }
    engine.setSleepPreviewPhase(null);
    engine.clearContextualExpression();
    organicOverride = true;
    engine.playKawaii(gesture, preview);
    return true;
  }

  function setOrganicContextual(type) {
    if (!AUTHORIZED_CONTEXTUAL_EXPRESSIONS.includes(type)) return false;
    player.clearReaction();
    player.setExpression('neutral');
    if (mode !== 'idle') {
      activity.present('idle');
      mode = 'idle';
    }
    engine.setSleepPreviewPhase(null);
    organicOverride = type !== 'neutral';
    engine.applyContextualExpression(coordinator.buildPreviewCommand(type));
    return true;
  }

  function resetToNeutral() {
    clearOrganic();
    player.clearReaction();
    player.setExpression('neutral');
  }

  function setGaze(x, y) {
    gazeTargetX = Number.isFinite(x) ? clamp(x, -26, 26) : 0;
    gazeTargetY = Number.isFinite(y) ? clamp(y, -18, 18) : 0;
  }

  function triggerTouch(side = 0) {
    engine.triggerTouchReaction(side);
  }

  function triggerBlink() {
    engine.triggerBlinkNow();
  }

  function setAppearance({ eyePreset, eyeHex, eyeScale: nextScale, glowIntensity: nextGlow } = {}) {
    let resolved = undefined;
    if (eyePreset && Object.hasOwn(EYE_COLOR_PRESETS, eyePreset)) {
      resolved = EYE_COLOR_PRESETS[eyePreset];
    } else if (eyeHex) {
      resolved = buildEyeColorsFromHex(eyeHex);
    } else if (eyePreset === 'default') {
      resolved = persona === 'amber' ? AMBER_PINK_COLORS : null;
    }

    if (resolved !== undefined) {
      customEyeColors = resolved;
      if (resolved) {
        basePalette = {
          ...resolveOrganicFacePalette('custom', resolved[2]),
          gradStart: resolved[0],
          gradEnd: resolved[2],
        };
      } else {
        basePalette = persona === 'nix' ? NIX_LAVENDER_PALETTE : AMBER_ORGANIC_PALETTE;
      }
    }

    const patch = {};
    if (Number.isFinite(nextScale)) patch.eyeScale = clamp(nextScale, 0.75, 1.3);
    if (Number.isFinite(nextGlow)) patch.glowIntensity = clamp(nextGlow, 0, 1.5);
    if (Object.keys(patch).length) engine.setConfig(patch);
  }

  function setReducedMotion(reduced) {
    engine.setConfig({
      naturalBlinks: !reduced,
      idleGlanceFrequency: reduced ? 'off' : 'rarely',
      sleepShowZzz: !reduced,
      sleepBreathingEnabled: !reduced,
      kawaii: {
        ...DEFAULT_NIX_FACE_CONFIG.kawaii,
        reducedMotion: reduced,
      },
    });
    engine.setKawaiiReducedMotion(reduced);
  }

  function stepAndRender(dtSec, reduced = false) {
    if (!ctx) return null;
    syncCanvasSize();
    const width = currentWidth;
    const height = currentHeight;
    if (width <= 8 || height <= 8) return null;

    const dt = clamp(dtSec, 0, 0.1);
    const gazeEase = reduced ? 1 : 1 - Math.exp(-dt * 11);
    gazeX += (gazeTargetX - gazeX) * gazeEase;
    gazeY += (gazeTargetY - gazeY) * gazeEase;

    const frame = engine.step(dt * speed);
    const pose = player.advance(dt * speed, reduced);
    lastFrame = frame;
    lastPose = pose;

    const config = engine.getConfig();
    const colors = activity.palette(dt, basePalette, ONLINE_BLUE_PALETTE, EXECUTION_GREEN_PALETTE, reduced);

    // Enquadramento idêntico ao Face/face.mjs oficial (reserva espaço físico para glow, molas e mãozinha)
    const vPad = Math.min(12, Math.round(height * 0.06));
    const frameWidth = width / Math.max(1, 1.10 * config.eyeScale);
    const frameHeight = (height - vPad) * 195 / (242 * Math.max(1, config.eyeScale));

    ctx.setTransform(currentDpr, 0, 0, currentDpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.save();
    ctx.translate((width - frameWidth) / 2 + gazeX, (height - frameHeight) / 2 + gazeY);

    const organicActive =
      pose.id === 'neutral' &&
      !pose.reaction &&
      pose.tintMix <= 0.01 &&
      (organicOverride ||
        mode !== 'idle' ||
        frame.phase !== 'rest' ||
        frame.gesture.kind !== null ||
        frame.sleepPhase !== 'awake');

    if (organicActive) {
      drawOriginalOrganicFace(
        ctx,
        { width: frameWidth, height: frameHeight },
        frame,
        colors,
        config,
        undefined,
        { fitToContainer: true }
      );
    } else {
      // Aplica a paleta personalizada/oficial via canal nativo `tint` de drawFaceArt,
      // preservando a transição suave para tints contextuais da Micro-IA (web_search, coding_focus, etc.)
      let renderPose = pose;
      if (customEyeColors) {
        const hasReactionTint = Boolean(pose.tint && pose.tintMix > 0.005);
        const blendedTint = hasReactionTint
          ? customEyeColors.map((hex, i) => mixHexColor(hex, pose.tint[i] ?? hex, pose.tintMix))
          : customEyeColors;
        renderPose = { ...pose, tint: blendedTint, tintMix: 1 };
      }
      drawFaceArt(ctx, { width: frameWidth, height: frameHeight }, renderPose, {
        eyeScale: config.eyeScale,
        glowIntensity: config.glowIntensity,
        aiMix,
        motion: reduced ? undefined : frame,
      });
    }

    ctx.restore();
    return { pose, frame, organicActive };
  }

  function warmup(seconds = 0.5, reduced = false) {
    const steps = Math.max(1, Math.ceil(seconds * 60));
    const stepDt = seconds / steps;
    for (let i = 0; i < steps - 1; i++) {
      engine.step(stepDt * speed);
      player.advance(stepDt * speed, reduced);
    }
    return stepAndRender(stepDt, reduced);
  }

  function getState() {
    return {
      persona,
      aiMix,
      expression: lastPose.id,
      reaction: lastPose.reaction,
      hand: lastPose.hand,
      sleepPhase: lastFrame.sleepPhase,
      organicPhase: lastFrame.phase,
      kawaiiGesture: lastFrame.gesture.kind,
      mode,
    };
  }

  return {
    persona,
    canvas,
    setExpression,
    setReaction,
    clearReaction,
    setOrganicActivity,
    setOrganicSleep,
    playOrganicKawaii,
    setOrganicContextual,
    resetToNeutral,
    setGaze,
    triggerTouch,
    triggerBlink,
    setReducedMotion,
    setAppearance,
    stepAndRender,
    warmup,
    getState,
  };
}
