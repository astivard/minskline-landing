const telegram = document.querySelector('meta[name="telegram-url"]').content;

for (const link of document.querySelectorAll('a[data-telegram]')) {
  link.href = telegram;
}

document.querySelector('.letter').addEventListener('click', () => {
  document.getElementById('rides').checked = true;
});
