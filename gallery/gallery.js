const grid = document.querySelector('.grid');
const cards = [...grid.querySelectorAll('article')];
const series = document.querySelector('.series');
const filters = [...series.querySelectorAll('button')];
const byNumber = [...cards].sort((a, b) => a.id.localeCompare(b.id));
const viewer = document.querySelector('.viewer');
const frames = document.querySelector('.frames');
const toolbar = document.querySelector('.toolbar');
const back = document.querySelector('.return');
const pair = document.querySelector('#pair');
const devices = [...document.querySelectorAll('[data-width]')];
const dimensions = new Map([[390, 844], [768, 1024], [1440, 900]]);

let width = 1440;
let filter = 'new';
let selection = [];
let lastCard = null;

function fullPath(card) {
  return `previews/${card.id}-${width === 390 ? 'mobile-full' : 'full'}.png`;
}

function showCards() {
  const size = width === 390 ? 'mobile' : 'desktop';
  grid.classList.toggle('mobile', size === 'mobile');
  for (const button of filters) button.setAttribute('aria-pressed', String(button.dataset.filter === filter));
  for (const card of cards) {
    card.hidden = filter !== 'all' && card.dataset.series !== filter;
    if (card.hidden) continue;
    const image = card.querySelector('img');
    image.width = width;
    image.height = dimensions.get(width);
    image.src = `previews/${card.id}-${size}.webp`;
    card.querySelector('.full').href = fullPath(card);
  }
}

// Only the frame is scaled. Each document sees its actual device viewport.
function fitFrames() {
  for (const canvas of frames.querySelectorAll('.canvas')) {
    const height = dimensions.get(width);
    const availableHeight = Math.max(510, window.innerHeight - 250);
    const scale = Math.min(1, canvas.clientWidth / width, availableHeight / height);
    const screen = canvas.querySelector('.screen');
    const page = screen.querySelector('iframe');
    screen.style.width = width * scale + 'px';
    screen.style.height = height * scale + 'px';
    page.width = width;
    page.height = height;
    page.style.transform = `scale(${scale})`;
    canvas.parentElement.style.setProperty('--page-width', width * scale + 'px');
  }
}

function addPanel(position) {
  const content = document.querySelector('#panel').content.cloneNode(true);
  const picker = content.querySelector('select');
  picker.setAttribute('aria-label', position === 0 ? 'Первый сайт' : 'Второй сайт');
  for (const card of byNumber) picker.add(new Option(card.querySelector('h2').textContent, card.id));
  picker.addEventListener('change', () => {
    const next = selection.slice();
    next[position] = cards.find(card => card.id === picker.value);
    openSelection(next);
  });
  frames.append(content);
}

function showPages() {
  while (frames.childElementCount > selection.length) frames.lastElementChild.remove();
  selection.forEach((card, index) => {
    if (!frames.children[index]) addPanel(index);
    const panel = frames.children[index];
    const page = panel.querySelector('iframe');
    const picker = panel.querySelector('select');
    picker.value = card.id;
    for (const option of picker.options) {
      option.disabled = selection.some(other => other !== card && other.id === option.value);
    }
    const url = card.querySelector('.open').getAttribute('href');
    panel.querySelector('.open').href = url;
    panel.querySelector('.full').href = fullPath(card);
    page.title = card.querySelector('h2').textContent;
    if (page.getAttribute('src') !== url) page.src = url;
  });
  fitFrames();
}

function render() {
  const preview = selection.length > 0;
  if (!preview && width === 768) width = 1440;
  grid.hidden = preview;
  series.hidden = preview;
  document.querySelector('#intro').hidden = preview;
  document.body.classList.toggle('inspecting', preview);
  viewer.hidden = !preview;
  back.hidden = !preview;
  pair.querySelector('span').textContent = selection.length === 2 ? 'Один сайт' : 'Сравнить';
  devices.forEach(button => {
    const value = Number(button.dataset.width);
    button.hidden = value === 768 && !preview;
    button.setAttribute('aria-pressed', String(width === value));
  });
  if (preview) {
    showPages();
  } else {
    frames.replaceChildren();
    showCards();
  }
}

function openSelection(chosen) {
  location.hash = chosen.map(card => card.id.slice(-2)).join('+');
}

function readSelection() {
  const wasOpen = selection.length > 0;
  const ids = new Set(location.hash.slice(1).split('+'));
  selection = [...ids].map(id => cards.find(card => card.id === 'concept-' + id)).filter(Boolean).slice(0, 2);
  if (selection.length && !lastCard) {
    lastCard = selection[0];
    filter = lastCard.dataset.series;
  }
  render();
  if (selection.length && !wasOpen) {
    window.scrollTo(0, 0);
    back.focus({preventScroll: true});
  } else if (wasOpen && !selection.length) {
    (lastCard || cards[0]).querySelector('.thumbnail').focus();
  }
}

filters.forEach(button => button.addEventListener('click', () => {
  filter = button.dataset.filter;
  lastCard = null;
  showCards();
}));

cards.forEach(card => {
  card.querySelector('.thumbnail').addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    lastCard = card;
    openSelection([card]);
  });
});
devices.forEach(button => button.addEventListener('click', () => {
  width = Number(button.dataset.width);
  render();
}));
pair.addEventListener('click', () => {
  const first = selection[0] || lastCard || cards.find(card => !card.hidden);
  if (!selection.length) lastCard = first;
  const second = first.dataset.series === 'new' ? byNumber[0] : byNumber[byNumber.indexOf(first) + 1];
  openSelection(selection.length === 2 ? [first] : [first, second]);
});

toolbar.hidden = false;
document.querySelector('#hint').hidden = false;
window.addEventListener('hashchange', readSelection);
window.addEventListener('resize', fitFrames);
readSelection();
