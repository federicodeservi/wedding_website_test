/* Monica & Federico: interazioni leggere, nessuna dipendenza. */

/* ---------- Configurazione ---------- */
const WEDDING_DATE = new Date("2027-05-28T11:00:00+02:00");
const RSVP_ENABLED = true;               // interruttore generale
const RSVP_ENDPOINT = "https://script.google.com/macros/s/AKfycbzOvQfZpT7rVe7kNnAsOIW-kkHmzF2tc8hV1a3neB90lyq1hm7X_tJUjuC7za31M_je/exec";                // URL della web app Apps Script (vedi README). Finche' e' vuoto il sito mostra "in arrivo".
// Solo testo: sostituisce "febbraio 2027" nell'invito a rispondere. Vuota per scelta: agli invitati si dice "entro febbraio 2027".
const RSVP_DEADLINE = "";
// Chiusura automatica: si risponde fino a tutto il 1 marzo 2027 (ora italiana), poi il modulo lascia il posto al messaggio di chiusura.
const RSVP_CLOSES_AT = new Date("2027-03-02T00:00:00+01:00");
// Dati del conto per i regali: se uno dei due e' vuoto il riquadro IBAN e il pulsante Copia IBAN restano nascosti.
const IBAN = "IT14 Q034 4216 0000 0007 5999 679";   // con gli spazi per leggerlo; Copia IBAN li toglie
const IBAN_INTESTATARIO = "Federico De Servi e Monica Ruggiero";

/* Orologio del sito. Per vedere in anteprima il conto alla rovescia e il programma dal vivo basta aggiungere
   ?ora= all'indirizzo, ad esempio index.html?ora=2027-05-28T13:30 (ora italiana). Da li' il tempo scorre normalmente.
   La chiusura del modulo di conferma usa sempre l'ora vera. */
const CLOCK_OFFSET = (() => {
  let v = "";
  try { v = new URLSearchParams(location.search).get("ora") || ""; } catch {}
  if (!v) return 0;
  if (v.length <= 10) v += "T12:00";
  if (!/(Z|[+-]\d\d:?\d\d)$/.test(v)) {
    const month = Number(v.slice(5, 7));
    v += month >= 4 && month <= 10 ? "+02:00" : "+01:00";   // ora legale o solare, a spanne
  }
  const t = Date.parse(v);
  return Number.isNaN(t) ? 0 : t - Date.now();
})();
const now = () => new Date(Date.now() + CLOCK_OFFSET);

const root = document.documentElement;
root.classList.add("js");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const rand = (min, max) => min + Math.random() * (max - min);

/* ---------- Intro: la busta della partecipazione ---------- */
/* Al tocco (o Invio) il sigillo si preme e si spezza, le ante si aprono, sale il biglietto, escono i cuori
   e si entra nel biglietto fino all'hero. Un secondo tocco salta il resto, Esc salta tutto.
   Con prefers-reduced-motion la busta svanisce e basta.
   Dal sigillo nel footer la busta si rivede: per questo se ne tiene una copia intatta. */
const introTemplate = document.getElementById("intro") ? document.getElementById("intro").cloneNode(true) : null;

function runIntro(intro) {
  const behind = [".skip", "#nav", "#main", ".footer"].map((s) => document.querySelector(s)).filter(Boolean);
  behind.forEach((el) => { el.inert = true; });
  const stage = intro.querySelector(".intro__stage");
  const arch = intro.querySelector(".intro__arch");
  const card = intro.querySelector(".intro__card");
  let started = false;
  let left = false;
  let leaveTimer = 0;
  let burstTimer = 0;

  const finish = () => {
    root.classList.remove("has-intro");   // sblocca lo scroll e fa partire l'animazione dell'hero
    behind.forEach((el) => { el.inert = false; });
    intro.classList.add("is-gone");
    window.setTimeout(() => intro.remove(), reduceMotion ? 400 : 800);
  };
  const leave = () => {
    if (left) return;
    left = true;
    window.clearTimeout(leaveTimer);
    window.clearTimeout(burstTimer);
    document.removeEventListener("keydown", onKey);
    try { sessionStorage.setItem("intro-vista", "1"); } catch {}
    if (reduceMotion) { intro.classList.add("is-leaving"); finish(); return; }
    // Si entra nel biglietto: lo zoom parte dal suo centro
    const s = stage.getBoundingClientRect();
    const c = card.getBoundingClientRect();
    const open = intro.classList.contains("is-opening");
    const cx = c.left + c.width / 2 - s.left;
    const cy = (open ? c.top + c.height / 2 : s.height * 0.55 + s.top) - s.top;
    stage.style.transformOrigin = `${cx}px ${cy}px`;
    intro.classList.add("is-leaving");
    window.setTimeout(finish, 950);
  };

  /* Briciole di ceralacca attorno al sigillo */
  const crumbs = () => {
    for (let i = 0; i < 7; i++) {
      const el = document.createElement("span");
      el.className = "intro__crumb";
      const angle = rand(0, Math.PI * 2);
      const dist = rand(22, 54);
      el.style.setProperty("--s", `${rand(3, 6.5).toFixed(1)}px`);
      el.style.setProperty("--dx", `${(Math.cos(angle) * dist).toFixed(1)}px`);
      el.style.setProperty("--dy", `${(Math.sin(angle) * dist * 0.7 + 26).toFixed(1)}px`);
      el.style.setProperty("--rot", `${rand(-220, 220).toFixed(0)}deg`);
      arch.appendChild(el);
    }
  };
  /* Cuori che escono dalla busta insieme al biglietto */
  const burst = () => {
    const w = arch.getBoundingClientRect().width;
    for (let i = 0; i < 9; i++) {
      const el = document.createElement("img");
      el.className = "intro__burst";
      el.src = "assets/img/disegni/cuore.webp";
      el.alt = "";
      el.style.setProperty("--s", `${rand(0.045, 0.085) * w}px`);
      arch.appendChild(el);
      const dx = rand(-0.72, 0.72) * w;
      const dy = -rand(0.55, 1.2) * w;
      const spin = rand(-40, 40);
      el.animate([
        { opacity: 0, transform: "translate(0, 0) scale(.3) rotate(0deg)" },
        { opacity: 1, offset: 0.15 },
        { opacity: 1, transform: `translate(${dx * 0.8}px, ${dy * 0.85}px) scale(1) rotate(${spin}deg)`, offset: 0.7 },
        { opacity: 0, transform: `translate(${dx}px, ${dy + 0.08 * w}px) scale(.9) rotate(${spin * 1.4}deg)` },
      ], { duration: rand(1300, 1900), delay: i * 55, easing: "cubic-bezier(.2,.7,.3,1)", fill: "both" });
    }
  };

  const open = () => {
    if (left) return;
    if (started) { leave(); return; }   // secondo tocco: si va subito al sito
    started = true;
    if (reduceMotion) { leave(); return; }
    crumbs();
    intro.classList.add("is-opening");
    try { if (navigator.vibrate) navigator.vibrate(12); } catch {}
    burstTimer = window.setTimeout(burst, 1750);
    leaveTimer = window.setTimeout(leave, 3350);
  };
  function onKey(e) {
    if (e.key === "Escape") leave();
  }

  intro.addEventListener("click", open);
  document.addEventListener("keydown", onKey);
  arch.focus({ preventScroll: true });
}

/* Rivedere la busta dal sigillo nel footer: si rimette una copia intatta e l'hero riparte da capo */
function replayIntro() {
  if (!introTemplate) {   // dalla pagina di conferma: si torna alla home, che la mostra di nuovo
    try { sessionStorage.removeItem("intro-vista"); } catch {}
    location.href = "index.html";
    return;
  }
  if (root.classList.contains("has-intro")) return;
  const old = document.getElementById("intro");
  if (old) old.remove();
  const intro = introTemplate.cloneNode(true);
  intro.classList.add("intro--replay");
  document.body.prepend(intro);
  root.classList.add("has-intro", "hero-rewind");
  void intro.offsetWidth;
  root.classList.remove("hero-rewind");
  window.setTimeout(() => window.scrollTo({ top: 0, behavior: "instant" }), reduceMotion ? 0 : 450);
  runIntro(intro);
}

if (introTemplate && root.classList.contains("has-intro")) runIntro(document.getElementById("intro"));

document.querySelectorAll("[data-replay-intro]").forEach((btn) => {
  btn.addEventListener("click", () => {
    if (btn.classList.contains("is-cracked")) return;
    btn.classList.add("is-cracked");
    window.setTimeout(replayIntro, reduceMotion ? 0 : 520);
    window.setTimeout(() => btn.classList.remove("is-cracked"), 1600);
  });
});

/* ---------- Menu mobile ---------- */
const nav = document.getElementById("nav");
const toggle = document.getElementById("navToggle");
const menu = document.getElementById("navMenu");

function setMenu(open) {
  toggle.setAttribute("aria-expanded", String(open));
  toggle.setAttribute("aria-label", open ? "Chiudi il menu" : "Apri il menu");
  menu.classList.toggle("is-open", open);
  document.body.classList.toggle("nav-open", open);   // blocca lo scroll dietro il menu a tutto schermo
}

toggle.addEventListener("click", () => {
  setMenu(toggle.getAttribute("aria-expanded") !== "true");
});
menu.addEventListener("click", (e) => {
  if (e.target.tagName === "A") setMenu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
    setMenu(false);
    toggle.focus();
  }
});
/* Tornando sopra i 860px il menu resta visibile in linea: si chiude lo stato a tutto schermo. */
window.matchMedia("(min-width: 861px)").addEventListener("change", (e) => {
  if (e.matches) setMenu(false);
});

/* Bordo della barra quando si scorre (sentinella + IntersectionObserver, niente listener di scroll) */
const sentinel = document.querySelector(".nav-sentinel");
new IntersectionObserver(([entry]) => {
  nav.classList.toggle("is-scrolled", !entry.isIntersecting);
}).observe(sentinel);

/* ---------- Programma dal vivo ---------- */
/* Il 28 maggio la tappa in corso viene evidenziata da sola. Gli orari stanno in index.html:
   data-start su ogni tappa e data-end sulla lista (fine della festa). */
const timeline = document.querySelector(".timeline");
const steps = timeline ? Array.from(timeline.querySelectorAll(".timeline__item")).map((el) => ({
  el,
  start: new Date(el.dataset.start),
  title: el.querySelector(".timeline__title"),
  name: el.querySelector(".timeline__title").textContent.trim(),
})) : [];
const PROGRAM_END = timeline && timeline.dataset.end ? new Date(timeline.dataset.end) : new Date(WEDDING_DATE.getTime() + 13 * 3600000);
const WEDDING_DAY_START = new Date("2027-05-28T00:00:00+02:00");

/* Indice della tappa in corso, -1 se non e' il momento */
function currentStep(t = now()) {
  if (t < WEDDING_DATE || t >= PROGRAM_END) return -1;
  let current = -1;
  steps.forEach((step, i) => { if (t >= step.start) current = i; });
  return current;
}
function setBadge(step, text, next) {
  let badge = step.title.querySelector(".timeline__now");
  if (!text) { if (badge) badge.remove(); return; }
  if (!badge) {
    badge = document.createElement("span");
    step.title.append(" ", badge);
  }
  badge.className = "timeline__now" + (next ? " timeline__now--next" : "");
  badge.textContent = text;
}
function updateLive() {
  if (!steps.length) return;
  const t = now();
  const current = currentStep(t);
  const next = current === -1 && t >= WEDDING_DAY_START && t < WEDDING_DATE ? 0 : -1;   // la mattina, prima della cerimonia
  steps.forEach((step, i) => {
    step.el.classList.toggle("is-now", i === current);
    step.el.classList.toggle("is-past", current > i);
    if (current >= i) step.el.classList.add("is-reached");   // tappe passate e in corso: icona gia' disegnata
    setBadge(step, i === current ? "Adesso" : i === next ? "Tra poco" : "", i === next);
  });
}
updateLive();

/* ---------- Countdown ---------- */
/* Giorni, ore e minuti al 28 maggio alle 11. Il tono cambia avvicinandosi: nell'ultimo mese, nell'ultima
   settimana, nell'ultimo giorno (restano solo ore e minuti), durante la giornata (tappa in corso) e dopo. */
const countdown = document.getElementById("countdown");
if (countdown) {
  const unitsEl = countdown.querySelector("[data-countdown-units]");
  const headlineEl = countdown.querySelector("[data-countdown-headline]");
  const labelEl = countdown.querySelector("[data-countdown-label]");
  const numbers = {};
  const words = {};
  ["d", "h", "m"].forEach((k) => {
    numbers[k] = countdown.querySelector(`[data-countdown="${k}"]`);
    words[k] = countdown.querySelector(`[data-countdown-word="${k}"]`);
  });
  const WORDS = { d: ["giorno", "giorni"], h: ["ora", "ore"], m: ["minuto", "minuti"] };
  let first = true;

  const setText = (el, text, tick) => {
    if (el.textContent === text) return;
    el.textContent = text;
    if (tick && !first) {
      el.classList.remove("is-tick");
      void el.offsetWidth;
      el.classList.add("is-tick");
    }
  };
  const showUnits = (values, label) => {
    headlineEl.hidden = true;
    unitsEl.hidden = false;
    ["d", "h", "m"].forEach((k) => {
      const unit = numbers[k].parentElement;
      unit.hidden = values[k] === undefined;
      if (values[k] === undefined) return;
      setText(numbers[k], String(values[k]), true);
      setText(words[k], WORDS[k][values[k] === 1 ? 0 : 1]);
    });
    setText(labelEl, label);
  };
  const showHeadline = (headline, label) => {
    unitsEl.hidden = true;
    headlineEl.hidden = false;
    setText(headlineEl, headline, true);
    setText(labelEl, label);
  };

  const updateCountdown = () => {
    const t = now();
    const diff = WEDDING_DATE - t;
    if (diff > 0) {
      const minutes = Math.ceil(diff / 60000);   // arrotondato in su: a zero si arriva alle 11 in punto
      const d = Math.floor(minutes / 1440);
      const h = Math.floor((minutes % 1440) / 60);
      const m = minutes % 60;
      if (d >= 30) showUnits({ d, h, m }, "al grande giorno");
      else if (d >= 7) showUnits({ d, h, m }, "al grande giorno, manca poco!");
      else if (d >= 1) showUnits({ d, h, m }, "e ci siamo quasi!");
      else if (h >= 1) showUnits({ h, m }, "al nostro sì!");
      else showUnits({ m }, "al nostro sì!");
    } else if (t < PROGRAM_END) {
      const step = steps[currentStep(t)];
      if (step) showHeadline("Adesso", step.name.charAt(0).toLowerCase() + step.name.slice(1) + "!");
      else showHeadline("Oggi", "ci sposiamo!");
    } else {
      showHeadline("Grazie", "a tutti per aver festeggiato con noi");
    }
    first = false;
  };
  updateCountdown();
  window.setInterval(() => { updateCountdown(); updateLive(); }, 1000);
}

/* ---------- Apparizioni allo scroll ---------- */
const revealEls = document.querySelectorAll(".reveal");
const ramoSections = document.querySelectorAll(".has-deco");
const growRamo = (section) => section.querySelectorAll(".deco-ramo").forEach((el) => el.classList.add("is-visible"));
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: "0px 0px -8% 0px" });
  revealEls.forEach((el) => io.observe(el));

  /* I rami lilla crescono dalla base quando la loro sezione entra nello schermo. Si osserva la sezione
     e non il ramo: finche' non e' cresciuto il ramo e' tutto ritagliato e per l'observer non si vede mai. */
  const ramoIo = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        growRamo(entry.target);
        ramoIo.unobserve(entry.target);
      }
    });
  }, { rootMargin: "0px 0px -18% 0px" });
  ramoSections.forEach((el) => ramoIo.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add("is-visible"));
  ramoSections.forEach(growRamo);
}

/* ---------- Programma: la linea si disegna scorrendo ---------- */
/* La linea scende fino a poco sotto meta' schermo; quando raggiunge un'icona, l'icona si disegna.
   Arrivata in fondo sboccia il mazzetto. Con "riduci movimento" e' tutto gia' disegnato. */
if (timeline && !reduceMotion) {
  timeline.classList.add("timeline--live");
  let queued = false;
  const draw = () => {
    queued = false;
    const rect = timeline.getBoundingClientRect();
    if (!rect.height) return;
    const progress = Math.min(1, Math.max(0, (window.innerHeight * 0.62 - rect.top) / rect.height));
    timeline.style.setProperty("--tl-progress", progress.toFixed(4));
    const reached = progress * rect.height;
    steps.forEach((step) => {
      if (reached >= step.el.offsetTop + 14) step.el.classList.add("is-reached");
    });
    if (progress >= 1) timeline.classList.add("is-complete");
  };
  const queue = () => {
    if (queued) return;
    queued = true;
    window.requestAnimationFrame(draw);
  };
  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", queue);
  draw();
}

/* ---------- Cuori: scoppiano al tocco e ricrescono ---------- */
if (!reduceMotion) {
  document.querySelectorAll('main img[src$="cuore.webp"], .footer img[src$="cuore.webp"], .hero__heart').forEach((img) => {
    img.classList.add("pop-heart");
  });
  document.addEventListener("click", (e) => {
    const heart = e.target instanceof Element ? e.target.closest(".pop-heart") : null;
    if (!heart || heart.dataset.popping) return;
    heart.dataset.popping = "1";
    const r = heart.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const size = Math.max(9, Math.min(18, r.width * 0.6));
    const out = heart.animate([{ scale: 1, opacity: 1 }, { scale: 1.5, opacity: 1, offset: 0.4 }, { scale: 0, opacity: 0 }],
      { duration: 300, easing: "ease-out", fill: "forwards" });
    for (let i = 0; i < 7; i++) {
      const bit = document.createElement("img");
      bit.className = "heart-bit";
      bit.src = "assets/img/disegni/cuore.webp";
      bit.alt = "";
      const s = size * rand(0.55, 1);
      bit.style.cssText = `left:${cx - s / 2}px;top:${cy - s * 0.66}px;width:${s}px`;
      document.body.appendChild(bit);
      const angle = (i / 7) * Math.PI * 2 + rand(-0.35, 0.35);
      const dist = rand(26, 58);
      const dx = Math.cos(angle) * dist;
      const dy = Math.sin(angle) * dist - 12;
      bit.animate([
        { opacity: 1, transform: "translate(0, 0) scale(.4) rotate(0deg)" },
        { opacity: 1, transform: `translate(${dx}px, ${dy}px) scale(1) rotate(${rand(-50, 50)}deg)`, offset: 0.6 },
        { opacity: 0, transform: `translate(${dx * 1.15}px, ${dy + 16}px) scale(.8) rotate(${rand(-70, 70)}deg)` },
      ], { duration: rand(650, 900), delay: 90, easing: "cubic-bezier(.2,.7,.3,1)", fill: "both" })
        .onfinish = () => bit.remove();
    }
    window.setTimeout(() => {
      out.cancel();
      heart.animate([{ scale: 0, opacity: 0 }, { scale: 1.2, opacity: 1, offset: 0.7 }, { scale: 1, opacity: 1 }],
        { duration: 520, easing: "cubic-bezier(.2,.7,.3,1)" })
        .onfinish = () => { delete heart.dataset.popping; };
    }, 950);
  });
}

/* ---------- Petali: qualcuno cade mentre si scorre la home ---------- */
if (!reduceMotion && document.querySelector(".hero")) {
  const layer = document.createElement("div");
  layer.className = "petals";
  layer.setAttribute("aria-hidden", "true");
  document.body.appendChild(layer);
  const EVERY = 420;   // un petalo ogni tot pixel scorsi
  const MAX = 6;       // mai piu' di cosi' insieme
  let lastY = window.scrollY;
  let travelled = 0;
  let alive = 0;

  const spawn = () => {
    const petal = document.createElement("span");
    petal.className = "petal" + (Math.random() < 0.4 ? " petal--crema" : "");
    const size = rand(10, 16);
    petal.style.cssText = `left:${rand(2, 98)}%;width:${size}px;height:${size}px`;
    const inner = document.createElement("i");
    petal.appendChild(inner);
    layer.appendChild(petal);
    alive++;
    const duration = rand(5200, 8600);
    const drift = rand(30, 90) * (Math.random() < 0.5 ? -1 : 1);
    const spin = rand(200, 480) * (Math.random() < 0.5 ? -1 : 1);
    // Fuori cade dritto, dentro oscilla e ruota: cosi' la caduta resta regolare
    inner.animate([
      { transform: `translateX(${-drift}px) rotate(0deg)` },
      { transform: `translateX(${drift}px) rotate(${spin}deg)` },
    ], { duration: duration / 3, iterations: 3, direction: "alternate", easing: "ease-in-out" });
    petal.animate([
      { transform: "translateY(0)", opacity: 0 },
      { opacity: 0.9, offset: 0.08 },
      { opacity: 0.9, offset: 0.8 },
      { transform: `translateY(${window.innerHeight + 60}px)`, opacity: 0 },
    ], { duration, easing: "linear" })
      .onfinish = () => { petal.remove(); alive--; };
  };

  window.addEventListener("scroll", () => {
    const y = window.scrollY;
    travelled += Math.abs(y - lastY);
    lastY = y;
    if (travelled < EVERY) return;
    travelled = 0;
    if (alive < MAX && !root.classList.contains("has-intro") && document.visibilityState === "visible") spawn();
  }, { passive: true });
}

/* ---------- Galleria: carosello a scorrimento automatico ---------- */
const carousel = document.getElementById("galleryCarousel");
if (carousel) {
  const track = carousel.querySelector(".carousel__track");
  const SPEED = 28; // px al secondo

  // Duplica la sequenza una volta: quando lo scroll supera la prima meta' torna indietro di una meta',
  // cosi' la riga sembra infinita in entrambe le direzioni.
  const originals = Array.from(track.children);
  originals.forEach((item) => {
    const clone = item.cloneNode(true);
    clone.setAttribute("aria-hidden", "true");
    clone.querySelectorAll("img").forEach((img) => { img.alt = ""; img.loading = "lazy"; });
    track.appendChild(clone);
  });
  const gap = () => parseFloat(getComputedStyle(track).gap) || 0;
  const half = () => originals.reduce((w, el) => w + el.getBoundingClientRect().width, 0) + gap() * originals.length;

  let paused = false;
  let resumeTimer = 0;
  let last = 0;
  let dragging = false, startX = 0, startScroll = 0;
  const pause = () => { paused = true; window.clearTimeout(resumeTimer); };
  const resumeSoon = (ms = 2500) => {
    window.clearTimeout(resumeTimer);
    resumeTimer = window.setTimeout(() => { paused = false; last = 0; }, ms);
  };

  const wrap = () => {
    const h = half();
    if (!h) return;
    if (carousel.scrollLeft >= h) carousel.scrollLeft -= h;
    else if (carousel.scrollLeft <= 0 && dragging) carousel.scrollLeft += h;
  };

  const tick = (now) => {
    if (!paused && document.visibilityState === "visible") {
      if (last) carousel.scrollLeft += (SPEED * (now - last)) / 1000;
      last = now;
    } else {
      last = 0;
    }
    wrap();
    window.requestAnimationFrame(tick);
  };
  if (!reduceMotion) window.requestAnimationFrame(tick);

  // Si ferma quando l'utente interagisce, riparte poco dopo.
  carousel.addEventListener("mouseenter", pause);
  carousel.addEventListener("mouseleave", () => resumeSoon(600));
  carousel.addEventListener("focusin", pause);
  carousel.addEventListener("focusout", () => resumeSoon(600));
  carousel.addEventListener("touchstart", pause, { passive: true });
  carousel.addEventListener("touchend", () => resumeSoon(), { passive: true });
  carousel.addEventListener("wheel", () => { pause(); resumeSoon(); }, { passive: true });
  carousel.addEventListener("scroll", wrap, { passive: true });

  // Trascinamento col mouse su desktop.
  carousel.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse") return;
    dragging = true; startX = e.clientX; startScroll = carousel.scrollLeft;
    carousel.classList.add("is-dragging"); pause();
  });
  window.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    carousel.scrollLeft = startScroll - (e.clientX - startX);
  });
  const endDrag = () => {
    if (!dragging) return;
    dragging = false; carousel.classList.remove("is-dragging"); resumeSoon();
  };
  window.addEventListener("pointerup", endDrag);
  window.addEventListener("pointercancel", endDrag);
}

/* ---------- Copia IBAN ---------- */
const ibanBox = document.getElementById("iban");
const copyBtn = document.getElementById("copyIban");
const ibanEl = document.getElementById("ibanValue");
if (ibanBox && IBAN && IBAN_INTESTATARIO) {
  ibanEl.textContent = IBAN;
  document.getElementById("ibanHolder").textContent = IBAN_INTESTATARIO;
  ibanBox.hidden = false;
}
if (copyBtn && ibanEl && IBAN && IBAN_INTESTATARIO) copyBtn.addEventListener("click", async () => {
  const text = ibanEl.textContent.replace(/\s+/g, "");
  try {
    await navigator.clipboard.writeText(text);
    copyBtn.textContent = "Copiato";
  } catch {
    copyBtn.textContent = "Seleziona e copia";
  }
  setTimeout(() => { copyBtn.textContent = "Copia IBAN"; }, 2200);
});

/* ---------- RSVP ---------- */
const form = document.getElementById("rsvpForm");
const paused = document.getElementById("rsvpPaused");
const status = document.getElementById("rsvpStatus");
const submitBtn = document.getElementById("rsvpSubmit");
const closedBox = document.getElementById("rsvpClosed");
const rsvpClosed = () => new Date() >= RSVP_CLOSES_AT;
function closeRsvp() {
  form.hidden = true;
  paused.hidden = true;
  closedBox.hidden = false;
}

/* Esito dell'invio: la prima riga in grassetto, le altre a capo sotto */
function setStatus(kind, title, ...lines) {
  const strong = document.createElement("strong");
  strong.textContent = title;
  status.replaceChildren(strong, ...lines.flatMap((line) => [document.createElement("br"), line]));
  status.className = "form__status " + kind;
}

if (form && RSVP_ENABLED && RSVP_ENDPOINT && rsvpClosed()) {
  closeRsvp();
} else if (form && RSVP_ENABLED && RSVP_ENDPOINT) {
  paused.hidden = true;
  form.hidden = false;

  if (RSVP_DEADLINE) {
    form.querySelector("[data-rsvp-deadline]").textContent = RSVP_DEADLINE;
    form.querySelector("[data-rsvp-deadline-wrap]").hidden = false;
  }

  /* I dettagli (adulti, bambini, intolleranze) compaiono solo per chi viene. Il fieldset disabilitato non viene inviato. */
  const presenteFields = document.getElementById("presenteFields");
  const presenzaField = document.getElementById("presenzaField");
  const syncPresenza = () => {
    const viene = form.presenza.value === "si";
    presenteFields.hidden = !viene;
    presenteFields.disabled = !viene;
    if (form.presenza.value) presenzaField.classList.remove("is-invalid");
  };
  presenzaField.addEventListener("change", syncPresenza);

  /* Il campo dei bambini (nomi ed eta') compare solo se ci sono bambini */
  const bambini = form.querySelector("#bambini");
  const etaField = document.getElementById("etaBambiniField");
  const syncBambini = () => { etaField.hidden = !(Number(bambini.value) > 0); };
  bambini.addEventListener("input", syncBambini);
  syncPresenza();
  syncBambini();

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (rsvpClosed()) { closeRsvp(); return; }   // pagina aperta da prima della scadenza
    const nomeField = form.querySelector("#nome").closest(".field");
    const nome = form.nome.value.trim();
    const presenza = form.presenza.value;
    nomeField.classList.toggle("is-invalid", !nome);
    presenzaField.classList.toggle("is-invalid", !presenza);
    if (!nome) { form.nome.focus(); return; }
    if (!presenza) { form.presenza[0].focus(); return; }

    submitBtn.disabled = true;
    status.textContent = "Invio in corso...";
    status.className = "form__status";

    try {
      const body = new URLSearchParams(new FormData(form));
      const res = await fetch(RSVP_ENDPOINT, { method: "POST", body });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || "Errore");
      form.reset();
      syncPresenza();
      syncBambini();
      if (presenza === "si") {
        setStatus("is-ok", "Risposta ricevuta", "Che bello, ci sarete!", "Abbiamo ricevuto la vostra risposta e non vediamo l’ora di festeggiare insieme.");
      } else {
        setStatus("is-ok", "Risposta ricevuta", "Grazie per averci avvisato. Ci dispiace non avervi con noi, ci mancherete!");
      }
    } catch {
      setStatus("is-err", "Non siamo riusciti a inviare la risposta.", "Riprovate tra qualche istante. Se il problema continua, riprovate più tardi.");
    } finally {
      submitBtn.disabled = false;
    }
  });
}
