'use strict';

const telegram = document.querySelector('meta[name="telegram-url"]').content;
document.querySelectorAll('a[data-telegram]').forEach((link) => {
  link.href = telegram;
});

function enableExample(example) {
  const [setup, confirmation] = example.querySelectorAll('figure');
  const button = example.querySelector('button');
  const label = button.querySelector('span');
  const forward = label.textContent;

  confirmation.hidden = true;
  button.hidden = false;
  example.classList.add('interactive');

  button.addEventListener('click', () => {
    const showConfirmation = confirmation.hidden;
    setup.hidden = showConfirmation;
    confirmation.hidden = !showConfirmation;
    label.textContent = showConfirmation ? button.dataset.back : forward;
    button.classList.toggle('back', showConfirmation);
  });
}

document.querySelectorAll('.example').forEach(enableExample);
