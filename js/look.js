// The three looks (Settings → Look): "desk", the practice sheet; "classic", the design before
// 23 Dec 2026; and "plain" (or ?plain in the address), grey and quiet like an ordinary document.
// This runs in <head>, before the first paint, so another look never flashes up. js/app.js calls
// KDlook again when a setting changes. Settings stay on this device.
(function () {
  "use strict";
  const KEY = "kanjidesk.settings.v1";
  const root = document.documentElement;
  const title = document.title;
  const icons = [...document.querySelectorAll('link[rel="icon"]')].map((el) => [el, el.getAttribute("href")]);
  const metas = [...document.querySelectorAll('meta[name="theme-color"]')].map((el) => [el, el.content]);
  const PAGE = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><path d="M3.500 1.500h6l3 3v10h-9z" fill="#fff" stroke="#888"/><path d="M5.500 7h5M5.500 9.500h5M5.500 12h3" stroke="#aaa"/></svg>');
  const PLAIN = { title: "Reference", light: "#ffffff", dark: "#1f1f1f" };
  window.KDlook = (s) => {
    const look = s.look === "plain" || s.look === "classic" ? s.look : "desk";
    const plain = look === "plain";
    root.classList.toggle("plain", plain);
    root.classList.toggle("classic", look === "classic");
    root.classList.toggle("light", s.theme === "light");
    root.classList.toggle("dark", s.theme === "dark");
    document.title = plain ? PLAIN.title : title;
    for (const [el, href] of icons) el.href = plain ? PAGE : href;
    for (const [el, color] of metas) el.content = plain ? PLAIN[/dark/.test(el.media) ? "dark" : "light"] : color;
    return look;
  };
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || "null") || {};
    const url = new URL(location.href);
    if (url.searchParams.has("plain")) {
      if (url.searchParams.get("plain") !== "0") s.look = "plain";
      else if (s.look === "plain") s.look = "desk";
      localStorage.setItem(KEY, JSON.stringify(s));
      url.searchParams.delete("plain"); // or a reload would undo a later change in Settings
      history.replaceState(history.state, "", url);
    }
    window.KDlook(s);
  } catch (e) {
    // Storage is blocked: the usual look.
  }
})();
