'use strict';

const telegram = document.querySelector('meta[name="telegram-url"]').content;
document.querySelectorAll('[data-telegram]').forEach(link => { link.href = telegram; });
if (window !== window.top) {
  for (const link of document.querySelectorAll('a[href^="https://t.me/"]')) {
    link.target = '_blank';
    link.rel = 'noopener';
  }
}

const guide = document.querySelector('.guide');
const switcher = guide.querySelector('.switch');
const controls = guide.querySelector('.carousel-nav');
const statusText = guide.querySelector('.step-status');
const dialog = document.querySelector('dialog');
const preview = dialog.querySelector('.preview');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const scenarios = Array.from(switcher.querySelectorAll('[role="tab"]'), tab => {
  const panel = document.getElementById(tab.getAttribute('aria-controls'));
  return { tab, panel, steps: Array.from(panel.querySelectorAll('.step')), index: 0 };
});
let current = scenarios[0];

function showsDevice() {
  return getComputedStyle(guide).display === 'grid';
}

function shotName(example) {
  return [...example.classList].find(name => name.startsWith('shot-'));
}

function showPreview(example) {
  const phone = example.querySelector('.phone').cloneNode(true);
  phone.querySelector('.slide-transition')?.remove();
  preview.className = 'preview ' + shotName(example);
  preview.replaceChildren(phone);
  if (!dialog.open) {
    dialog.showModal();
    syncControls();
  }
  // In landscape the menu and confirmation buttons can be below the fold.
  dialog.scrollTop = phone.querySelector('.new-watch, .opening, .done') ? dialog.scrollHeight : 0;
}

function prepareExample(example) {
  const screen = example.querySelector('.screen');
  const image = screen.querySelector('img');
  const slide = document.createElement('div');
  slide.className = 'slide ' + shotName(example);
  slide.style.setProperty('--shot', 'url("' + image.getAttribute('src') + '")');
  image.draggable = false;
  slide.append(...screen.children);
  screen.append(slide);

  if (typeof dialog.showModal !== 'function') return;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'zoom';
  button.setAttribute('aria-label', 'Увеличить пример из Telegram');
  button.setAttribute('aria-haspopup', 'dialog');
  button.innerHTML = '<svg width="22" height="22" aria-hidden="true"><use href="#zoom"></use></svg>';
  button.addEventListener('click', () => showPreview(example));
  example.querySelector('.phone').addEventListener('click', () => {
    if (showsDevice()) button.click();
  });
  example.append(button);
}

function closePreview() {
  dialog.close();
  syncControls();
  if (showsDevice()) current.steps[current.index].querySelector('.zoom').focus({preventScroll: true});
}

dialog.querySelector('.close').addEventListener('click', closePreview);
dialog.addEventListener('click', event => {
  if (event.target === dialog) closePreview();
});
dialog.addEventListener('cancel', event => {
  event.preventDefault();
  closePreview();
});

// Only the conversation slides. The new screen underneath supplies the fixed system bars.
function slideBetween(previous, next, direction) {
  if (reducedMotion.matches || !next.animate) return;
  const content = next.querySelector('.slide');
  if (!showsDevice()) {
    content.animate([
      { opacity: .35, transform: 'translateX(' + direction * 22 + 'px)' },
      { opacity: 1, transform: 'none' },
    ], { duration: 210, easing: 'ease-out' });
    return;
  }
  const transition = document.createElement('div');
  transition.className = 'slide-transition';
  transition.setAttribute('aria-hidden', 'true');
  const outgoing = previous.querySelector('.slide').cloneNode(true);
  const incoming = content.cloneNode(true);
  transition.append(outgoing, incoming);
  content.after(transition);
  const timing = { duration: 310, easing: 'cubic-bezier(.22,.7,.25,1)' };
  const shift = sign => 'translateX(' + sign * 100 + '%)';
  incoming.animate({ transform: [shift(direction), 'none'] }, timing);
  const exit = outgoing.animate({ transform: ['none', shift(-direction)] }, timing);
  exit.onfinish = exit.oncancel = () => transition.remove();
}

function renderSteps(scenario) {
  scenario.steps.forEach((step, index) => {
    const active = scenario.index === index;
    step.classList.toggle('active', active);
    step.querySelector('.step-control').setAttribute('aria-expanded', String(active));
    step.querySelector('.example').hidden = !active;
  });
}

function syncControls(announce = false) {
  const step = current.steps[current.index];
  controls.hidden = !step;
  statusText.textContent = '';
  if (!step) return;
  const example = step.querySelector('.example');
  const position = 'Шаг ' + (current.index + 1) + ' из ' + current.steps.length;
  controls.querySelector('.position').textContent = position;
  for (const button of controls.querySelectorAll('button')) {
    button.setAttribute('aria-controls', dialog.open ? preview.id : example.id);
  }
  const host = dialog.open ? dialog : example;
  if (controls.parentElement !== host) host.append(controls);
  if (announce && !dialog.open) {
    statusText.textContent = position + '. ' + step.querySelector('h4').innerText.replace(/^\d+\s*/, '');
  }
}

function keepInView(step, anchor, fromCarousel) {
  const { top, bottom } = step.getBoundingClientRect();
  if (showsDevice()) {
    const marker = step.querySelector('.screen > .slide > .highlight')?.getBoundingClientRect();
    const start = Math.min(top, marker?.top ?? top) - 12;
    const end = Math.max(bottom, marker?.bottom ?? bottom) + 12;
    const shift = Math.min(start, Math.max(0, end - window.innerHeight));
    if (shift) window.scrollBy({top: shift, behavior: 'instant'});
    return;
  }

  // The inline picture moves beneath its new instruction on narrow screens.
  const available = window.innerHeight - step.offsetHeight - 8;
  // Keep the arrows under the user's thumb, unless the heading would leave the screen.
  const preferred = fromCarousel ? anchor.bottom - step.offsetHeight : anchor.top;
  const target = Math.max(8, Math.min(preferred, available));
  if (fromCarousel || top < 0 || top > target + 1) {
    window.scrollBy({top: top - target, behavior: 'instant'});
  }
}

function selectStep(index, direction = 0) {
  if (index === current.index) return;
  const previous = current.steps[current.index];
  const next = current.steps[index];
  const focus = controls.contains(document.activeElement) ? document.activeElement : null;
  const fromCarousel = direction !== 0;
  const origin = fromCarousel && previous ? previous : next;
  const anchor = origin?.getBoundingClientRect();
  const sign = direction || Math.sign(index - current.index);

  guide.querySelector('.slide-transition')?.remove();
  current.index = index;
  renderSteps(current);
  syncControls(fromCarousel);
  if (!next) return;
  if (dialog.open) showPreview(next.querySelector('.example'));
  else if (previous) slideBetween(previous, next, sign);
  if (focus) focus.focus({ preventScroll: true });
  if (!dialog.open && (fromCarousel || (anchor.top >= 0 && anchor.top < window.innerHeight))) {
    keepInView(next, anchor, fromCarousel);
  }
}

function advance(direction, origin = current.index) {
  const count = current.steps.length;
  selectStep((origin + direction + count) % count, direction);
}

function setupSteps(scenario) {
  const {panel, tab, steps} = scenario;
  panel.setAttribute('role', 'tabpanel');
  panel.setAttribute('aria-labelledby', tab.id);
  steps.forEach((step, index) => {
    const heading = step.querySelector('h4');
    const example = step.querySelector('.example');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'step-control';
    button.setAttribute('aria-controls', example.id);
    button.setAttribute('aria-describedby', step.querySelector('p').id);
    button.append(...heading.childNodes);
    heading.append(button);
    button.addEventListener('click', () => {
      const collapse = current.index === index && !showsDevice();
      selectStep(collapse ? -1 : index);
    });
    prepareExample(example);
  });
  renderSteps(scenario);
}

function prepareImages() {
  if (navigator.connection?.saveData) return;
  for (const image of current.panel.querySelectorAll('img[loading="lazy"]')) image.loading = 'eager';
}

function selectScenario(index) {
  current = scenarios[index];
  switcher.classList.toggle('is-opening', index === 1);
  scenarios.forEach(({tab, panel}, i) => {
    tab.setAttribute('aria-selected', String(i === index));
    tab.tabIndex = i === index ? 0 : -1;
    panel.hidden = i !== index;
  });
  syncControls();
  if (guide.classList.contains('is-ready')) prepareImages();
}

scenarios.forEach((scenario, index) => {
  setupSteps(scenario);
  scenario.tab.addEventListener('click', () => selectScenario(index));
  scenario.tab.addEventListener('keydown', event => {
    const destinations = {
      ArrowLeft: (index + scenarios.length - 1) % scenarios.length,
      ArrowRight: (index + 1) % scenarios.length,
      Home: 0,
      End: scenarios.length - 1,
    };
    if (switcher.getAttribute('aria-orientation') === 'vertical') {
      destinations.ArrowUp = destinations.ArrowLeft;
      destinations.ArrowDown = destinations.ArrowRight;
    }
    const next = destinations[event.key];
    if (next === undefined) return;
    event.preventDefault();
    selectScenario(next);
    current.tab.focus();
  });
});

// A fresh visit through the header always starts with the first example.
document.querySelector('nav a[href="#how"]').addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  for (const scenario of scenarios) {
    scenario.index = 0;
    renderSteps(scenario);
  }
  selectScenario(0);
});

controls.querySelector('.previous').addEventListener('click', () => advance(-1));
controls.querySelector('.next').addEventListener('click', () => advance(1));
function navigateByKey(event) {
  const step = event.target.closest('.step-control');
  if (!step && !controls.contains(event.target) && !dialog.open) return;
  if (event.altKey || event.metaKey || event.ctrlKey) return;
  if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
  event.preventDefault();
  const direction = event.key === 'ArrowRight' ? 1 : -1;
  if (step) {
    advance(direction, current.steps.indexOf(step.closest('.step')));
    current.steps[current.index].querySelector('.step-control').focus({preventScroll: true});
  } else {
    advance(direction);
  }
}

// Keep vertical scrolling and pinch zoom native. A drag must not open the preview.
function enableGestures(root) {
  let gesture = null;
  let suppressZoom = false;
  root.addEventListener('keydown', navigateByKey);
  root.addEventListener('pointerdown', event => {
    gesture = null;
    suppressZoom = false;
    const phone = event.target.closest('.phone');
    if (!phone || !event.isPrimary || event.button !== 0) return;
    gesture = { id: event.pointerId, x: event.clientX, y: event.clientY, phone };
    phone.setPointerCapture(event.pointerId);
  });
  root.addEventListener('pointercancel', () => { gesture = null; });
  root.addEventListener('pointerup', event => {
    if (!gesture || event.pointerId !== gesture.id) return;
    const dx = event.clientX - gesture.x;
    const dy = event.clientY - gesture.y;
    const threshold = Math.max(32, gesture.phone.clientWidth * .12);
    gesture = null;
    suppressZoom = Math.hypot(dx, dy) > 9;
    if (Math.abs(dx) >= threshold && Math.abs(dx) > Math.abs(dy) * 1.4) {
      advance(dx < 0 ? 1 : -1);
    }
  });
  root.addEventListener('click', event => {
    if (suppressZoom && event.target.closest('.phone')) {
      event.stopPropagation();
      suppressZoom = false;
    }
  }, true);

  // A trackpad can send many inertial wheel events for a single swipe.
  let distance = 0;
  let lastWheel = 0;
  let moved = false;
  root.addEventListener('wheel', event => {
    if (event.ctrlKey || !event.target.closest('.phone')) return;
    if (Math.abs(event.deltaX) <= Math.abs(event.deltaY) * 1.4) return;
    if (event.cancelable) event.preventDefault();
    if (event.timeStamp - lastWheel > 180) {
      moved = false;
      distance = 0;
    }
    lastWheel = event.timeStamp;
    distance += event.deltaX * (event.deltaMode ? 16 : 1);
    if (!moved && Math.abs(distance) >= 38) {
      advance(Math.sign(distance));
      moved = true;
    }
  }, { passive: false });
}

enableGestures(guide);
enableGestures(dialog);

selectScenario(0);
guide.classList.add('is-ready');
switcher.hidden = false;

// A collapsed mobile example must leave a populated phone after rotation.
if ('ResizeObserver' in window) {
  new ResizeObserver(() => {
    const vertical = scenarios[0].tab.offsetTop !== scenarios[1].tab.offsetTop;
    switcher.setAttribute('aria-orientation', vertical ? 'vertical' : 'horizontal');
    if (!showsDevice()) {
      if (dialog.open) closePreview();
      return;
    }
    for (const scenario of scenarios) {
      if (scenario.index >= 0) continue;
      scenario.index = 0;
      renderSteps(scenario);
      if (scenario === current) syncControls();
    }
  }).observe(switcher);
}

if ('IntersectionObserver' in window) {
  const threshold = .05;
  const observer = new IntersectionObserver(([entry]) => {
    if (entry.intersectionRatio < threshold) return;
    prepareImages();
    observer.disconnect();
  }, { threshold });
  observer.observe(guide);
}
