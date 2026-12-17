/**
 * Controlador principal do site oficial NIX & Amber V2.
 * Integra:
 * - Hero cinematográfico (scenery + audio + motores faciais oficiais nos visores)
 * - Conheça a dupla (.explore de NIX-Amber-Site.html)
 * - Expression Studio (instâncias independentes dos motores oficiais)
 * - Atualização dinâmica da release oficial Android (release.js)
 * - Idioma bilíngue (PT-BR padrão + EN) preservando links oficiais e acessibilidade
 */

import { editionUrl, fallback, notesUrl, refreshRelease } from '../release.js';
import { mountHero } from './hero.mjs';
import { mountDuoPhone } from './duo-phone.mjs';
import { mountExpressionStudio } from './studio.mjs';
import { mountCustomCursor } from './cursor.mjs';
import { mountOverlayScrollbar } from './scrollbar.mjs';

const STRINGS = {
  'pt-BR': {
    title: 'NIX & Amber — Companheiros de IA locais',
    description: 'Conheça o NIX e a Amber: companheiros de inteligência artificial local-first com os motores faciais oficiais do aplicativo, privacidade e código aberto (GPL-3.0).',
    skip: 'Ir para o conteúdo',
    navHome: 'Início',
    navDuo: 'Dupla',
    navStudio: 'Expression Studio',
    navLocal: 'IA Local',
    navCode: 'NIX Code',
    navDownloads: 'Downloads',
    navFaq: 'Dúvidas',
    downloadApp: 'Baixar app',
    heroSubtitle: 'Dois companheiros inteligentes. Sempre ao seu lado. 💜',
    ctaMeet: 'Conheça a dupla',
    ctaReplay: 'Rever despertar',
    hintMouse: 'Mova o mouse e clique nos personagens',
    hintTouch: 'Toque neles ou deslize o dedo',
    audioMute: 'Desativar som',
    audioUnmute: 'Ativar som',
    audioUnavailable: 'Áudio indisponível',
    duoEyebrow: 'Os assistentes',
    duoTitle: 'Conheça a dupla',
    nixHeadline: 'Curioso, inteligente e focado.',
    nixBio: 'O NIX combina olhos retangulares arredondados, física orgânica de molas, Thinking Mode 3.0 e paleta lilás/creme oficial. Conversa offline com modelos locais, abre ferramentas no NIX Code e consulta a web somente quando você autoriza.',
    amberHeadline: 'Carinhosa, expressiva e acolhedora.',
    amberBio: 'A Amber traz olhos rosa pastel com o delineado característico nos cantos superiores, Ambient Glow suave, Micro-IA facial embutida e gestos kawaii originais do aplicativo. Acompanha seu dia a dia, tarefas e código com personalidade viva.',
    duoCustomize: 'Personalizar cores',
    duoWallLight: 'Luz',
    duoWallSilk: 'Seda',
    duoPortrait: 'Retrato',
    duoLandscape: 'Paisagem',
    duoEyeColor: 'Cor dos olhos',
    duoBgColor: 'Cor da luz',
    duoTryHint: 'Toque no rostinho, abra o chat, a agenda ou toque em ⚙ no aparelho para testar tudo ao vivo.',
    ctaDownloadAndroid: 'Ver downloads oficiais',
    studioEyebrow: 'Motores faciais oficiais no navegador',
    studioTitle: 'Expression Studio',
    studioLead: 'Todas as expressões e reações abaixo são renderizadas em tempo real pelos próprios módulos dos aplicativos (amber-expressions.mjs, amber-art.mjs e NixOrganicFace) — sem recriações, GIFs ou vídeos. Passe o mouse, clique ou toque em qualquer cartão.',
    microTitle: 'Teste a Micro-IA embutida ao vivo',
    microLead: 'O mesmo classificador local (< 15 KB, < 1 ms) que roda offline dentro do aplicativo:',
    microPlaceholder: 'Digite uma frase (ex.: "achei um bug", "arquivo de 120 GB", "tive uma ideia")…',
    microReset: 'Neutro',
    filterExpressions: 'Expressões Oficiais',
    filterReactions: 'Reações Micro-IA',
    filterOrganic: 'Organic Face & Sono',
    filterAll: 'Todas',
    localEyebrow: 'Arquitetura local-first',
    localTitle: 'Inteligência artificial local',
    localLead: 'Rode modelos GGUF diretamente no seu dispositivo — sem conta obrigatória, sem mensalidade e sem depender da nuvem para conversar.',
    localCard1Title: 'Modelos GGUF & llama.cpp',
    localCard1Text: 'Inferência local via CPU ou aceleração por GPU Vulkan no Windows e NPU Qualcomm Hexagon HTP v73 / CPU ARM64 no Android.',
    localCard2Title: 'Micro-IA Facial Embutida',
    localCard2Text: 'Classificador neural leve (< 15 KB, < 1 ms, zero downloads) que reage em tempo real a buscas, código, erros, arquivos grandes e carinho.',
    localCard3Title: 'Voz, Visão e Presença',
    localCard3Text: 'No aplicativo Android NIX.AI v1.20.0, converse por texto e voz offline, use visão local, miniagenda e integrações opcionais.',
    localCard4Title: 'Código Aberto Verificável',
    localCard4Text: 'Distribuído sob licença GNU GPL-3.0 com código-fonte público, hashes SHA-256 de verificação e transparência total.',
    galleryScreenshots: 'Capturas reais do aplicativo',
    galleryArtwork: 'Artes oficiais',
    capAwake: 'Tela principal (Android)',
    capChat: 'Chat lateral',
    capMenu: 'Menu rápido',
    capRest: 'Modo de descanso (Sleeping Mode)',
    capAmbient: 'Ilustração Ambient Glow',
    capIcon: 'Ícone oficial',
    codeEyebrow: 'Ambiente Windows x64',
    codeTitle: 'NIX Code',
    codeLead: 'Módulo de desenvolvimento integrado à edição Windows do NIX Amber, criado para trabalhar no seu workspace local com controle claro de permissões.',
    codeItem1Title: 'Workspace, Git, PowerShell e WSL',
    codeItem1Text: 'Opera exclusivamente nas pastas autorizadas por você, com suporte a terminal, inspeção de alterações e modelos locais GGUF.',
    codeItem2Title: 'Perfis granulares de permissão',
    codeItem2Text: 'Escolha entre Somente leitura, Assistido, Autônomo no workspace ou Avançado. Nada sai do computador sem consentimento explícito.',
    codeItem3Title: 'Disponível na Microsoft Store',
    codeItem3Text: 'Integrado oficialmente ao Nix Amber BETA para Windows 10 e 11 x64 na Microsoft Store (NIX LABS), gratuito e sob licença GNU GPL-3.0.',
    privacyEyebrow: 'Privacidade em primeiro lugar',
    privacyTitle: 'Privacidade e funcionamento offline',
    privacyLead: 'Projetado para funcionar offline desde o primeiro segundo. Sem login obrigatório, sem telemetria oculta e sem coleta silenciosa de conversas.',
    priv1Title: 'Zero telemetria oculta',
    priv1Text: 'Suas conversas, arquivos e memórias de projeto ficam armazenados apenas no seu aparelho.',
    priv2Title: 'Nuvem 100% opcional',
    priv2Text: 'Provedores opcionais (como Gemini ou pesquisa na web) começam desativados e exigem configuração ou aprovação explícita.',
    priv3Title: 'Credenciais protegidas',
    priv3Text: 'Chaves de API opcionais no Windows usam proteção criptográfica nativa (DPAPI) e nunca são embutidas nos instaladores.',
    dlEyebrow: 'Lojas e releases verificadas',
    dlTitle: 'Downloads',
    dlLead: 'Baixe o Nix Amber BETA diretamente na Microsoft Store para Windows ou as edições oficiais para Android no GitHub Releases.',
    dlStoreBadge: 'Windows 10 / 11 · Microsoft Store Oficial',
    dlMsStoreTitle: 'Nix Amber BETA — Microsoft Store Edition (Windows x64)',
    dlMsStoreText: 'Aplicativo oficial publicado pela NIX LABS na Microsoft Store. Inclui NIX e Amber com motores faciais oficiais, Micro-IA embutida, recomendador de modelos GGUF por hardware (CPU e GPU Vulkan) e módulo NIX Code integrado.',
    dlMsStoreMeta: 'Windows 10 / 11 (x64) · Gratuito · Atualizações pela Microsoft Store · GNU GPL-3.0',
    dlMsStoreBtn: 'Baixar na Microsoft Store',
    dlMsStorePrivacy: 'Política de Privacidade',
    dlStableBadge: 'Android ARM64 · Lançamento Principal (Public Beta)',
    dlNpuTitle: 'NIX.AI · Edição NPU (Android)',
    dlNpuText: 'Dispositivos Android ARM64 com Qualcomm Hexagon HTP v73 (ex.: Snapdragon 8 Gen 2).',
    dlUnivTitle: 'NIX.AI · Edição Universal (Android)',
    dlUnivText: 'Demais aparelhos Android ARM64 (Exynos, MediaTek, Tensor e outros Snapdragon) com inferência por CPU.',
    dlPreviewBadge: 'Pré-release · Versão de teste',
    dlBeta21Title: 'NIX & Amber 1.21.0 Beta 1 (Android)',
    dlBeta21Text: 'APK unificado de teste com NIX e Amber no mesmo aplicativo. Pode ser instalado ao lado da v1.20.0 com dados separados.',
    dlWinTitle: 'NIX Amber Windows Preview (x64)',
    dlWinText: 'Prévia experimental para Windows x64 com instalador Setup ou pacote portátil ZIP e motor Organic Face.',
    dlBtn: 'Baixar',
    dlWinSetup: 'Instalador x64 (.exe)',
    dlWinPortable: 'Portátil (.zip)',
    dlFootnote: 'Android ARM64 · Beta pública. Confira a compatibilidade e os hashes SHA-256 nas notas oficiais.',
    dlNotes: 'Notas da versão',
    dlLatest: 'Última release',
    dlCompat: 'Guia de compatibilidade',
    build: 'Build',
    faqTitle: 'Perguntas frequentes',
    commEyebrow: 'Ecossistema aberto',
    commTitle: 'GitHub, documentação e comunidade',
    commLead: 'Explore o código-fonte, acompanhe as branches oficiais, reporte bugs ou contribua com a evolução do NIX e da Amber.',
    polEyebrow: 'Transparência e licenças',
    polTitle: 'Política de privacidade',
    polText: 'A política de privacidade oficial bilíngue (PT-BR / EN-US) do NIX.AI e do Nix Amber BETA (NIX LABS) detalha exatamente o que fica armazenado localmente, como funcionam conexões opcionais e seus direitos de controle de dados.',
    polBtnLocal: 'Ler Política de Privacidade completa',
    polBtnGithub: 'Ver PRIVACY.md no GitHub',
    credit: '© NIX LABS · Desenvolvido no Brasil por Maicon · Publicador oficial na Microsoft Store · Derivado do Super-LOOI sob licença GNU GPL-3.0 · Tipografia Fredoka (SIL OFL 1.1).',
    modalTitle: 'Leve a dupla com você',
    modalDesc: 'Instale o Nix Amber BETA pela Microsoft Store no Windows ou baixe as edições oficiais para Android.',
    modalStoreBtn: 'Windows · Microsoft Store (Nix Amber BETA)',
    modalFine: 'Windows via Microsoft Store (NIX LABS) e APKs Android diretamente no GitHub Releases com verificação SHA-256.',
  },
  en: {
    title: 'NIX & Amber — Local AI Companions',
    description: 'Meet NIX and Amber: local-first AI companions powered by the official app face engines, privacy-first architecture, and open-source GPL-3.0 code.',
    skip: 'Skip to content',
    navHome: 'Home',
    navDuo: 'Duo',
    navStudio: 'Expression Studio',
    navLocal: 'Local AI',
    navCode: 'NIX Code',
    navDownloads: 'Downloads',
    navFaq: 'FAQ',
    downloadApp: 'Download app',
    heroSubtitle: 'Two smart companions. Always by your side. 💜',
    ctaMeet: 'Meet the duo',
    ctaReplay: 'Replay wakeup',
    hintMouse: 'Move your mouse and click the characters',
    hintTouch: 'Tap them or slide your finger',
    audioMute: 'Mute sound',
    audioUnmute: 'Enable sound',
    audioUnavailable: 'Audio unavailable',
    duoEyebrow: 'The companions',
    duoTitle: 'Meet the duo',
    nixHeadline: 'Curious, sharp and focused.',
    nixBio: 'NIX features rounded rectangular eyes, spring-driven organic physics, Thinking Mode 3.0 and the official lavender/cream palette. Chat offline with local models, work in NIX Code and query the web only with your permission.',
    amberHeadline: 'Warm, expressive and caring.',
    amberBio: 'Amber brings pastel pink eyes with her signature outer upper eyeliner, soft Ambient Glow, built-in facial Micro-AI and authentic kawaii gestures straight from the app.',
    duoCustomize: 'Customize colors',
    duoWallLight: 'Glow',
    duoWallSilk: 'Silk',
    duoPortrait: 'Portrait',
    duoLandscape: 'Landscape',
    duoEyeColor: 'Eye color',
    duoBgColor: 'Ambient light',
    duoTryHint: 'Tap the face, open chat, schedule or tap ⚙ inside the phone to try everything live.',
    ctaDownloadAndroid: 'View official downloads',
    studioEyebrow: 'Official app face engines in your browser',
    studioTitle: 'Expression Studio',
    studioLead: 'Every expression and reaction below is rendered live by the real application modules (amber-expressions.mjs, amber-art.mjs and NixOrganicFace) — no remakes, GIFs or videos. Hover, click or tap any card.',
    microTitle: 'Test the built-in Micro-AI live',
    microLead: 'The exact local classifier (< 15 KB, < 1 ms) that runs offline inside the app:',
    microPlaceholder: 'Type a phrase (e.g. "crash bug", "120 GB", "search the web", "kawaii")…',
    microReset: 'Neutral',
    filterExpressions: 'Official Expressions',
    filterReactions: 'Micro-AI Reactions',
    filterOrganic: 'Organic Face & Sleep',
    filterAll: 'All',
    localEyebrow: 'Local-first architecture',
    localTitle: 'Local Artificial Intelligence',
    localLead: 'Run GGUF models directly on your device — no mandatory account, no subscription and no cloud dependency required to chat.',
    localCard1Title: 'GGUF Models & llama.cpp',
    localCard1Text: 'Local inference via CPU or Vulkan GPU acceleration on Windows, and Qualcomm Hexagon HTP v73 NPU / ARM64 CPU on Android.',
    localCard2Title: 'Built-in Facial Micro-AI',
    localCard2Text: 'Ultra-lightweight local classifier (< 15 KB, < 1 ms, zero downloads) reacting live to web search, coding, errors, huge files and affection.',
    localCard3Title: 'Voice, Vision & Presence',
    localCard3Text: 'In NIX.AI v1.20.0 for Android, interact via offline text and voice, local vision, mini-agenda and optional integrations.',
    localCard4Title: 'Verifiable Open Source',
    localCard4Text: 'Distributed under GNU GPL-3.0 with public source code, SHA-256 verification checksums and full transparency.',
    galleryScreenshots: 'Real app screenshots',
    galleryArtwork: 'Official artwork',
    capAwake: 'Main screen (Android)',
    capChat: 'Side chat',
    capMenu: 'Quick menu',
    capRest: 'Sleeping Mode',
    capAmbient: 'Ambient Glow illustration',
    capIcon: 'Official app icon',
    codeEyebrow: 'Windows x64 environment',
    codeTitle: 'NIX Code',
    codeLead: 'Integrated developer workspace for the Windows edition of NIX Amber, built to assist inside your local workspace with strict permission profiles.',
    codeItem1Title: 'Workspace, Git, PowerShell & WSL',
    codeItem1Text: 'Scoped strictly to folders you authorize, with terminal support, change inspection and local GGUF models.',
    codeItem2Title: 'Granular permission profiles',
    codeItem2Text: 'Choose Read-only, Assisted, Autonomous in workspace or Advanced. Nothing leaves your PC without explicit consent.',
    codeItem3Title: 'Available on Microsoft Store',
    codeItem3Text: 'Officially bundled inside Nix Amber BETA for Windows 10 and 11 x64 on the Microsoft Store (NIX LABS), free and open-source under GNU GPL-3.0.',
    privacyEyebrow: 'Privacy first',
    privacyTitle: 'Privacy & offline operation',
    privacyLead: 'Built to work offline from the very first second. No mandatory login, no hidden telemetry and no silent conversation harvesting.',
    priv1Title: 'Zero hidden telemetry',
    priv1Text: 'Your chats, files and project memories stay strictly on your device.',
    priv2Title: '100% optional cloud',
    priv2Text: 'Optional providers (such as Gemini or web lookup) are disabled by default and require explicit setup or approval.',
    priv3Title: 'Protected credentials',
    priv3Text: 'Optional API keys on Windows are encrypted locally with native Windows DPAPI and never embedded in packages.',
    dlEyebrow: 'Verified stores & releases',
    dlTitle: 'Downloads',
    dlLead: 'Get Nix Amber BETA directly from the Microsoft Store for Windows or download the official Android builds from GitHub Releases.',
    dlStoreBadge: 'Windows 10 / 11 · Official Microsoft Store',
    dlMsStoreTitle: 'Nix Amber BETA — Microsoft Store Edition (Windows x64)',
    dlMsStoreText: 'Official app published by NIX LABS on the Microsoft Store. Includes NIX and Amber with official face engines, built-in Micro-AI, hardware-aware GGUF model advisor (CPU & Vulkan GPU) and integrated NIX Code.',
    dlMsStoreMeta: 'Windows 10 / 11 (x64) · Free · Automatic Microsoft Store updates · GNU GPL-3.0',
    dlMsStoreBtn: 'Get it from Microsoft Store',
    dlMsStorePrivacy: 'Privacy Policy',
    dlStableBadge: 'Android ARM64 · Main Release (Public Beta)',
    dlNpuTitle: 'NIX.AI · NPU Edition (Android)',
    dlNpuText: 'Compatible Qualcomm Hexagon HTP v73 Android ARM64 devices (e.g. Snapdragon 8 Gen 2).',
    dlUnivTitle: 'NIX.AI · Universal Edition (Android)',
    dlUnivText: 'Other Android ARM64 devices (Exynos, MediaTek, Tensor and other Snapdragon) with CPU inference.',
    dlPreviewBadge: 'Pre-release · Test build',
    dlBeta21Title: 'NIX & Amber 1.21.0 Beta 1 (Android)',
    dlBeta21Text: 'Unified test APK with both NIX and Amber in one app. Installs alongside v1.20.0 with separate data.',
    dlWinTitle: 'NIX Amber Windows Preview (x64)',
    dlWinText: 'Experimental Windows x64 preview with Setup installer or portable ZIP and the official Organic Face engine.',
    dlBtn: 'Download',
    dlWinSetup: 'x64 Installer (.exe)',
    dlWinPortable: 'Portable (.zip)',
    dlFootnote: 'Android ARM64 · Public Beta. Check device compatibility and SHA-256 hashes in the official release notes.',
    dlNotes: 'Release notes',
    dlLatest: 'Latest release',
    dlCompat: 'Compatibility guide',
    build: 'Build',
    faqTitle: 'Frequently asked questions',
    commEyebrow: 'Open ecosystem',
    commTitle: 'GitHub, documentation & community',
    commLead: 'Browse the source code, follow official branches, report issues or contribute to NIX and Amber.',
    polEyebrow: 'Transparency & licenses',
    polTitle: 'Privacy policy',
    polText: 'The official bilingual (PT-BR / EN-US) privacy policy for NIX.AI and Nix Amber BETA (NIX LABS) explains exactly what stays local, how optional network features work and how you control your data.',
    polBtnLocal: 'Read full Privacy Policy',
    polBtnGithub: 'View PRIVACY.md on GitHub',
    credit: '© NIX LABS · Developed in Brazil by Maicon · Official Microsoft Store publisher · Derived from Super-LOOI under GNU GPL-3.0 · Fredoka font (SIL OFL 1.1).',
    modalTitle: 'Take the duo with you',
    modalDesc: 'Install Nix Amber BETA from the Microsoft Store on Windows or download the official Android editions.',
    modalStoreBtn: 'Windows · Microsoft Store (Nix Amber BETA)',
    modalFine: 'Windows via Microsoft Store (NIX LABS) and Android APKs directly from GitHub Releases with SHA-256 verification.',
  },
};

const $ = (sel) => document.querySelector(sel);
const all = (sel) => Array.from(document.querySelectorAll(sel));

let language = 'pt-BR';
let currentRelease = fallback;

try {
  const stored = localStorage.getItem('nix-site-locale');
  if (stored && Object.hasOwn(STRINGS, stored)) language = stored;
} catch {}

const t = (key) => STRINGS[language][key] ?? STRINGS['pt-BR'][key] ?? key;

function drawRelease() {
  const fmtSize = new Intl.NumberFormat(language, { maximumFractionDigits: 0 });
  for (const name of ['npu', 'universal']) {
    const link = document.getElementById(name);
    const sizeEl = document.getElementById(`${name}-size`);
    if (link) link.href = editionUrl(currentRelease, name);
    if (sizeEl) sizeEl.textContent = `${fmtSize.format(currentRelease.editions[name].size / 1_000_000)} MB`;
  }
  const notes = document.getElementById('notes');
  if (notes) notes.href = notesUrl(currentRelease);
  const compat = document.getElementById('compatibility');
  if (compat) {
    compat.href = `https://github.com/ELRAPOZITO/NIX.AI-um-companheiro-para-seu-desktop/blob/v${currentRelease.version}/COMPATIBILITY.md`;
  }
  const info = document.getElementById('release-info');
  if (info) {
    const fmtDate = new Intl.DateTimeFormat(language, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC',
    });
    info.textContent = [
      `v${currentRelease.version}`,
      currentRelease.build && `${t('build')} ${currentRelease.build}`,
      currentRelease.date && fmtDate.format(new Date(currentRelease.date)),
    ]
      .filter(Boolean)
      .join(' · ');
  }
}

const hero = mountHero();
const studio = mountExpressionStudio({ getLocale: () => language });
const cursor = mountCustomCursor();
const scrollbar = mountOverlayScrollbar();
let duoPhone = null;

function applyLocale() {
  document.documentElement.lang = language;
  const localeBtn = $('#locale');
  if (localeBtn) {
    localeBtn.textContent = language === 'en' ? 'EN' : 'PT-BR';
    localeBtn.title = language === 'en' ? 'Mudar para Português (BR)' : 'Switch to English';
    localeBtn.setAttribute('aria-label', localeBtn.title);
  }
  document.title = t('title');
  const desc = document.querySelector('meta[name="description"]');
  if (desc) desc.content = t('description');

  for (const el of all('[data-text]')) {
    el.textContent = t(el.dataset.text);
  }
  for (const el of all('[data-placeholder]')) {
    el.placeholder = t(el.dataset.placeholder);
  }

  hero?.audio.setLabels({
    mute: t('audioMute'),
    unmute: t('audioUnmute'),
    unavailable: t('audioUnavailable'),
  });
  studio?.updateLocale();
  duoPhone?.updateLocale();
  drawRelease();
}

$('#locale')?.addEventListener('click', () => {
  language = language === 'pt-BR' ? 'en' : 'pt-BR';
  try {
    localStorage.setItem('nix-site-locale', language);
  } catch {}
  applyLocale();
});

// Menu mobile (reaproveitado de NIX-Amber-Site.html)
const menuBtn = $('.toggle');
const navEl = $('#navigation');
function toggleMenu(open) {
  if (!navEl || !menuBtn) return;
  navEl.classList.toggle('open', open);
  menuBtn.setAttribute('aria-expanded', String(open));
  menuBtn.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  menuBtn.querySelector('use')?.setAttribute('href', open ? '#close' : '#menu');
}
menuBtn?.addEventListener('click', () => toggleMenu(!navEl?.classList.contains('open')));
document.addEventListener('click', (e) => {
  if (menuBtn && navEl && !menuBtn.contains(e.target) && !navEl.contains(e.target) && navEl.classList.contains('open')) {
    toggleMenu(false);
  }
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && navEl?.classList.contains('open')) {
    toggleMenu(false);
    menuBtn?.focus();
  }
});
all('#navigation a').forEach((link) => {
  link.addEventListener('click', () => toggleMenu(false));
});

// Seletor Conheça a dupla sincronizado com o celular Android interativo
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
const explore = $('.explore');

function selectDuoCompanion(who, { fromPhone = false } = {}) {
  if (!explore) return;
  const target = who === 'nix' ? 'nix' : 'amber';
  const changed = explore.dataset.who !== target;
  explore.dataset.who = target;
  all('[data-choose]').forEach((item) => item.setAttribute('aria-pressed', String(item.dataset.choose === target)));
  for (const id of ['nix', 'amber']) {
    const bio = $(`#about-${id}`);
    if (bio) bio.hidden = id !== target;
  }
  if (!fromPhone) {
    duoPhone?.setPersona(target, { silent: true });
  }
  if (changed && !reduced.matches) {
    for (const el of [$('.bio')]) {
      el?.animate(
        [
          { transform: 'translateY(8px)', opacity: 0.4 },
          { transform: 'none', opacity: 1 },
        ],
        { duration: 300, easing: 'ease-out' }
      );
    }
  }
}

duoPhone = mountDuoPhone({
  getLocale: () => language,
  onPersonaSync: (who) => selectDuoCompanion(who, { fromPhone: true }),
});

all('[data-choose]').forEach((btn) => {
  btn.addEventListener('click', () => selectDuoCompanion(btn.dataset.choose));
});

// Modal de download (reaproveitado de NIX-Amber-Site.html)
const modal = $('#get');
all('[data-download]').forEach((el) => {
  el.addEventListener('click', () => {
    modal?.showModal();
    hero?.setPointerInactive();
  });
});
$('.close')?.addEventListener('click', () => modal?.close());
modal?.addEventListener('click', (e) => {
  if (e.target === modal) modal.close();
});
modal?.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', () => modal.close());
});

applyLocale();
refreshRelease((latest) => {
  currentRelease = latest;
  drawRelease();
});

// Exposição limpa para inspeção/diagnóstico automatizado no navegador
window.__NIX_SITE__ = {
  hero,
  duoPhone,
  studio,
  cursor,
  scrollbar,
  getLocale: () => language,
};
