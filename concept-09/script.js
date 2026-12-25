const telegramURL = document.querySelector('meta[name="telegram-url"]').content;
for (const link of document.querySelectorAll('a[data-telegram]')) {
  link.href = telegramURL;
}

const pages = document.querySelector('.pages');
const screens = pages.querySelector('.screens');
const frames = Array.from(screens.querySelectorAll('img'));
const caption = pages.querySelector('figcaption span');
const previous = pages.querySelector('.previous');
const next = pages.querySelector('.next');
let current = 0;

function turn(direction) {
  frames[current].hidden = true;
  current = (current + direction + frames.length) % frames.length;
  screens.style.setProperty('--from', direction < 0 ? '-14px' : '14px');
  frames[current].hidden = false;
  caption.textContent = frames[current].dataset.caption;
}

previous.hidden = false;
next.hidden = false;
previous.addEventListener('click', () => turn(-1));
next.addEventListener('click', () => turn(1));
pages.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft') turn(-1);
  if (event.key === 'ArrowRight') turn(1);
});

let startX;
screens.addEventListener('pointerdown', (event) => {
  if (event.pointerType === 'touch' && event.isPrimary) startX = event.clientX;
});
screens.addEventListener('pointercancel', () => { startX = undefined; });
screens.addEventListener('pointerup', (event) => {
  if (startX === undefined) return;
  const delta = event.clientX - startX;
  if (Math.abs(delta) > 42) turn(delta < 0 ? 1 : -1);
  startX = undefined;
});
