import { mountFace } from "./face.js";
import { editionUrl, fallback, notesUrl, refreshRelease } from "./release.js";

const strings = {
  en: {
    title: "NIX.AI — Your local AI companion",
    description: "Meet NIX.AI, your local AI companion for Android. Intelligence, personality and privacy.",
    skip: "Skip to content", navigation: "Main navigation", language: "Language", github: "NIX.AI on GitHub",
    features: "Features", download: "Download", face: "The animated golden face of NIX",
    eyebrow: "YOUR LOCAL AI COMPANION", headline: "More than a chatbot.", subtitle: "Intelligence. Personality. Privacy.",
    downloadNix: "Download NIX", hello: "Say hello 👋", back: "Back to neutral", prompt: "Say hello to NIX.", greeted: "NIX says hello! 💛",
    meet: "Meet your new companion.", localTitle: "Local AI", localText: "Intelligence that runs on your device.",
    privacyFeatureTitle: "Privacy", privacyFeatureText: "Stay in control of your data.",
    voiceTitle: "Voice & Vision", voiceText: "Interact through voice and vision.",
    kawaiiTitle: "Kawaii Engine", kawaiiText: "Expressive animations with personality.",
    edition: "Choose your edition", npuTitle: "NPU Edition", npuText: "Compatible Qualcomm devices",
    universalTitle: "Universal Edition", universalText: "ARM64 · CPU inference",
    npuDownload: "Download the NPU APK", universalDownload: "Download the Universal APK",
    beta: "Android ARM64 · Public Beta. Check device compatibility in the release notes.",
    build: "Build", releaseNotes: "Release notes", latest: "Latest release", compatibility: "Compatibility guide",
    studioNote: "A visual demo of the expressions. Android AI models run in the app.",
    expression: "Expression", speed: "Speed", neutral: "Neutral", wink: "Wink", wave: "Wave", peace: "Peace sign",
    celebrate: "Celebrate", shy: "Shy", sleep: "Resting", cool: "Cool Charm",
    play: "Play", pause: "Pause", resume: "Resume", reset: "Reset", playing: "Playing",
    gallery: "Gallery", screenshots: "App screenshots", artwork: "Promotional artwork", awake: "Main screen",
    chat: "Side chat", menu: "Quick menu", rest: "Sleeping Mode", ambient: "Ambient Glow illustration", appIcon: "Official app icon",
    credit: "Developed in Brazil 🇧🇷 by Maicon.", githubFooter: "GitHub", feedback: "Feedback",
    feedbackCenter: "Feedback Center", privacy: "Privacy", license: "GPL-3.0 License",
  },
  "pt-BR": {
    title: "NIX.AI — Seu companheiro de IA local",
    description: "Conheça o NIX.AI, seu companheiro de IA local para Android. Inteligência, personalidade e privacidade.",
    skip: "Ir para o conteúdo", navigation: "Navegação principal", language: "Idioma", github: "NIX.AI no GitHub",
    features: "Recursos", download: "Download", face: "O rosto dourado animado do NIX",
    eyebrow: "SEU COMPANHEIRO DE IA LOCAL", headline: "Mais que um chatbot.", subtitle: "Inteligência. Personalidade. Privacidade.",
    downloadNix: "Baixar NIX", hello: "Diga olá 👋", back: "Voltar ao neutro", prompt: "Diga olá ao NIX.", greeted: "O NIX disse olá! 💛",
    meet: "Conheça seu novo companheiro.", localTitle: "IA local", localText: "Inteligência que roda no seu dispositivo.",
    privacyFeatureTitle: "Privacidade", privacyFeatureText: "Tenha controle sobre seus dados.",
    voiceTitle: "Voz e visão", voiceText: "Interaja por voz e visão.",
    kawaiiTitle: "Motor Kawaii", kawaiiText: "Animações expressivas e cheias de personalidade.",
    edition: "Escolha sua edição", npuTitle: "Edição NPU", npuText: "Dispositivos Qualcomm compatíveis",
    universalTitle: "Edição Universal", universalText: "ARM64 · Inferência por CPU",
    npuDownload: "Baixar o APK NPU", universalDownload: "Baixar o APK Universal",
    beta: "Android ARM64 · Beta pública. Confira a compatibilidade nas notas da versão.",
    build: "Build", releaseNotes: "Notas da versão", latest: "Última versão", compatibility: "Guia de compatibilidade",
    studioNote: "Uma demonstração visual das expressões. Os modelos de IA Android rodam no aplicativo.",
    expression: "Expressão", speed: "Velocidade", neutral: "Neutro", wink: "Piscadinha", wave: "Aceno", peace: "Sinal de paz",
    celebrate: "Comemoração", shy: "Timidez", sleep: "Repouso", cool: "Cool Charm",
    play: "Reproduzir", pause: "Pausar", resume: "Continuar", reset: "Voltar ao neutro", playing: "Reproduzindo",
    gallery: "Galeria", screenshots: "Capturas do aplicativo", artwork: "Artes promocionais", awake: "Tela principal",
    chat: "Chat lateral", menu: "Menu rápido", rest: "Modo de descanso", ambient: "Ilustração Ambient Glow", appIcon: "Ícone oficial",
    credit: "Desenvolvido no Brasil 🇧🇷 por Maicon.", githubFooter: "GitHub", feedback: "Feedback",
    feedbackCenter: "Central de feedback", privacy: "Privacidade", license: "Licença GPL-3.0",
  },
};

const $ = (id) => document.getElementById(id);
const languageControl = $("locale");
const helloButton = $("hello");
const studioPlay = $("play");
const studioPose = $("pose");
const status = $("studio-status");
const studio = $("studio-panel");
let language = "en";
let release = fallback;
let greeted = false;
let playback = "idle";
try {
  const stored = localStorage.getItem("nix-site-locale");
  if (Object.hasOwn(strings, stored)) language = stored;
} catch {}

const translated = (key) => strings[language][key];

function drawRelease() {
  const size = new Intl.NumberFormat(language, { maximumFractionDigits: 0 });
  for (const name of ["npu", "universal"]) {
    $(name).href = editionUrl(release, name);
    $(name + "-size").textContent = size.format(release.editions[name].size / 1_000_000) + " MB";
  }
  $("notes").href = notesUrl(release);
  const compatibility = $("compatibility");
  compatibility.href = "https://github.com/ELRAPOZITO/NIX.AI-um-companheiro-para-seu-desktop/blob/v" + release.version + "/COMPATIBILITY.md";
  const formatDate = new Intl.DateTimeFormat(language, { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" });
  $("release-info").textContent = [
    release.version,
    release.build && translated("build") + " " + release.build,
    release.date && formatDate.format(new Date(release.date)),
  ].filter(Boolean).join(" · ");
}

function drawControls() {
  helloButton.textContent = translated(greeted ? "back" : "hello");
  helloButton.setAttribute("aria-pressed", String(greeted));
  $("hint").textContent = translated(greeted ? "greeted" : "prompt");
  const playLabel = playback === "playing" ? "pause" : playback === "paused" ? "resume" : "play";
  studioPlay.textContent = translated(playLabel);
  status.textContent = playback === "idle" ? "" : translated("playing") + " · " + translated(studioPose.value);
}

function setLocale() {
  document.documentElement.lang = language;
  languageControl.value = language;
  document.title = translated("title");
  document.querySelector('meta[name="description"]').content = translated("description");
  for (const element of document.querySelectorAll("[data-text]")) element.textContent = translated(element.dataset.text);
  for (const element of document.querySelectorAll("[data-label]")) element.setAttribute("aria-label", translated(element.dataset.label));
  for (const element of document.querySelectorAll("[data-alt]")) element.alt = translated(element.dataset.alt);
  drawControls();
  drawRelease();
}

const face = mountFace(() => {
  playback = "idle";
  drawControls();
});
helloButton.addEventListener("click", () => {
  greeted = !greeted;
  playback = "idle";
  if (greeted) face.play("wink", true);
  else face.reset();
  drawControls();
});
studioPlay.addEventListener("click", () => {
  if (playback === "playing") {
    playback = "paused";
    face.pause(true);
  } else if (playback === "paused") {
    playback = "playing";
    face.pause(false);
  } else {
    greeted = false;
    face.play(studioPose.value, false, Number($("speed").value));
    if (studioPose.value !== "neutral" && !face.reduced()) playback = "playing";
  }
  drawControls();
});
function resetStudio() {
  greeted = false;
  playback = "idle";
  face.reset();
  drawControls();
}
studioPose.addEventListener("change", resetStudio);
$("reset").addEventListener("click", resetStudio);
$("speed").addEventListener("change", () => face.setSpeed(Number($("speed").value)));
studio.addEventListener("toggle", () => {
  if (!studio.open && !greeted) resetStudio();
});
languageControl.addEventListener("change", () => {
  language = languageControl.value;
  try { localStorage.setItem("nix-site-locale", language); } catch {}
  setLocale();
});
setLocale();
refreshRelease((latest) => {
  release = latest;
  drawRelease();
});
