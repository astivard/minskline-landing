const telegramURL = document.querySelector('meta[name="telegram-url"]').content;
document.querySelectorAll('a[data-telegram]').forEach(link => {
  link.href = telegramURL;
});

const stage = document.querySelector('.performance');
const replay = stage.querySelector('button');
const status = stage.querySelector('[role="status"]');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let endTimer;

function showExample() {
  clearTimeout(endTimer);
  stage.classList.remove('playing');
  status.textContent = 'Пример. Все места заняты.';
  // A new frame restarts the one-shot scene even on consecutive presses.
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      stage.classList.add('playing');
      endTimer = setTimeout(() => {
        stage.classList.remove('playing');
        status.textContent = 'Пример. Освободилось место, бот прислал уведомление.';
      }, 2150);
    });
  });
}

function updateMotion() {
  replay.hidden = reducedMotion.matches;
  if (reducedMotion.matches) {
    clearTimeout(endTimer);
    stage.classList.remove('playing');
    status.textContent = '';
  }
}

replay.addEventListener('click', showExample);
updateMotion();
reducedMotion.addEventListener('change', updateMotion);
if (!reducedMotion.matches) showExample();
