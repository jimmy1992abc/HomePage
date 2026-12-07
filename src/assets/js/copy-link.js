// Reveals each copy-link button only where the clipboard is available, so the page works unchanged without it.
for (const button of document.querySelectorAll(".copy-link")) {
  if (!navigator.clipboard?.writeText) continue;
  const status = button.parentElement.querySelector(".copy-link__status");
  let timer;
  button.hidden = false;
  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(button.dataset.url);
    } catch {
      return;
    }
    button.dataset.copied = "";
    status.textContent = "Link copied";
    clearTimeout(timer);
    timer = setTimeout(() => {
      delete button.dataset.copied;
      status.textContent = "";
    }, 2000);
  });
}
