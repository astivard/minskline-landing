const telegramUrl = document.querySelector('meta[name="telegram-url"]').content;

for (const link of document.querySelectorAll('a[data-telegram]')) {
  link.href = telegramUrl;
}
