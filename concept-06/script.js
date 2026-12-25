const telegram = document.querySelector('meta[name="telegram-url"]').content;
for (const link of document.querySelectorAll('a[data-telegram]')) {
  link.href = telegram;
}

// Without JavaScript each example is a complete illustrated article.
const guide = document.querySelector('.guide');
const examples = Array.from(guide.querySelectorAll('article'), (article) => {
  const title = article.querySelector('h3');
  const panel = title.nextElementSibling;
  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.setAttribute('aria-controls', panel.id);
  trigger.append(...title.childNodes);
  title.append(trigger);
  return { trigger, panel };
});

function showExample(selected) {
  for (const { trigger, panel } of examples) {
    const active = selected === trigger;
    panel.hidden = !active;
    trigger.setAttribute('aria-expanded', String(active));
    trigger.setAttribute('aria-disabled', String(active));
  }
}

for (const { trigger } of examples) {
  trigger.addEventListener('click', () => {
    showExample(trigger);
    // A tall example above the chosen heading may have just collapsed.
    if (trigger.getBoundingClientRect().top < 0) trigger.scrollIntoView();
  });
}

showExample(examples[0].trigger);
guide.classList.add('interactive');

const origin = document.querySelector('.picker select');
const routes = document.querySelectorAll('.destinations dl div');

function showDestinations() {
  for (const route of routes) {
    const cities = Array.from(route.querySelectorAll('[data-city]'));
    route.hidden = !cities.some(city => city.dataset.city === origin.value);
    for (const city of cities) city.hidden = city.dataset.city === origin.value;
  }
}

origin.addEventListener('change', showDestinations);
showDestinations();
document.querySelector('.fallback').hidden = true;
document.querySelector('.picker').hidden = false;
document.querySelector('.destinations').classList.add('interactive');
