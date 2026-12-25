const telegramUrl = document.querySelector('meta[name="telegram-url"]').content;

for (const link of document.querySelectorAll("a[data-telegram]")) {
  link.href = telegramUrl;
}

const notice = document.querySelector(".notice");
notice.addEventListener("toggle", () => {
  if (notice.open && notice.getBoundingClientRect().bottom > window.innerHeight) {
    notice.scrollIntoView({ block: "nearest", inline: "nearest" });
  }
});
