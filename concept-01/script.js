const telegramURL = document.querySelector('meta[name="telegram-url"]').content;
document.querySelectorAll('a[data-telegram]').forEach((link) => {
  link.href = telegramURL;
});

const guide = document.querySelector('.guide');
const picker = guide.querySelector('.picker');
const buttons = picker.querySelectorAll('[data-example]');
const examples = guide.querySelectorAll('[data-content]');

function showExample(name) {
  buttons.forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.example === name));
  });
  examples.forEach((example) => {
    example.classList.toggle('selected', example.dataset.content === name);
  });
}

buttons.forEach((button) => {
  button.addEventListener('click', () => showExample(button.dataset.example));
});

showExample('seat');
guide.classList.add('interactive');
picker.hidden = false;
