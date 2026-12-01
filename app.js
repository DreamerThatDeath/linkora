const $ = (id) => document.getElementById(id);
let language = "id";
let historyItems = JSON.parse(localStorage.getItem("linkora-history") || "[]");

const copyText = async (text) => {
  try { await navigator.clipboard.writeText(text); showToast(language === "id" ? "Link disalin!" : "Link copied!"); }
  catch { showToast(language === "id" ? "Gagal menyalin link." : "Could not copy link."); }
};
function showToast(message) {
  const t = $("toast"); t.textContent = message; t.classList.add("show");
  clearTimeout(window.__toastTimer); window.__toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
}
const translations = {
 id:{navShorten:"Buat link",navRecent:"Link terbaru",eyebrow:"TAUTANMU, VERSI BARU",headline:'Link panjang.<br><span>Cerita singkat.</span>',subhead:"Ubah URL panjang jadi link ringkas yang siap dibagikan. Cepat, simpel, tanpa drama.",cardLabel:"PEMOTONG LINK",urlLabel:"URL panjang kamu",aliasLabel:'Custom alias <span>(opsional)</span>',aliasHint:"Bikin bagian akhir link sesuai keinginanmu.",submit:"Persingkat link",fineprint:"Didukung oleh is.gd. Custom alias bergantung pada ketersediaan nama.",success:"Link kamu siap",successSub:"Salin dan bagikan ke mana saja.",copy:"Salin",another:"+ Persingkat link lain",fast:"Redirect cepat",simple:"Desain simpel",free:"Gratis digunakan",workspace:"RUANG KERJAMU",recentTitle:"Link terbaru",clear:"Hapus riwayat",empty:"Link yang kamu persingkat akan muncul di sini."},
 en:{navShorten:"Shorten",navRecent:"Recent links",eyebrow:"YOUR LINK, REIMAGINED",headline:'Long links.<br><span>Short story.</span>',subhead:"Turn long URLs into neat, shareable links. Fast, simple, no drama.",cardLabel:"LINK SHORTENER",urlLabel:"Your long URL",aliasLabel:'Custom alias <span>(optional)</span>',aliasHint:"Choose the ending of your short link.",submit:"Shorten link",fineprint:"Powered by is.gd. Custom aliases depend on availability.",success:"Your link is ready",successSub:"Copy it and share it anywhere.",copy:"Copy",another:"+ Shorten another link",fast:"Fast redirects",simple:"Simple by design",free:"Free to use",workspace:"YOUR WORKSPACE",recentTitle:"Recent links",clear:"Clear history",empty:"Your shortened links will appear here."}
};
function setLanguage() {
 const t = translations[language];
 document.querySelectorAll("[data-i18n]").forEach(el => { const key=el.dataset.i18n; if(t[key]) el.innerHTML=t[key]; });
 document.documentElement.lang = language;
 $("langToggle").textContent = language === "id" ? "ID / EN" : "EN / ID";
}
function renderHistory() {
 const list = $("historyList");
 if (!historyItems.length) {
   list.innerHTML = `<div class="empty-state"><span>⌁</span><p>${translations[language].empty}</p></div>`; return;
 }
 list.innerHTML = historyItems.map((item,i)=>`<div class="history-item"><div class="history-icon">↗</div><div class="history-info"><a href="${escapeAttr(item.short)}" target="_blank" rel="noopener">${escapeHtml(item.short)}</a><p>${escapeHtml(item.original)}</p></div><button class="history-copy" data-copy="${i}">${language==="id"?"Salin":"Copy"}</button></div>`).join("");
 list.querySelectorAll("[data-copy]").forEach(btn=>btn.addEventListener("click",()=>copyText(historyItems[Number(btn.dataset.copy)].short)));
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function escapeAttr(s){return escapeHtml(s);}
$("shortenForm").addEventListener("submit", async (event) => {
 event.preventDefault();
 const original = $("longUrl").value.trim();
 const alias = $("alias").value.trim();
 const btn = $("submitBtn"), error = $("error"), result = $("result");
 error.hidden = true; result.hidden = true;
 if (!/^https?:\/\//i.test(original)) { error.textContent = language==="id"?"Masukkan URL yang diawali http:// atau https://.":"Enter a URL starting with http:// or https://."; error.hidden=false; return; }
 if (alias && !/^[a-zA-Z0-9_-]{1,30}$/.test(alias)) { error.textContent=language==="id"?"Alias hanya boleh berisi huruf, angka, - dan _.":"Alias can only contain letters, numbers, - and _."; error.hidden=false; return; }
 btn.disabled=true; btn.querySelector("span").textContent=language==="id"?"Sedang membuat...":"Creating...";
 try {
   const endpoint = new URL("https://is.gd/create.php");
   endpoint.searchParams.set("format","json");
   endpoint.searchParams.set("url",original);
   if(alias) endpoint.searchParams.set("shorturl",alias);
   const response = await fetch(endpoint.toString());
   if (!response.ok) throw new Error("Network error");
   const data = await response.json();
   if (data.errorcode || !data.shorturl) throw new Error(data.errormessage || "Could not shorten URL");
   const short = data.shorturl;
   $("shortUrl").href=short; $("shortUrl").textContent=short; result.hidden=false;
   historyItems = [{short,original,created:Date.now()},...historyItems.filter(x=>x.short!==short)].slice(0,20);
   localStorage.setItem("linkora-history",JSON.stringify(historyItems)); renderHistory();
   $("copyBtn").onclick=()=>copyText(short);
 } catch(err) {
   error.textContent = (language==="id"?"Gagal membuat link: ":"Could not create link: ") + (err.message || "Unknown error") + (language==="id"?" Coba lagi atau gunakan alias lain.":" Try again or use another alias.");
   error.hidden=false;
 } finally { btn.disabled=false; btn.querySelector("span").textContent=translations[language].submit; }
});
$("makeAnother").addEventListener("click",()=>{$("longUrl").value="";$("alias").value="";$("result").hidden=true;$("error").hidden=true;$("longUrl").focus();});
$("langToggle").addEventListener("click",()=>{language=language==="id"?"en":"id";setLanguage();renderHistory();});
$("themeToggle").addEventListener("click",()=>{document.body.classList.toggle("light");localStorage.setItem("linkora-theme",document.body.classList.contains("light")?"light":"dark");});
if(localStorage.getItem("linkora-theme")==="light")document.body.classList.add("light");
$("clearHistory").addEventListener("click",()=>{historyItems=[];localStorage.removeItem("linkora-history");renderHistory();});
setLanguage();renderHistory();