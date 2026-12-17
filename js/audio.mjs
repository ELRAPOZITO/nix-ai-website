/**
 * Ambientação sonora procedural e efeitos suaves de despertar/interação.
 * Reaproveitado diretamente de NIX-Amber-Site.html (tone, melody, toggle).
 * Sempre inicia desativado e só habilita por interação explícita do visitante.
 */

export function createAmbientAudio(button, isHeroVisible) {
  let context = null;
  let master = null;
  let sound = false;
  let ambient = 0;

  function tone(freq, len = 0.34, delay = 0, level = 0.13) {
    if (!sound || !context || !master) return;
    const wave = context.createOscillator();
    const amp = context.createGain();
    const t = context.currentTime + delay;
    wave.type = 'sine';
    wave.frequency.value = freq;
    amp.gain.setValueAtTime(0, t);
    amp.gain.linearRampToValueAtTime(level, t + 0.03);
    amp.gain.exponentialRampToValueAtTime(0.00001, t + len);
    wave.connect(amp).connect(master);
    wave.start(t);
    wave.stop(t + len + 0.01);
  }

  function melody() {
    if (!sound || document.hidden || !isHeroVisible()) return;
    const notes = [261.63, 329.63, 392, 493.88, 587.33, 659.25];
    tone(notes[(Math.random() * 6) | 0], 2.7, 0, 0.022);
    tone(notes[(Math.random() * 6) | 0] / 2, 3.1, 0.58, 0.022);
  }

  function updateButtonLabels(labels) {
    if (!button) return;
    const label = sound ? labels.mute : labels.unmute;
    button.setAttribute('aria-pressed', String(sound));
    button.title = label;
    button.setAttribute('aria-label', label);
    const use = button.querySelector('use');
    if (use) use.setAttribute('href', sound ? '#sound' : '#mute');
  }

  let currentLabels = { unmute: 'Ativar som', mute: 'Desativar som', unavailable: 'Áudio indisponível' };

  button?.addEventListener('click', async () => {
    try {
      if (!context) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        context = new AudioCtx();
        master = context.createGain();
        master.gain.value = 0;
        master.connect(context.destination);
      }
      if (!sound) await context.resume();
      sound = !sound;
      master.gain.setTargetAtTime(sound ? 0.55 : 0, context.currentTime, 0.06);
      updateButtonLabels(currentLabels);
      clearInterval(ambient);
      if (sound) {
        tone(523, 0.6);
        tone(784, 1, 0.16);
        ambient = window.setInterval(melody, 3300);
      }
    } catch {
      if (button) {
        button.title = currentLabels.unavailable;
        button.setAttribute('aria-label', currentLabels.unavailable);
      }
    }
  });

  return {
    tone,
    melody,
    isEnabled: () => sound,
    setLabels(labels) {
      currentLabels = { ...currentLabels, ...labels };
      updateButtonLabels(currentLabels);
    },
  };
}
