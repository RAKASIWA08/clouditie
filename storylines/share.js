const btn = document.querySelector("[data-share]");
const status = document.querySelector(".share-status");
const fallback = document.querySelector(".share-fallback");
const field = fallback?.querySelector("input");
const url = document.querySelector('link[rel="canonical"]')?.href;
if (btn && status && field && url) {
  btn.hidden = false;
  btn.addEventListener("click", async () => {
    status.textContent = "";
    try {
      if (navigator.share) {
        await navigator.share({ title: document.title, url });
        return;
      }
    } catch (error) {
      if (error.name === "AbortError") return;
    }
    try {
      await navigator.clipboard.writeText(url);
      fallback.hidden = true;
      status.textContent = "Link copied.";
    } catch {
      field.value = url;
      fallback.hidden = false;
      field.focus();
      field.select();
      status.textContent = "Copy the selected link to share this page.";
    }
  });
}