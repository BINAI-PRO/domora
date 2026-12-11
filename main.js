const paths = {
  shield: '<path d="M12 3 4.5 6v5.5c0 4.3 3 7.5 7.5 9.5 4.5-2 7.5-5.2 7.5-9.5V6L12 3Z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
  home: '<path d="m3 10 9-7 9 7M5 9v11h14V9M9 20v-7h6v7"/>',
  chart: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M7 16v-4m5 4V7m5 9v-6"/>',
  people: '<circle cx="9" cy="8" r="3"/><path d="M3 21v-3a6 6 0 0 1 12 0v3m1-16a3 3 0 0 1 0 6m3 10v-3a6 6 0 0 0-3-5"/>',
  tool: '<path d="M14 6a5 5 0 0 0-6 6L3 17a2.8 2.8 0 0 0 4 4l5-5a5 5 0 0 0 6-6l-4 3-3-3 3-4Z"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 11h18m-13 4h2m4 0h2m-8 3h2"/>',
  wallet: '<path d="M20 8V5a2 2 0 0 0-2-2H6a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h14V8H6a2 2 0 0 1 0-4m14 9h-5v5h5"/><path d="M17 15.5h.01"/>',
  alert: '<path d="M12 3 4.5 6v5.5c0 4.3 3 7.5 7.5 9.5 4.5-2 7.5-5.2 7.5-9.5V6L12 3Zm0 5v5m0 3h.01"/>',
  file: '<path d="M14 3H5v18h14V8Zm0 0v5h5M8 12h8m-8 4h8"/>',
  qr: '<path d="M3 3h6v6H3Zm12 0h6v6h-6ZM3 15h6v6H3Zm12 0h3v3h3v3h-6v-3m6-6v3M12 3v3m0 6h3m-3 3v6"/>',
  box: '<path d="m12 3 9 5-9 5-9-5 9-5Zm9 5v10l-9 5-9-5V8m9 5v10M7.5 5.5l9 5"/>',
  bell: '<path d="M5 16h14l-2-3V9a5 5 0 0 0-10 0v4l-2 3Zm5 4h4M12 2v2"/>',
};
document.querySelectorAll('[data-icon]').forEach(element => {
  element.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${paths[element.dataset.icon] || paths.home}</svg>`;
});
document.querySelector('#year').textContent = new Date().getFullYear();

// Mobile navigation keeps the same destinations and restores focus on Escape.
const menu = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');
function closeMenu() {
  menu.setAttribute('aria-expanded', 'false');
  menu.setAttribute('aria-label', 'Abrir menú');
  navigation.classList.remove('is-open');
}
menu.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') !== 'true';
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  navigation.classList.toggle('is-open', open);
});
navigation.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('click', event => {
  if (!event.target.closest('.header')) closeMenu();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    menu.focus();
  }
});
matchMedia('(min-width: 851px)').addEventListener('change', closeMenu);

// One expanded module at a time. Images remain available to a native lightbox.
const features = [...document.querySelectorAll('[data-feature]')];
features.forEach(detail => detail.addEventListener('toggle', () => {
  if (!detail.open) return;
  features.forEach(other => { if (other !== detail) other.open = false; });
}));

// Converted introductory animation crossfades only once the next video plays.
// No visible pause control, as requested; respect OS reduced-motion preferences.
const ambient = document.querySelector('#ambient-video');
const intro = document.querySelector('#intro-video');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const ambientStartTime = 16;
ambient.loop = false;
let ambientLoading = false;
let ambientPrepared = false;
let introductionFinished = false;
let inView = true;
let viewerOpen = false;
function syncMotion() {
  const canPlay = !reducedMotion.matches && inView && !document.hidden && !viewerOpen;
  const active = introductionFinished ? ambient : intro;
  const inactive = introductionFinished ? intro : ambient;
  inactive.pause();
  if (canPlay && active === ambient && !ambientPrepared) {
    if (!ambientLoading) {
      ambientLoading = true;
      ambient.preload = 'auto';
      ambient.load();
    }
    return;
  }
  if (canPlay) active.play().catch(() => {});
  else active.pause();
}
intro.addEventListener('ended', () => { introductionFinished = true; syncMotion(); });
intro.addEventListener('error', () => { introductionFinished = true; syncMotion(); });
ambient.addEventListener('loadedmetadata', () => { ambient.currentTime = ambientStartTime; });
ambient.addEventListener('seeked', () => { ambientPrepared = true; syncMotion(); });
ambient.addEventListener('ended', () => {
  ambientPrepared = false;
  ambient.currentTime = ambientStartTime;
});
ambient.addEventListener('playing', () => intro.classList.add('is-hidden'));
new IntersectionObserver(entries => {
  inView = entries[0].isIntersecting;
  syncMotion();
}, { threshold: .05 }).observe(document.querySelector('.hero-media'));
document.addEventListener('visibilitychange', syncMotion);
reducedMotion.addEventListener('change', syncMotion);

// Data packets follow the approved illustration's routes. The logo is the
// original transparent asset, independently scaled without changing lettering.
const connectivity = document.querySelector('.connectivity-visual');
const connectivityArt = connectivity.querySelector('.connectivity-art');
const connectivityStage = document.querySelector('.connectivity-stage');
const connectivityDialog = document.querySelector('#connectivity-dialog');
const connectivityViewport = connectivityDialog.querySelector('.connectivity-dialog-viewport');
const connectivityExpand = document.querySelector('.connectivity-expand');
const routeModels = new Map();
connectivity.querySelectorAll('[id^="orbit-route-"]').forEach(path => {
  routeModels.set(path.id.replace('orbit-route-', ''), { path, length: path.getTotalLength() });
});
connectivity.querySelectorAll('[data-orbit-icon]').forEach(element => {
  element.innerHTML = `<g class="orbit-token-ink" transform="translate(-12 -12)">${paths[element.dataset.orbitIcon] || paths.file}</g>`;
});
const packets = [...connectivity.querySelectorAll('[data-orbit-route]')].map(element => ({
  element,
  route: routeModels.get(element.dataset.orbitRoute),
  duration: Number(element.dataset.orbitDuration) * 1000,
  phase: Number(element.dataset.orbitPhase),
}));
let connectivityVisible = false;
let connectivityFrame = null;
let connectivityLastTime = null;
let connectivityElapsed = 0;
function paintConnectivity(time) {
  packets.forEach(({ element, route, duration, phase }) => {
    const progress = (time / duration + phase) % 1;
    const point = route.path.getPointAtLength(progress * route.length);
    element.setAttribute('transform', `translate(${point.x.toFixed(2)} ${point.y.toFixed(2)})`);
    element.setAttribute('opacity', Math.min(1, progress / .06, (1 - progress) / .06).toFixed(2));
  });
}
function drawConnectivity(time) {
  if (connectivityLastTime !== null) connectivityElapsed += Math.min(100, time - connectivityLastTime);
  connectivityLastTime = time;
  paintConnectivity(connectivityElapsed);
  connectivityFrame = requestAnimationFrame(drawConnectivity);
}
function syncConnectivity() {
  const ready = connectivityArt.complete && connectivityArt.naturalWidth > 0;
  connectivity.classList.toggle('is-ready', ready);
  const canRun = ready && !reducedMotion.matches && !document.hidden
    && (connectivityVisible || connectivityDialog.open)
    && (!viewerOpen || connectivityDialog.open);
  if (canRun && connectivityFrame === null) {
    connectivityLastTime = null;
    connectivityFrame = requestAnimationFrame(drawConnectivity);
  } else if (!canRun && connectivityFrame !== null) {
    cancelAnimationFrame(connectivityFrame);
    connectivityFrame = null;
    connectivityLastTime = null;
  }
}
paintConnectivity(0);
connectivityArt.addEventListener('load', syncConnectivity);
document.addEventListener('visibilitychange', syncConnectivity);
reducedMotion.addEventListener('change', syncConnectivity);
new IntersectionObserver(entries => {
  connectivityVisible = entries[0].isIntersecting;
  syncConnectivity();
}, { threshold: .03 }).observe(connectivity);
connectivityExpand.addEventListener('click', () => {
  viewerOpen = true;
  document.body.classList.add('viewer-open');
  connectivityDialog.showModal();
  connectivityViewport.append(connectivity);
  // Keep the original composition; on a narrow phone the enlarged view pans.
  connectivityViewport.scrollLeft = (connectivityViewport.scrollWidth - connectivityViewport.clientWidth) / 2;
  syncMotion();
  syncConnectivity();
});
connectivityDialog.querySelector('.connectivity-close').addEventListener('click', () => connectivityDialog.close());
connectivityDialog.addEventListener('close', () => {
  connectivityStage.append(connectivity);
  viewerOpen = false;
  document.body.classList.remove('viewer-open');
  connectivityExpand.focus({ preventScroll: true });
  syncMotion();
  syncConnectivity();
});

// First-frame covers never autoplay. A click opens a full-viewport player.
const dialog = document.querySelector('#media-dialog');
const player = document.querySelector('#viewer-video');
const fullImage = document.querySelector('#viewer-image');
const viewerTitle = document.querySelector('#viewer-title');
const viewerStatus = document.querySelector('#viewer-status');
let returnFocus;
function openViewer(trigger) {
  returnFocus = trigger;
  viewerOpen = true;
  syncMotion();
  syncConnectivity();
  document.body.classList.add('viewer-open');
  viewerStatus.textContent = '';
  dialog.showModal();
}
document.querySelectorAll('[data-video]').forEach(button => button.addEventListener('click', () => {
  fullImage.hidden = true;
  player.hidden = false;
  player.src = button.dataset.video;
  player.poster = button.dataset.poster;
  player.setAttribute('aria-label', button.dataset.title);
  viewerTitle.textContent = button.dataset.title;
  openViewer(button);
  player.play().catch(() => {
    if (dialog.open) viewerStatus.textContent = 'Usa los controles del video para iniciar la reproducción.';
  });
}));
document.querySelectorAll('[data-image]').forEach(button => button.addEventListener('click', () => {
  player.hidden = true;
  fullImage.hidden = false;
  fullImage.src = button.dataset.image;
  fullImage.alt = button.dataset.caption;
  viewerTitle.textContent = button.dataset.caption;
  openViewer(button);
}));
dialog.querySelector('.viewer-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => {
  player.pause();
  player.removeAttribute('src');
  player.load();
  fullImage.removeAttribute('src');
  viewerOpen = false;
  document.body.classList.remove('viewer-open');
  returnFocus?.focus({ preventScroll: true });
  syncMotion();
  syncConnectivity();
});
player.addEventListener('error', () => {
  if (dialog.open && !player.hidden) viewerStatus.textContent = 'No fue posible cargar el video. Revisa tu conexión e inténtalo nuevamente.';
});

// The SMTP request and confirmation process remains unchanged.
const form = document.querySelector('#demo-form');
form.addEventListener('submit', async event => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  const button = form.querySelector('[type=submit]');
  const status = document.querySelector('#form-status');
  button.disabled = true;
  button.textContent = 'Enviando solicitud…';
  status.textContent = '';
  status.className = '';
  try {
    const response = await fetch(form.action, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(new FormData(form))),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.message || 'No pudimos enviar tu solicitud. Intenta de nuevo más tarde.');
    status.className = 'success';
    status.textContent = result.message;
    form.reset();
  } catch (error) {
    status.className = 'error';
    status.textContent = error.message || 'Revisa tu conexión e inténtalo nuevamente.';
  } finally {
    button.disabled = false;
    button.textContent = 'Solicitar mi demo';
    status.focus();
  }
});
