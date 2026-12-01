const $ = (id) => document.getElementById(id);

let language = "id";
let historyItems = [];
const HISTORY_KEY = "dlinkora-history";

try {
  historyItems = JSON.parse(
    localStorage.getItem(HISTORY_KEY) ||
    localStorage.getItem("linkora-history") ||
    "[]"
  );
  if (!Array.isArray(historyItems)) historyItems = [];
} catch {
  historyItems = [];
}

const translations = {
  id: {
    navShorten: "Buat link", navRecent: "Link terbaru",
    eyebrow: "DREAMER LINKORA",
    headline: 'Link panjang.<br><span>Cerita singkat.</span>',
    subhead: "Ubah URL panjang jadi link ringkas yang siap dibagikan. Cepat, simpel, tanpa drama.",
    cardLabel: "PEMOTONG LINK", urlLabel: "URL panjang kamu",
    aliasLabel: 'Custom alias <span>(opsional)</span>',
    aliasHint: "Maksimal 16 karakter, hanya huruf dan angka.",
    submit: "Persingkat link",
    fineprint: "Didukung oleh spoo.me. Link akan diarahkan langsung ke tujuan.",
    success: "Link kamu siap", successSub: "Salin dan bagikan ke mana saja.",
    copy: "Salin", another: "+ Persingkat link lain",
    fast: "Redirect langsung", simple: "Desain simpel", free: "Gratis digunakan",
    workspace: "RUANG KERJAMU", recentTitle: "Link terbaru",
    clear: "Hapus riwayat", empty: "Link yang kamu persingkat akan muncul di sini.",
    invalidUrl: "Masukkan URL valid yang diawali http:// atau https://.",
    invalidAlias: "Alias maksimal 14 karakter dan hanya boleh berisi huruf atau angka.",
    creating: "Sedang membuat...", failed: "Gagal membuat link: ",
    footerTagline: "Dibuat untuk link yang menjangkau lebih jauh.", footerLocal: "LINK SIMPEL · TANPA RIBET", footerCopyright: "© 2026 DLINKORA", supportEyebrow: "DUKUNG KREATOR", supportTitle: "Suka DLINKORA?", supportDesc: "Dukung pengembangan DLINKORA dan proyek Dreamer Studio lainnya.", supportLink: "Dukung via Saweria",
    install: "Install app", languageLabel: "Bahasa: Indonesia", menuOpen: "Buka menu", menuClose: "Tutup menu"
  },
  en: {
    navShorten: "Shorten", navRecent: "Recent links",
    eyebrow: "DREAMER LINKORA",
    headline: 'Long links.<br><span>Short story.</span>',
    subhead: "Turn long URLs into neat, shareable links. Fast, simple, no drama.",
    cardLabel: "LINK SHORTENER", urlLabel: "Your long URL",
    aliasLabel: 'Custom alias <span>(optional)</span>',
    aliasHint: "Up to 16 characters, letters and numbers only.",
    submit: "Shorten link",
    fineprint: "Powered by spoo.me. Links redirect directly to their destination.",
    success: "Your link is ready", successSub: "Copy it and share it anywhere.",
    copy: "Copy", another: "+ Shorten another link",
    fast: "Direct redirect", simple: "Simple by design", free: "Free to use",
    workspace: "YOUR WORKSPACE", recentTitle: "Recent links",
    clear: "Clear history", empty: "Your shortened links will appear here.",
    invalidUrl: "Enter a valid URL starting with http:// or https://.",
    invalidAlias: "Alias must be up to 14 characters and use letters or numbers only.",
    creating: "Creating...", failed: "Could not create link: ",
    footerTagline: "Made for links that go places.", footerLocal: "SIMPLE LINKS · NO COMPLICATIONS", footerCopyright: "© 2026 DLINKORA", supportEyebrow: "SUPPORT THE CREATOR", supportTitle: "Enjoying DLINKORA?", supportDesc: "Support the development of DLINKORA and more Dreamer Studio projects.", supportLink: "Support via Saweria",
    install: "Install app", languageLabel: "Language: English", menuOpen: "Open menu", menuClose: "Close menu"
  }
};

function setLanguage() {
  const t = translations[language];
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    if (t[el.dataset.i18n]) el.innerHTML = t[el.dataset.i18n];
  });
  document.documentElement.lang = language;
  $("langToggle").textContent = t.languageLabel;
  $("menuToggle").setAttribute("aria-label",
    $("menuToggle").getAttribute("aria-expanded") === "true" ? t.menuClose : t.menuOpen);
}

function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}

async function copyText(value) {
  try {
    await navigator.clipboard.writeText(value);
    showToast(language === "id" ? "Link disalin!" : "Link copied!");
  } catch {
    showToast(language === "id"
      ? "Gagal menyalin. Salin link secara manual."
      : "Copy failed. Please copy manually.");
  }
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[char]));
}

function renderHistory() {
  const list = $("historyList");
  if (!historyItems.length) {
    list.innerHTML = '<div class="empty-state"><span>⌁</span><p>' +
      translations[language].empty + "</p></div>";
    return;
  }

  list.innerHTML = historyItems.map((item, index) =>
    '<div class="history-item">' +
      '<div class="history-icon">↗</div>' +
      '<div class="history-info">' +
        '<a href="' + escapeHtml(item.short) + '" target="_blank" rel="noopener">' +
          escapeHtml(item.short) +
        '</a><p>' + escapeHtml(item.original) + '</p>' +
      '</div>' +
      '<button class="history-copy" data-copy="' + index + '">' +
        (language === "id" ? "Salin" : "Copy") +
      '</button>' +
    '</div>'
  ).join("");

  list.querySelectorAll("[data-copy]").forEach((button) => {
    button.addEventListener("click", () => {
      copyText(historyItems[Number(button.dataset.copy)].short);
    });
  });
}

// Spoo.me legacy public endpoint: POST form-urlencoded with field "url".
async function shortenUrl(original, alias) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);
  const payload = new URLSearchParams({ url: original });
  if (alias) payload.set("alias", alias);

  try {
    const response = await fetch("https://spoo.me/", {
      method: "POST",
      headers: { "Accept": "application/json" },
      body: payload,
      signal: controller.signal,
      cache: "no-store"
    });

    const raw = await response.text();
    let data = {};
    try { data = JSON.parse(raw); } catch {}

    if (!response.ok) {
      const detail = data.detail || data.error || data.message || raw;
      throw new Error(String(detail || ("Provider returned HTTP " + response.status)));
    }

    const short = data.short_url;
    if (typeof short !== "string" ||
        !/^https?:\/\/spoo\.me\/[A-Za-z0-9_-]+$/i.test(short)) {
      throw new Error(raw || "Provider returned an invalid short URL.");
    }
    return short;
  } catch (error) {
    if (error.name === "AbortError") {
      throw new Error(language === "id"
        ? "Permintaan timeout. Coba lagi."
        : "The request timed out. Please try again.");
    }
    if (error instanceof TypeError) {
      throw new Error(language === "id"
        ? "Tidak bisa terhubung ke spoo.me. Periksa koneksi internet lalu coba lagi."
        : "Could not connect to spoo.me. Check your internet connection and try again.");
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

$("shortenForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const original = $("longUrl").value.trim();
  const alias = $("alias").value.trim();
  const button = $("submitBtn");
  const errorBox = $("error");
  const result = $("result");

  errorBox.hidden = true;
  result.hidden = true;

  let parsed;
  try { parsed = new URL(original); } catch { parsed = null; }

  if (!parsed || !["http:", "https:"].includes(parsed.protocol)) {
    errorBox.textContent = translations[language].invalidUrl;
    errorBox.hidden = false;
    return;
  }

  if (alias && !/^[A-Za-z0-9]{1,14}$/.test(alias)) {
    errorBox.textContent = translations[language].invalidAlias;
    errorBox.hidden = false;
    return;
  }

  button.disabled = true;
  button.querySelector("span").textContent = translations[language].creating;

  try {
    const short = await shortenUrl(original, alias);
    $("shortUrl").href = short;
    $("shortUrl").textContent = short;
    result.hidden = false;

    historyItems = [
      { short, original },
      ...historyItems.filter((item) => item.short !== short)
    ].slice(0, 20);

    localStorage.setItem(HISTORY_KEY, JSON.stringify(historyItems));
    renderHistory();
    $("copyBtn").onclick = () => copyText(short);
  } catch (error) {
    errorBox.textContent = translations[language].failed +
      (error.message || "Unknown error");
    errorBox.hidden = false;
  } finally {
    button.disabled = false;
    button.querySelector("span").textContent = translations[language].submit;
  }
});

$("makeAnother").addEventListener("click", () => {
  $("longUrl").value = "";
  $("alias").value = "";
  $("result").hidden = true;
  $("error").hidden = true;
  $("longUrl").focus();
});

const menuToggle = $("menuToggle");
const siteMenu = $("siteMenu");

function setMenuOpen(open) {
  siteMenu.hidden = !open;
  siteMenu.style.display = open ? "grid" : "none";
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label",
    open ? translations[language].menuClose : translations[language].menuOpen);
}

function closeMenu() {
  setMenuOpen(false);
}

menuToggle.addEventListener("click", (event) => {
  event.preventDefault();
  event.stopPropagation();
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  setMenuOpen(!isOpen);
});

$("langToggle").addEventListener("click", (event) => {
  event.preventDefault();
  event.stopPropagation();
  language = language === "id" ? "en" : "id";
  setLanguage();
  renderHistory();
});

siteMenu.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", closeMenu);
});

document.addEventListener("click", (event) => {
  if (menuToggle.getAttribute("aria-expanded") === "true" &&
      !siteMenu.contains(event.target) && !menuToggle.contains(event.target)) {
    closeMenu();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeMenu();
});

$("clearHistory").addEventListener("click", () => {
  historyItems = [];
  localStorage.removeItem(HISTORY_KEY);
  localStorage.removeItem("linkora-history");
  renderHistory();
});

// PWA installation: show the install control only when the browser supports it.
let deferredInstallPrompt = null;
const installButton = $("installBtn");
const isAppInstalled = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;

if (isAppInstalled) {
  installButton.hidden = true;
  installButton.style.display = "none";
}

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  if (isAppInstalled) return;
  deferredInstallPrompt = event;
  installButton.hidden = false;
  installButton.style.display = "flex";
});

installButton.addEventListener("click", async () => {
  if (!deferredInstallPrompt) {
    showToast(language === "id"
      ? "Jika opsi install belum muncul, gunakan menu browser > Tambahkan ke layar utama."
      : "If install is unavailable, use browser menu > Add to Home screen.");
    closeMenu();
    return;
  }

  deferredInstallPrompt.prompt();
  const choice = await deferredInstallPrompt.userChoice;
  deferredInstallPrompt = null;
  if (choice && choice.outcome === "accepted") {
    installButton.hidden = true;
    installButton.style.display = "none";
  }
  closeMenu();
});

window.addEventListener("appinstalled", () => {
  installButton.hidden = true;
  installButton.style.display = "none";
  closeMenu();
  showToast(language === "id" ? "DLINKORA berhasil dipasang!" : "DLINKORA installed!");
});

// Register the service worker so the website can be installed as a PWA.
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch((error) => {
      console.warn("DLINKORA service worker registration failed:", error);
    });
  });
}

setLanguage();
renderHistory();
