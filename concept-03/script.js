'use strict';

const telegram = document.querySelector('meta[name="telegram-url"]').content;
document.querySelectorAll('a[data-telegram]').forEach((link) => {
  link.href = telegram;
});

const story = document.querySelector('.story');
const timeline = story.querySelector('.tabs');
const tabs = Array.from(timeline.querySelectorAll('button'));
const next = story.querySelector('.continue');
const nextText = next.querySelector('span');

function selectEpisode(index) {
  tabs.forEach((tab, position) => {
    const active = position === index;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
    document.getElementById(tab.getAttribute('aria-controls')).hidden = !active;
  });

  nextText.textContent = index === tabs.length - 1 ? 'К началу истории' : 'Что дальше?';
}

tabs.forEach((tab, index) => {
  const panel = document.getElementById(tab.getAttribute('aria-controls'));
  panel.setAttribute('role', 'tabpanel');
  panel.setAttribute('aria-labelledby', tab.id);
  panel.tabIndex = 0;
  tab.addEventListener('click', () => selectEpisode(index));
  tab.addEventListener('keydown', (event) => {
    const destinations = {
      ArrowLeft: (index + tabs.length - 1) % tabs.length,
      ArrowRight: (index + 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    };
    if (destinations[event.key] === undefined) return;
    event.preventDefault();
    selectEpisode(destinations[event.key]);
    tabs[destinations[event.key]].focus();
  });
});

next.addEventListener('click', () => {
  const current = tabs.findIndex((tab) => tab.getAttribute('aria-selected') === 'true');
  const index = (current + 1) % tabs.length;
  selectEpisode(index);
  tabs[index].focus({ preventScroll: true });
  if (timeline.getBoundingClientRect().top < 0) timeline.scrollIntoView();
});

selectEpisode(0);
story.classList.add('interactive');
timeline.hidden = false;
next.hidden = false;
