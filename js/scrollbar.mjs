/**
 * Barra de rolagem lateral overlay transparente (NIX & Amber).
 *
 * Por ficar dentro do DOM (z-index abaixo do cursor personalizado), permite:
 * - Fundo 100% transparente sobre o cenário cósmico estrelado (sem faixa cinza/opaca).
 * - Cursor personalizado NIX & Amber sempre visível por cima da barra.
 * - Arraste suave na alça (pointer capture) e clique no trilho para rolar.
 * - Atualização automática em resize, abertura de FAQ e filtros do Expression Studio.
 * - Oculta automaticamente em dispositivos touch (pointer: coarse).
 */

export function mountOverlayScrollbar() {
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
  if (!fine.matches) return null;

  const track = document.createElement('div');
  track.className = 'nix-scrollbar';
  track.setAttribute('aria-hidden', 'true');

  const thumb = document.createElement('div');
  thumb.className = 'nix-scrollbar-thumb';
  track.appendChild(thumb);
  document.body.appendChild(track);
  document.documentElement.classList.add('has-overlay-scrollbar');

  let dragging = false;
  let dragStartY = 0;
  let dragStartScroll = 0;
  let thumbHeight = 64;
  let maxThumbTop = 1;
  let maxScroll = 0;
  let scrollHideTimer = 0;
  let rafPending = false;

  function sync() {
    rafPending = false;
    const doc = document.documentElement;
    const viewH = window.innerHeight;
    const scrollH = Math.max(doc.scrollHeight, document.body.scrollHeight);
    maxScroll = Math.max(0, scrollH - viewH);

    if (maxScroll <= 2) {
      track.hidden = true;
      return;
    }
    track.hidden = false;

    const trackH = track.clientHeight || Math.max(120, viewH - 16);
    const ratio = viewH / scrollH;
    thumbHeight = Math.max(46, Math.min(trackH * 0.6, Math.round(trackH * ratio)));
    maxThumbTop = Math.max(1, trackH - thumbHeight);

    const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    const top = progress * maxThumbTop;

    thumb.style.height = `${thumbHeight}px`;
    thumb.style.transform = `translate3d(0, ${top.toFixed(1)}px, 0)`;
  }

  function scheduleSync() {
    if (!rafPending) {
      rafPending = true;
      requestAnimationFrame(sync);
    }
  }

  function flashActive() {
    track.classList.add('is-scrolling');
    clearTimeout(scrollHideTimer);
    scrollHideTimer = window.setTimeout(() => {
      if (!dragging) track.classList.remove('is-scrolling');
    }, 900);
  }

  window.addEventListener(
    'scroll',
    () => {
      scheduleSync();
      flashActive();
    },
    { passive: true }
  );
  window.addEventListener('resize', scheduleSync, { passive: true });

  if ('ResizeObserver' in window) {
    const ro = new ResizeObserver(scheduleSync);
    ro.observe(document.documentElement);
    ro.observe(document.body);
  }

  // Arrastar a alça da barra com precisão
  thumb.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    dragging = true;
    dragStartY = e.clientY;
    dragStartScroll = window.scrollY;
    track.classList.add('is-dragging', 'is-scrolling');
    document.body.classList.add('is-scrollbar-dragging');
    try {
      thumb.setPointerCapture(e.pointerId);
    } catch {}
  });

  thumb.addEventListener('pointermove', (e) => {
    if (!dragging || maxScroll <= 0) return;
    const deltaY = e.clientY - dragStartY;
    const nextScroll = dragStartScroll + (deltaY / maxThumbTop) * maxScroll;
    window.scrollTo({ top: Math.max(0, Math.min(maxScroll, nextScroll)), behavior: 'instant' });
  });

  function stopDrag(e) {
    if (!dragging) return;
    dragging = false;
    track.classList.remove('is-dragging');
    document.body.classList.remove('is-scrollbar-dragging');
    try {
      thumb.releasePointerCapture(e.pointerId);
    } catch {}
    flashActive();
  }

  thumb.addEventListener('pointerup', stopDrag);
  thumb.addEventListener('pointercancel', stopDrag);

  // Clique direto no trilho transparente rola suavemente para a altura clicada
  track.addEventListener('pointerdown', (e) => {
    if (e.target === thumb || e.button !== 0 || maxScroll <= 0) return;
    const rect = track.getBoundingClientRect();
    const clickY = e.clientY - rect.top - thumbHeight / 2;
    const progress = Math.min(1, Math.max(0, clickY / maxThumbTop));
    window.scrollTo({ top: progress * maxScroll, behavior: 'smooth' });
    flashActive();
  });

  const onMediaChange = () => {
    if (!fine.matches) {
      track.hidden = true;
      document.documentElement.classList.remove('has-overlay-scrollbar');
    } else {
      document.documentElement.classList.add('has-overlay-scrollbar');
      scheduleSync();
    }
  };
  fine.addEventListener('change', onMediaChange);

  sync();

  return {
    sync,
    getState: () => ({
      visible: !track.hidden,
      thumbRect: thumb.getBoundingClientRect().toJSON(),
      trackRect: track.getBoundingClientRect().toJSON(),
    }),
  };
}
