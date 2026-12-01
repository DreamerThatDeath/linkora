const $ = (id) => document.getElementById(id);

let language = "id";
let historyItems = [];
const HISTORY_KEY = "dlinkora-history";

// Keep links saved by the previous LINKORA version.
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
    navShorten: "Buat link",
    navRecent: "Link terbaru",
    eyebrow: "DREAMER LINKORA",
    headline: 'Link panjang.<br><span>Cerita singkat.</span>',
    subhead: "Ubah URL panjang jadi link ringkas yang siap dibagikan. Cepat, simpel, tanpa drama.",
    cardLabel: "PEMOTONG LINK",
    urlLabel: "URL panjang kamu",
    aliasLabel: 'Custom alias <span>(opsional)</span>',
    aliasHint: "Pilih akhiran link sendiri jika masih tersedia.",
    submit: "Persingkat link",
    fineprint: "Short link disediakan oleh da.gd. Alias mengikuti ketersediaan.",
    success: "Link kamu siap",
    successSub: "Salin dan bagikan ke mana saja.",
    copy: "Salin",
    another: "+ Persingkat link lain",
    fast: "Redirect cepat",
    simple: "Desain simpel",
    free: "Gratis digunakan",
    workspace: "RUANG KERJAMU",
    recentTitle: "Link terbaru",
    clear: "Hapus riwayat",
    empty: "Link yang kamu persingkat akan muncul di sini.",
    invalidUrl: "Masukkan URL valid yang diawali http:// atau https://.",
    invalidAlias: "Alias hanya boleh berisi huruf, angka, tanda hubung (-), atau underscore (_).",
    creating: "Sedang membuat...",
    failed: "Gagal membuat link: "
  },
  en: {
    navShorten: "Shorten",
    navRecent: "Recent links",
    eyebrow: "DREAMER LINKORA",
    headline: 'Long links.<br><span>Short story.</span>',
    subhead: "Turn long URLs into neat, shareable links. Fast, simple, no drama.",
    cardLabel: "LINK SHORTENER",
    urlLabel: "Your long URL",
    aliasLabel: 'Custom alias <span>(optional)</span>',
    aliasHint: "Choose your own ending if it is available.",
    submit: "Shorten link",
    fineprint: "Short links are provided by da.gd. Aliases are subject to availability.",
    success: "Your link is ready",
    successSub: "Copy it and share it anywhere.",
    copy: "Copy",
    another: "+ Shorten another link",
    fast: "Fast redirects",
    simple: "Simple by design",
    free: "Free to use",
    workspace: "YOUR WORKSPACE",
    recentTitle: "Recent links",
    clear: "Clear history",
    empty: "Your shortened links will appear here.",
    invalidUrl: "Enter a valid URL starting with http:// or https://.",
    invalidAlias: "Alias can contain only letters, numbers, hyphens (-), and underscores (_).",
    creating: "Creating...",
    failed: "Could not create link: "
  }
};

function setLanguage() {
  const t = translations[language];
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    if (t[el.dataset.i18n]) el.innerHTML = t[el.dataset.i18n];
  });
  document.documentElement.lang = language;
  $("langToggle").textContent = language === "id" ? "ID / EN" : "EN / ID";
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
        '</a>' +
        '<p>' + escapeHtml(item.original) + '</p>' +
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

// da.gd returns the generated short URL as plain text, not JSON.
async function shortenUrl(original, alias) {
  const endpoint = new URL("https://da.gd/s");
  endpoint.searchParams.set("url", original);
  if (alias) endpoint.searchParams.set("shorturl", alias);

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);

  try {
    const response = await fetch(endpoint.toString(), {
      method: "GET",
      headers: { "Accept": "text/plain" },
      signal: controller.signal,
      cache: "no-store"
    });

    const body = (await response.text()).trim();

    if (!response.ok) {
      throw new Error(body || ("Server returned HTTP " + response.status));
    }

    if (!/^https?:\/\/da\.gd\/[A-Za-z0-9_-]+\/?$/i.test(body)) {
      throw new Error(body || "Respons dari da.gd tidak dikenali. Coba lagi tanpa custom alias.");
    }

    return body;
  } catch (error) {
    if (error.name === "AbortError") {
      throw new Error(language === "id"
        ? "Permintaan timeout. Coba lagi."
        : "The request timed out. Please try again.");
    }
    if (error instanceof TypeError) {
      throw new Error(language === "id"
        ? "Tidak bisa terhubung ke da.gd. Periksa koneksi internet lalu coba lagi."
        : "Could not connect to da.gd. Check your internet connection and try again.");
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
  try {
    parsed = new URL(original);
  } catch {
    parsed = null;
  }

  if (!parsed || !["http:", "https:"].includes(parsed.protocol)) {
    errorBox.textContent = translations[language].invalidUrl;
    errorBox.hidden = false;
    return;
  }

  if (alias && !/^[A-Za-z0-9_-]{1,40}$/.test(alias)) {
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

$("langToggle").addEventListener("click", () => {
  language = language === "id" ? "en" : "id";
  setLanguage();
  renderHistory();
});

$("themeToggle").addEventListener("click", () => {
  document.body.classList.toggle("light");
  localStorage.setItem(
    "linkora-theme",
    document.body.classList.contains("light") ? "light" : "dark"
  );
});

$("clearHistory").addEventListener("click", () => {
  historyItems = [];
  localStorage.removeItem(HISTORY_KEY);
  localStorage.removeItem("linkora-history");
  renderHistory();
});

if (localStorage.getItem("linkora-theme") === "light") {
  document.body.classList.add("light");
}

setLanguage();
renderHistory();
