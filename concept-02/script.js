const telegramURL = document.querySelector('meta[name="telegram-url"]').content;
for (const link of document.querySelectorAll('a[data-telegram]')) {
  link.href = telegramURL;
}

const switcher = document.querySelector('.switch');
const tabs = [...switcher.querySelectorAll('[role="tab"]')];

function selectExample(selected) {
  for (const tab of tabs) {
    const active = tab === selected;
    const panel = document.getElementById(tab.getAttribute('aria-controls'));
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
    panel.hidden = !active;
  }
}

// Without JavaScript both examples and their labels stay visible.
for (const [index, tab] of tabs.entries()) {
  const panel = document.getElementById(tab.getAttribute('aria-controls'));
  panel.setAttribute('role', 'tabpanel');
  panel.setAttribute('aria-labelledby', tab.id);
  panel.tabIndex = 0;
  tab.addEventListener('click', () => selectExample(tab));
  tab.addEventListener('keydown', (event) => {
    const target = {
      ArrowRight: tabs[(index + 1) % tabs.length],
      ArrowLeft: tabs[(index + tabs.length - 1) % tabs.length],
      Home: tabs[0],
      End: tabs[tabs.length - 1],
    }[event.key];
    if (!target) return;
    event.preventDefault();
    selectExample(target);
    target.focus();
  });
}

selectExample(tabs[0]);
switcher.hidden = false;
