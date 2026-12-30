(() => {
  const show = () => document.querySelectorAll("#sources [data-bn]").forEach(e => e.innerHTML = e.dataset[document.documentElement.lang === "en" ? "en" : "bn"]);
  new MutationObserver(show).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
})();
