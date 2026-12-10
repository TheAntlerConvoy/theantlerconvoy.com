// theantlerconvoy.com's small touches: things rise into view as you scroll, cards and buttons answer the
// mouse, and quiet sounds play when you click (assets/fx.js, a copy of the command center's
// shared/web/fx.js). The speaker button in the header turns the sounds off; the browser remembers that
// on this device only. Every page works the same without this file.
(() => {
  "use strict";
  const RM = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);

  // Sound effects only (no music on the public site), kept quiet, with a switch in the header.
  if (window.FX) {
    FX.setLevel(0.26);
    const nav = document.querySelector(".site-nav");
    if (nav) FX.mountToggles(nav, "sound-btn", { music: false });
    for (const el of document.querySelectorAll(".btn, .site-nav a, .plan")) el.setAttribute("data-hover", "");
    for (const a of document.querySelectorAll(".card a.stretch")) a.closest(".card").setAttribute("data-hover", "");
  }

  // The 3D mount slot (V2 X-13). A page whose hero section names a scene with data-fx3d="<name>" gets
  // assets/fx3d/<name>.js after first render; its default export takes the slot below and mounts the
  // scene through the fx3d runtime. No page names one yet, so today this does nothing and loads nothing.
  // If the scene can't load, the hero stays as it is (the poster). Reduced motion is passed on: the
  // runtime then draws one still frame, and its Pause/Calm button (.fx3d-pause) is remembered per device.
  const host = document.querySelector("[data-fx3d-host][data-fx3d]");
  if (host && /^[a-z0-9-]+$/.test(host.dataset.fx3d)) {
    const start = () => import(`/assets/fx3d/${host.dataset.fx3d}.js`).then((m) => m.default({
      host,
      label: (host.querySelector(".fx3d-desc") || {}).textContent || "",
      poster: host.querySelector("[data-fx3d-poster]") || host.querySelector(".wrap"),
      a11y: host.querySelector(".fx3d-a11y"),
      summary: host.querySelector(".fx3d-summary"),
      control: host.querySelector(".fx3d-pause"),
      ambientKey: "fx3d.ambient",
      reduced: RM,
    })).then(() => host.classList.add("fx3d-on")).catch(() => {});
    const later = () => ("requestIdleCallback" in window ? requestIdleCallback(start, { timeout: 2000 }) : setTimeout(start, 200));
    if (document.readyState === "complete") later(); else addEventListener("load", later, { once: true });
  }

  // A phone can't install a desktop browser extension, so on one the "Add to" buttons become "Send this to my
  // computer", plus the Chrome Web Store's own "Add to Desktop" (research note R1809). iPads report a Mac.
  const ua = navigator.userAgent;
  const handheld = /Android|iPhone|iPad|iPod|Mobi/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const chrome = handheld && document.querySelector('.actions a.btn[href*="chromewebstore.google.com"]');
  const edge = handheld && document.querySelector('.actions a.btn[href*="microsoftedge.microsoft.com/addons"]');
  if (chrome || edge) {
    const actions = (chrome || edge).closest(".actions");
    const link = (document.querySelector('link[rel="canonical"]') || {}).href || location.href;
    const send = document.createElement("button");
    send.type = "button";
    send.className = "btn gold";
    send.textContent = "Send this to my computer";
    send.setAttribute("data-hover", "");
    const hint = document.createElement("p");
    hint.className = "muted phone-hint";
    hint.setAttribute("role", "status");
    hint.textContent = chrome
      ? "Extensions install on a computer. Send yourself this page, or, if your phone's Chrome is signed in, open the store and tap Add to Desktop."
      : "Extensions install on a computer. Send yourself this page and open it there.";
    const copy = () => Promise.resolve()
      .then(() => navigator.clipboard.writeText(link))
      .then(() => { hint.textContent = "Link copied. Paste it into an email or message to yourself, then open it on your computer."; })
      .catch(() => { hint.textContent = `Open this on your computer: ${link}`; });
    send.addEventListener("click", () => {
      if (!navigator.share) return copy();
      navigator.share({ title: document.title, url: link }).catch((e) => { if (e.name !== "AbortError") copy(); });
    });
    if (chrome) {
      chrome.classList.remove("gold");
      chrome.textContent = "Add to Desktop in the Chrome Store";
    }
    if (edge) edge.remove();
    actions.prepend(send);
    actions.after(hint);
  }

  // Rising into view, a little after one another within each row.
  if (RM || !("IntersectionObserver" in window)) return;
  const items = [...document.querySelectorAll(".hero-text > *, .hero-mark, .section-head, .card, .value, .plan, .band, .shot, .two > *, .prose > *, .page-head .wrap > *")];
  const seen = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.classList.add("in");
      seen.unobserve(e.target);
    }
  }, { rootMargin: "0px 0px -6% 0px", threshold: 0.06 });
  for (const el of items) {
    const i = el.parentElement ? Math.min(6, [...el.parentElement.children].indexOf(el)) : 0;
    el.style.setProperty("--rise-delay", `${Math.max(0, i) * 70}ms`);
    el.classList.add("rise");
    seen.observe(el);
  }
})();
