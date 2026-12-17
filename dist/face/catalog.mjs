/**
 * Catálogo oficial de expressões, reações contextuais da Micro-IA e estados
 * do Organic Face Engine descobertos diretamente dos identificadores exportados
 * pelos motores oficiais (amber-expressions.mjs, amber-micro-ai.mjs, Face/android/).
 *
 * Nenhuma expressão inventada — 100% derivada dos motores oficiais.
 */

import { amberExpressionIds, amberReactionIds } from './amber-expressions.mjs';
import { MICRO_REACTION_META } from './amber-micro-ai.mjs';
import { KAWAII_GESTURES } from './android/nix-kawaii-gesture.mjs';

const EXPRESSION_LABELS = {
  neutral: { pt: 'Neutro (Ocioso)', en: 'Neutral (Idle)', notePt: 'Olhos originais, boca em pílula e piscadas naturais.', noteEn: 'Original eyes, pill mouth and natural blinks.' },
  happy: { pt: 'Feliz', en: 'Happy', notePt: 'Sorriso luminoso com brilhos (sem mãozinha).', noteEn: 'Bright smile with sparkles (no hand).' },
  wink: { pt: 'Piscadinha', en: 'Wink', notePt: 'Piscadela clássica com a mãozinha oficial do V2.', noteEn: 'Classic wink with the official V2 hand.' },
  shy: { pt: 'Tímido / Carinho', en: 'Shy', notePt: 'Inclinação delicada e olhar suave (sem mãozinha).', noteEn: 'Gentle tilt and soft gaze (no hand).' },
  surprised: { pt: 'Surpreso', en: 'Surprised', notePt: 'Olhos elevados e boquinha aberta de surpresa.', noteEn: 'Raised eyes and surprised mouth.' },
  thinking: { pt: 'Pensando', en: 'Thinking', notePt: 'Olhar concentrado e movimento lateral reflexivo.', noteEn: 'Focused gaze with gentle side scan.' },
  sleepy: { pt: 'Sonolento', en: 'Sleepy', notePt: 'Pálpebras baixas e respiração tranquila.', noteEn: 'Lowered lids and calm breathing.' },
  talking: { pt: 'Falando', en: 'Talking', notePt: 'Articulação orgânica sincronizada da boca.', noteEn: 'Organic rhythmic mouth articulation.' },
  laughing: { pt: 'Risada', en: 'Laughing', notePt: 'Olhos fechados de alegria e sorriso aberto (sem mãozinha).', noteEn: 'Joyful squeezed eyes and laugh (no hand).' },
  original: { pt: 'Pose Original V2', en: 'Original V2 Pose', notePt: 'A pose emblemática do Animation Lab V2 com mãozinha.', noteEn: 'Signature Animation Lab V2 pose with hand.' },
};

const REACTION_EN_LABELS = {
  web_search: 'Web Search (Online Blue)',
  scared_horror: 'Scared · Horror / Startle',
  scared_heavy: 'Scared · Giant File (GB)',
  coding_focus: 'Coding Focus (Green)',
  bug_dizzy: 'Bug / Error (Dizzy)',
  idea_spark: 'Bright Idea Spark',
  celebrate_win: 'Celebrate Win',
  affection_kawaii: 'Kawaii Affection',
  amused_laugh: 'Amused Laugh',
  curious_tilt: 'Curious Tilt',
  empathy_soft: 'Soft Empathy',
  vibing_music: 'Vibing to Music',
  night_sleepy: 'Night Sleepy',
  hardware_proud: 'Hardware Proud / GPU',
};

const EXPRESSION_ORDER = [
  'neutral', 'happy', 'wink', 'shy', 'surprised', 'thinking', 'sleepy', 'talking', 'laughing', 'original',
];

export const OFFICIAL_EXPRESSION_CARDS = EXPRESSION_ORDER
  .filter((id) => amberExpressionIds.includes(id))
  .map((id) => ({
    key: `expr:${id}`,
    category: 'expressions',
    kind: 'expression',
    id,
    titlePt: EXPRESSION_LABELS[id]?.pt ?? id,
    titleEn: EXPRESSION_LABELS[id]?.en ?? id,
    notePt: EXPRESSION_LABELS[id]?.notePt ?? '',
    noteEn: EXPRESSION_LABELS[id]?.noteEn ?? '',
    badge: id,
  }));

export const OFFICIAL_REACTION_CARDS = amberReactionIds.map((id) => {
  const meta = MICRO_REACTION_META[id];
  return {
    key: `react:${id}`,
    category: 'reactions',
    kind: 'reaction',
    id,
    titlePt: meta?.label ?? id,
    titleEn: REACTION_EN_LABELS[id] ?? id,
    notePt: meta?.captionAmber ?? '',
    noteEn: meta?.captionAi ?? '',
    badge: id,
  };
});

export const OFFICIAL_ORGANIC_CARDS = [
  {
    key: 'organic:thinking',
    category: 'organic',
    kind: 'organic_activity',
    id: 'thinking',
    titlePt: 'Thinking Mode 3.0',
    titleEn: 'Thinking Mode 3.0',
    notePt: 'Linguinha delicada e 3 pontinhos animados do motor Android/Windows.',
    noteEn: 'Cute tongue and 3 animated dots from the shared engine.',
    badge: 'local_thinking',
  },
  {
    key: 'organic:discovery',
    category: 'organic',
    kind: 'organic_activity',
    id: 'discovery',
    titlePt: 'Descoberta ("Tive uma ideia!")',
    titleEn: 'Discovery ("Got an idea!")',
    notePt: 'Impulso elástico nos olhos e boquinha em formato de O.',
    noteEn: 'Spring lift in the eyes and friendly O-shaped mouth.',
    badge: 'discovery',
  },
  {
    key: 'organic:online',
    category: 'organic',
    kind: 'organic_activity',
    id: 'online',
    titlePt: 'Online Awareness (Azul)',
    titleEn: 'Online Awareness (Blue)',
    notePt: 'Paleta azul-bebê ativada apenas durante pesquisa real na web.',
    noteEn: 'Baby-blue palette active only during real web research.',
    badge: 'internet_research',
  },
  {
    key: 'organic:executing',
    category: 'organic',
    kind: 'organic_activity',
    id: 'executing',
    titlePt: 'Execução Local (Verde)',
    titleEn: 'Local Execution (Green)',
    notePt: 'Gradiente verde interpolado durante ferramentas no NIX Code.',
    noteEn: 'Interpolated green gradient while running tools in NIX Code.',
    badge: 'executing',
  },
  {
    key: 'organic:sleeping',
    category: 'organic',
    kind: 'organic_sleep',
    id: 'sleeping',
    titlePt: 'Sleeping Mode 1.0 (Zzz)',
    titleEn: 'Sleeping Mode 1.0 (Zzz)',
    notePt: 'Olhos fechados, respiração na pílula original e Zzz vetoriais.',
    noteEn: 'Closed eyes, pill-mouth breathing and floating vector Zzz.',
    badge: 'sleeping',
  },
  {
    key: 'organic:waking_up',
    category: 'organic',
    kind: 'organic_sleep',
    id: 'waking_up',
    titlePt: 'Despertar Orgânico',
    titleEn: 'Organic Wake-Up',
    notePt: 'Abertura suave com mola e piscada natural de despertar.',
    noteEn: 'Smooth spring eye opening and natural wake blink.',
    badge: 'waking_up',
  },
  ...(['cool', 'peace', 'wave', 'celebrate'].filter((g) => KAWAII_GESTURES.includes(g)).map((g) => ({
    key: `kawaii:${g}`,
    category: 'organic',
    kind: 'organic_kawaii',
    id: g,
    titlePt: g === 'cool' ? 'Cool Charm (Óculos + Mão)' : g === 'peace' ? 'Gesto Paz (Kawaii)' : g === 'wave' ? 'Aceno (Kawaii)' : 'Comemorar (Kawaii)',
    titleEn: g === 'cool' ? 'Cool Charm (Glasses + Hand)' : g === 'peace' ? 'Peace Gesture (Kawaii)' : g === 'wave' ? 'Wave (Kawaii)' : 'Celebrate (Kawaii)',
    notePt: g === 'cool' ? 'Óculos escuros e mãozinha articulada do Android v1.20.0.' : 'Animação vetorial nativa do Organic Face Engine.',
    noteEn: g === 'cool' ? 'Sunglasses and articulated hand from Android v1.20.0.' : 'Native vector gesture from the Organic Face Engine.',
    badge: `kawaii:${g}`,
  }))),
];

export const ALL_STUDIO_CARDS = [
  ...OFFICIAL_EXPRESSION_CARDS,
  ...OFFICIAL_REACTION_CARDS,
  ...OFFICIAL_ORGANIC_CARDS,
];
