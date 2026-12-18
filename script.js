/* ============ details to edit ============ */
const WEDDING = {
  title: "Assmaa & Mostafa — Wedding",
  start: "2027-01-09T14:30:00+02:00",   // the day starts, Cairo time
  end:   "2027-01-09T20:00:00+02:00",
  venue: "Tree House Orabi",
  map: "https://www.google.com/maps/place/Tree+House+Orabi/@30.1927804,31.4965237,17z/data=!4m6!3m5!1s0x14581b2e506bca2f:0x22a1672b305af754!8m2!3d30.1927804!4d31.4965237!16s%2Fg%2F11vlw3t3ny",
  doneText: "Today is the day",
  details: "",
  ics: "wedding.ics",
  musicOn: "Mute music",
  musicOff: "Play music",
  ...(window.INVITE || {}),             // another language page (ar/) sets its own wording here
};

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- letters that fade in at random ---------- */
function splitLetters(el) {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach((node) => {
    const frag = document.createDocumentFragment();
    node.nodeValue.split(/(\s+)/).forEach((part) => {
      if (!part) return;
      if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
      const w = document.createElement("span");
      w.className = "w";
      [...part].forEach((c) => {
        const ch = document.createElement("span");
        ch.className = "ch";
        ch.textContent = c;
        ch.style.setProperty("--cd", (Math.random() * 1.3).toFixed(2) + "s");
        w.appendChild(ch);
      });
      frag.appendChild(w);
    });
    node.parentNode.replaceChild(frag, node);
  });
}
$$(".shimmer").forEach((el) => {
  if (el.querySelector("svg.t")) return;   // drawn text (Arabic page) is already split into words
  const plain = el.cloneNode(true);                       // line breaks read as spaces
  plain.querySelectorAll("br").forEach((b) => b.replaceWith(" "));
  el.setAttribute("aria-label", plain.textContent.replace(/\s+/g, " ").trim());
  splitLetters(el);
});

/* ---------- petals ---------- */
(function petals() {
  if (reduced) return;
  const box = $("#petals");
  const n = 16;
  for (let i = 0; i < n; i++) {
    const p = document.createElement("i");
    p.className = "petal";
    const size = 6 + Math.random() * 9;
    p.style.setProperty("--x", (Math.random() * 100).toFixed(1) + "%");
    p.style.setProperty("--s", size.toFixed(1) + "px");
    p.style.setProperty("--o", (0.35 + Math.random() * 0.5).toFixed(2));
    p.style.setProperty("--b", size > 12 ? "1px" : "0px");
    p.style.setProperty("--t", (11 + Math.random() * 12).toFixed(1) + "s");
    p.style.setProperty("--dl", (-Math.random() * 20).toFixed(1) + "s");
    p.style.setProperty("--sway", (Math.random() > 0.5 ? 1 : -1) * (14 + Math.random() * 30) + "px");
    box.appendChild(p);
  }
})();

/* ---------- countdown ---------- */
const target = new Date(WEDDING.start).getTime();
const pad = (n) => String(n).padStart(2, "0");
function tick() {
  let diff = Math.max(0, target - Date.now());
  const d = Math.floor(diff / 864e5); diff -= d * 864e5;
  const h = Math.floor(diff / 36e5);  diff -= h * 36e5;
  const m = Math.floor(diff / 6e4);   diff -= m * 6e4;
  const s = Math.floor(diff / 1e3);
  setNum("#cd-d", pad(d));
  setNum("#cd-h", pad(h));
  setNum("#cd-m", pad(m));
  setNum("#cd-s", pad(s));
  if (target - Date.now() <= 0) {
    if (WEDDING.done) WEDDING.done(); else $("#cd-label").textContent = WEDDING.doneText;
  }
}
function setNum(sel, str) {
  const el = $(sel);
  if (el.dataset.v === str) return;
  el.dataset.v = str;
  if (WEDDING.number) el.innerHTML = WEDDING.number(str); else el.textContent = str;
}
tick();
setInterval(tick, 1000);

/* ---------- map + calendar ---------- */
$("#map-link").href = WEDDING.map;
(function calendar() {
  // iPhone / iPad open the .ics file straight in Calendar; other phones and
  // computers get Google Calendar with the event already filled in.
  const btn = $("#add-cal");
  const ua = navigator.userAgent;
  const isIOS = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  btn.removeAttribute("download");
  if (isIOS) {
    btn.href = WEDDING.ics;
    return;
  }
  const z = (iso) => new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const q = new URLSearchParams({
    action: "TEMPLATE",
    text: WEDDING.title,
    dates: z(WEDDING.start) + "/" + z(WEDDING.end),
    location: WEDDING.venue,
    details: WEDDING.details + WEDDING.map,
  });
  btn.href = "https://calendar.google.com/calendar/render?" + q.toString();
  btn.target = "_blank";
  btn.rel = "noopener";
})();

/* ---------- scroll reveals ---------- */
let io;
function startReveals() {
  io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("in");
      io.unobserve(e.target);
    });
  }, { threshold: 0.18, rootMargin: "0px 0px -8% 0px" });
  $$("[data-reveal], .shimmer, [data-wipe], [data-tl]").forEach((el) => io.observe(el));
}

/* ---------- parallax + timeline line ---------- */
const parallaxEls = $$("[data-parallax]").map((el) => ({ el, f: parseFloat(el.dataset.parallax) }));
const timeline = $("#timeline");
let ticking = false;
function onScroll() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    const vh = innerHeight;
    if (!reduced) {
      parallaxEls.forEach(({ el, f }) => {
        const r = el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        const off = (r.top + r.height / 2 - vh / 2) * f;
        el.style.transform = `translate3d(0, ${off.toFixed(1)}px, 0)`;
      });
    }
    if (timeline) {
      const r = timeline.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (vh * 0.72 - r.top) / r.height));
      timeline.style.setProperty("--p", p.toFixed(3));
    }
    ticking = false;
  });
}
addEventListener("scroll", onScroll, { passive: true });
addEventListener("resize", onScroll);

/* ---------- opening the envelope ---------- */
const cover = $("#cover");
let opened = false;
function openInvitation() {
  if (opened) return;
  opened = true;
  scrollTo(0, 0);
  document.body.classList.add("opened");
  cover.classList.add("is-opening");
  setTimeout(() => {
    cover.classList.add("is-leaving");
    document.body.classList.remove("locked");
    startReveals();
    onScroll();
  }, reduced ? 0 : 650);
  setTimeout(() => cover.remove(), reduced ? 50 : 2500);
}
/* Full screen on phones, asked for on the tap itself (browsers refuse it on page load;
   iPhone Safari has no full screen for pages, so it is simply skipped there). */
function goFullscreen() {
  const el = document.documentElement;
  const req = el.requestFullscreen || el.webkitRequestFullscreen;
  if (!req || document.fullscreenElement || !matchMedia("(pointer: coarse)").matches) return;
  try {
    const p = req.call(el, { navigationUI: "hide" });
    if (p && p.catch) p.catch(() => {});
  } catch (e) { /* not allowed here: carry on without it */ }
}
/* ---------- music: starts on the seal tap (browsers refuse sound before a tap) ---------- */
const music = $("#music");
const musicBtn = $("#music-btn");
const MUSIC_VOLUME = 1;      // the level and the soft start are in the file itself (iPhone ignores volume)
let musicWanted = false;   // the guest has it switched on
let fadeTimer = 0;
function showMusicState() {
  const on = !music.paused;
  musicBtn.classList.toggle("is-on", on);
  musicBtn.setAttribute("aria-pressed", String(on));
  musicBtn.setAttribute("aria-label", on ? WEDDING.musicOn : WEDDING.musicOff);
}
function fadeMusicIn() {
  clearInterval(fadeTimer);
  music.volume = 0;                       // (iPhone ignores volume: the track itself starts softly)
  fadeTimer = setInterval(() => {
    music.volume = Math.min(MUSIC_VOLUME, music.volume + MUSIC_VOLUME / 25);
    if (music.volume >= MUSIC_VOLUME) clearInterval(fadeTimer);
  }, 80);
}
function playMusic() {
  musicWanted = true;
  const p = music.play();
  if (p && p.then) p.then(fadeMusicIn).catch(() => { musicWanted = false; showMusicState(); });
}
function stopMusic() {
  musicWanted = false;
  clearInterval(fadeTimer);
  music.pause();
}
music.addEventListener("play", showMusicState);
music.addEventListener("pause", showMusicState);
musicBtn.addEventListener("click", () => (music.paused ? playMusic() : stopMusic()));
/* quiet when the guest leaves the page (map, calendar, another app), back on return */
document.addEventListener("visibilitychange", () => {
  if (document.hidden) { clearInterval(fadeTimer); music.pause(); }
  else if (musicWanted) playMusic();
});

function onOpenTap() {
  if (!opened) { goFullscreen(); playMusic(); }
  openInvitation();
}
$("#seal").addEventListener("click", onOpenTap);
$("#envelope").addEventListener("click", onOpenTap);

/* ?static freezes all motion (for checking layout) */
if (new URLSearchParams(location.search).has("static")) document.documentElement.classList.add("static");

/* open straight away with ?open (handy for previewing sections) */
const params = new URLSearchParams(location.search);
if (params.has("open")) {
  document.documentElement.style.scrollBehavior = "auto";
  openInvitation();
  /* arriving from the language button with the music on: carry it over.
     Browsers refuse sound without a tap on this page, so the first tap starts it. */
  if (params.has("music")) {
    playMusic();
    document.addEventListener("click", (e) => {
      if (music.paused && !musicBtn.contains(e.target)) playMusic();
    }, { once: true });
  }
}

/* ---------- language button: the guest stays past the envelope ---------- */
const langBtn = $("#lang-btn");
if (langBtn) langBtn.addEventListener("click", (e) => {
  if (!opened) return;                    // still on the cover: plain link
  e.preventDefault();
  location.href = langBtn.getAttribute("href") + "?open" + (musicWanted ? "&music" : "");
});
