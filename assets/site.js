/* A1 Photography GTA site script.
   EDIT THESE when something changes. Everything else reads from here. */
const CONFIG = {
  phone: "+14377274621",
  email: "contact@alimalikbusiness.ca",
  // Free Web3Forms access key: paste it here and every request is emailed to you right away.
  // Get one at web3forms.com (enter contact@alimalikbusiness.ca, the key arrives by email). See README.
  web3formsKey: "4d71fbd9-d1a9-4d4b-a47b-3a1635586845",
  // A copy of every request for whoever answers leads (Nayalash). His own free Web3Forms key,
  // made at web3forms.com with nayalash@alimalikbusiness.ca. Leave empty to send to the key above only.
  copyKey: "",
  copyEmail: "nayalash@alimalikbusiness.ca", // also copied on the "Send by email" fallback
  // Backup only, if you'd rather use another form service: paste its form address, for example
  // a free Formspree form like "https://formspree.io/f/abcd1234". Ignored while web3formsKey is filled in.
  formEndpoint: "",
  januaryOn: true, januaryPricingUntil: "2027-01-10", // last day of January pricing
  teamRate: 75,
  teamMinimum: 3,
  extraPhoto: 20,
  teamMorningMax: 12, // most people one Team Day morning fits (about 3 hours)
  teamMax: 40         // most people the booking form takes
};
const PHONE_OK = /^(?:\D*\d){7}/; // at least 7 digits, however they're written
const EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/* Packages. "jan" holds what changes until januaryPricingUntil. */
const PACKAGES = [
  { id: "quick", name: "Quick Headshot", price: 49, who: "Students, first jobs and job seekers",
    items: ["15 minutes", "1 edited photo", "One look, studio backdrop"] },
  { id: "starter", name: "Starter", price: 99, who: "LinkedIn, résumés and work profiles",
    items: ["20 to 30 minutes", "3 edited photos", "Ready in 3 to 5 days, same day possible"],
    jan: { items: ["20 to 30 minutes", "4 edited photos", "Ready in 3 to 5 days, same day possible"], note: "4 photos instead of 3" } },
  { id: "brand", name: "Personal Brand", price: 179, who: "Your website, social media and speaker bios",
    items: ["45 to 60 minutes", "8 edited photos", "Indoor studio plus one outdoor spot"],
    jan: { price: 159, note: "$20 off" } },
  { id: "signature", name: "Signature", price: 249, who: "Realtors, coaches and business owners",
    items: ["About an hour", "15 edited photos", "2 outfits", "Indoor and outdoor"] }
];

/* Your photos. Put the files in assets/photos/ and list them here, best first.
   The first one is the big photo on the home page; the next 4 people photos (Studio, Outdoor, Editorial) fill the home page strip.
   Only add photos of people who said yes to being shown on the website.
   tag is the filter it appears under on the Work page: "Studio", "Outdoor", "Editorial", "Products", "Cars", "Street art" or "Creative".
   Example: { src: "assets/photos/realtor-oakville.jpg", alt: "Realtor in a navy blazer, studio backdrop", tag: "Studio" } */
const PHOTOS = [
  { src: "assets/photos/headshot6.jpg", alt: "Smiling woman with glasses in a pink blazer, warm string lights behind her", tag: "Outdoor" },
  { src: "assets/photos/headshot12.jpg", alt: "Man in glasses and a dark overcoat holding a cologne bottle, soft window light", tag: "Editorial" },
  { src: "assets/photos/headshot4.jpg", alt: "Smiling woman with glasses in a grey plaid blazer, arms crossed, light grey backdrop", tag: "Studio" },
  { src: "assets/photos/headshot11.jpg", alt: "Man with curly hair looking up, golden light on his face, city buildings behind", tag: "Outdoor" },
  { src: "assets/photos/portrait-graffiti-wall.jpg", alt: "Man with curly hair in a black top in front of a pink graffiti wall", tag: "Editorial" },
  { src: "assets/photos/headshot9.jpg", alt: "Woman in a cream scarf smiling and looking up, autumn leaves behind", tag: "Outdoor" },
  { src: "assets/photos/headshot1.jpg", alt: "Smiling man in a navy blazer, arms crossed, white background", tag: "Studio" },
  { src: "assets/photos/headshot5.jpg", alt: "Woman in a pink suit walking through a stone colonnade with hanging lights", tag: "Outdoor" },
  { src: "assets/photos/portrait-red-cap-camera.jpg", alt: "Man in a red cap and sunglasses holding a camera, trees behind him", tag: "Outdoor" },
  { src: "assets/photos/headshot7.jpg", alt: "Black and white portrait of a smiling woman in glasses and a leather jacket", tag: "Editorial" },
  { src: "assets/photos/headshot10.jpg", alt: "Woman in a cream scarf looking at the camera, autumn trees behind", tag: "Outdoor" },
  { src: "assets/photos/portrait-graffiti-profile.jpg", alt: "Man in profile leaning against a pink graffiti wall", tag: "Editorial" },
  { src: "assets/photos/headshot2.jpg", alt: "Woman with glasses in a grey plaid blazer, arms crossed, serious expression, light grey backdrop", tag: "Studio" },
  { src: "assets/photos/headshot8.jpg", alt: "Woman sitting on steps covered in yellow autumn leaves, hands in her hair", tag: "Outdoor" },
  { src: "assets/photos/portrait-red-cap.jpg", alt: "Man in a red cap and red and white jersey standing in a park", tag: "Outdoor" },
  { src: "assets/photos/product-watch-pink.jpg", alt: "Watch with a glowing pink face in the dark", tag: "Products" },
  { src: "assets/photos/product-phone-blue.jpg", alt: "Blue iPhone standing in a soft spotlight", tag: "Products" },
  { src: "assets/photos/product-drink.jpg", alt: "Glass of cola on ice against black", tag: "Products" },
  { src: "assets/photos/product-watch-silver.jpg", alt: "Silver and gold wristwatch against black", tag: "Products" },
  { src: "assets/photos/product-phone.jpg", alt: "iPhone standing on a black surface in soft light", tag: "Products" },
  { src: "assets/photos/product-cologne.jpg", alt: "Guess cologne bottle in low light", tag: "Products" },
  { src: "assets/photos/product-phone-side.jpg", alt: "iPhone lit from the side against black", tag: "Products" },
  { src: "assets/photos/car-g-wagon.jpg", alt: "Black Mercedes G-Wagon parked at dusk", tag: "Cars" },
  { src: "assets/photos/car-headlight.jpg", alt: "Car headlight glowing white and amber at night", tag: "Cars" },
  { src: "assets/photos/car-grille.jpg", alt: "Close-up of a Mercedes grille and star badge", tag: "Cars" },
  { src: "assets/photos/car-hood-star.jpg", alt: "Mercedes hood star on a white car, shallow focus", tag: "Cars" },
  { src: "assets/photos/street-art-face.jpg", alt: "Colourful mural of a face in glasses on a brick wall", tag: "Street art" },
  { src: "assets/photos/street-art-mural.jpg", alt: "Mural of two painted faces in green, pink and orange", tag: "Street art" },
  { src: "assets/photos/street-art-tunnel.jpg", alt: "Black and white mural covering a dark tunnel", tag: "Street art" },
  { src: "assets/photos/art3.jpg", alt: "Close-up of a glowing yellow and green bubble cluster on black", tag: "Creative" },
  { src: "assets/photos/art1.jpg", alt: "Close-up of blue bubbles in a glass bowl", tag: "Creative" },
  { src: "assets/photos/art2.jpg", alt: "Close-up of green-lit bubbles in a glass bowl", tag: "Creative" }
];

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const ARR = '<svg class="arr" viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 8h10.5M9 3.5 13.5 8 9 12.5"/></svg>';
const today = new Date();
const janNow = () => CONFIG.januaryOn && today <= new Date(CONFIG.januaryPricingUntil + "T23:59:59");
let janOn = janNow();
const janEnd = () => new Date(CONFIG.januaryPricingUntil + "T12:00:00").toLocaleDateString("en-CA", { month: "short", day: "numeric" }).replace(".", "");
const params = new URLSearchParams(location.search);
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
if ($("#yr")) $("#yr").textContent = today.getFullYear();

const pkg = id => {
  const p = PACKAGES.find(x => x.id === id);
  return janOn && p.jan ? { ...p, ...p.jan, base: p.price } : { ...p, base: p.price };
};
const bookHref = (id, people) => `book.html?pkg=${id}${people ? "&people=" + people : ""}`;

/* ---------- dated lines: hide one after its data-until day ---------- */
$$("[data-until]").forEach(el => { if (today > new Date(el.dataset.until + "T23:59:59")) el.hidden = true; });

/* ---------- header: glass on scroll, mobile menu ---------- */
const header = $(".top");
const onScroll = () => header && header.classList.toggle("scrolled", scrollY > 10);
addEventListener("scroll", onScroll, { passive: true }); onScroll();
const menuBtn = $("#menuBtn");
if (menuBtn) {
  /* turning a tablet swaps the row of links for the phone menu: don't let the closed menu flash on the way */
  matchMedia("(max-width: 900px)").addEventListener("change", () => { const nav = $(".nav"); nav.style.transition = "none"; setTimeout(() => { nav.style.transition = ""; }, 60); });
  const setMenu = open => {
    if (open) document.documentElement.style.setProperty("--menu-top", header.getBoundingClientRect().bottom + "px");
    $$("main, .foot, .mobile-bar").forEach(el => { el.inert = open; }); // the page behind can't be reached while the menu covers it
    document.body.classList.toggle("nav-open", open);
    menuBtn.setAttribute("aria-expanded", open);
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };
  menuBtn.addEventListener("click", e => {
    const open = menuBtn.getAttribute("aria-expanded") !== "true";
    setMenu(open);
    if (open && !e.detail) $("#nav a").focus(); // opened from the keyboard
  });
  $$("#nav a").forEach(a => a.addEventListener("click", () => setMenu(false)));
  addEventListener("keydown", e => { if (e.key === "Escape" && document.body.classList.contains("nav-open")) { setMenu(false); menuBtn.focus(); } });
  matchMedia("(min-width: 901px)").addEventListener("change", e => { if (e.matches) setMenu(false); });
}

/* ---------- phones: the bar at the bottom waits until you scroll, and stays off the booking page ---------- */
const bar = $(".mobile-bar");
if (bar) {
  const setBar = () => bar.classList.toggle("away", !!$("#bookForm") || scrollY < 240);
  bar.style.transition = "none"; // no slide on the first screen
  addEventListener("scroll", setBar, { passive: true }); setBar();
  requestAnimationFrame(() => requestAnimationFrame(() => { bar.style.transition = ""; }));
}

/* ---------- computers without a texting app: a text link copies the number instead of doing nothing ---------- */
if (finePointer && !/Mac|iPhone|iPad|Android/.test(navigator.userAgent)) document.addEventListener("click", e => {
  const a = e.target.closest('a[href^="sms:"]');
  if (!a || !navigator.clipboard) return;
  e.preventDefault();
  const spot = $("b", a) || a, was = spot.innerHTML, tell = t => { spot.textContent = t; setTimeout(() => { spot.innerHTML = was; }, 2500); };
  navigator.clipboard.writeText("437-727-4621").then(() => tell("Number copied"), () => tell("437-727-4621"));
});

/* ---------- package cards ---------- */
const offerTag = $("#offerTag");
if (offerTag && janOn) offerTag.hidden = false;
function showCards() {
  $("#cards").innerHTML = PACKAGES.map(({ id }, i) => {
    const p = pkg(id);
    const cut = p.price !== p.base;
    return `<article class="card" id="card-${id}" data-reveal style="--d:${i}">
      <h3>${p.name}</h3>
      <p class="who">${p.who}</p>
      <p class="price">$${p.price}${cut ? `<s>$${p.base}</s>` : ""}</p>
      <p class="was">${p.note && janOn ? p.note + " until " + janEnd() : ""}</p>
      <ul>${p.items.map(t => `<li>${t}</li>`).join("")}</ul>
      <a class="btn ghost full" href="${bookHref(id)}">Book ${p.name} ${ARR}</a>
    </article>`;
  }).join("");
}
if ($("#cards")) showCards();

/* ---------- package finder ---------- */
const answers = {};
const REASON = {
  student: "One clean, professional photo is all a first job or school profile needs.",
  linkedin: "A few strong options for LinkedIn and your résumé, without paying for more than you'll use.",
  brand: "Enough variety for a website and social media, including an outdoor shot.",
  pro: "A full set with two outfits and indoor and outdoor shots, so you have a photo for every listing, ad and profile.",
  team: "Everyone on the same backdrop and lighting, so the whole team matches."
};
const FIRST_PICK = { student: "quick", linkedin: "starter", brand: "brand", pro: "signature" };
function suggest() {
  const { use, count } = answers;
  if (use === "team") return "team";
  let id = FIRST_PICK[use];
  if (count === "1") id = use === "pro" || use === "brand" ? "starter" : "quick";
  if (count === "few" && id === "quick") id = "starter";
  if (count === "set" && (id === "quick" || id === "starter")) id = "brand";
  return id;
}
const bring = el => { const r = el.getBoundingClientRect(); if (r.bottom > innerHeight - 90) el.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: r.height > innerHeight - 200 ? "start" : "center" }); };
function showPick() {
  const id = suggest();
  $$(".card").forEach(c => c.classList.toggle("hl", c.id === "card-" + id));
  const box = $("#pick");
  if (id === "team") {
    box.innerHTML = `<div><h3>Team Day</h3><p>${REASON.team} Use the calculator to see your total.</p></div>
      <p class="price">$${CONFIG.teamRate}<small style="font-size:18px">each</small></p>
      <div class="acts"><a class="btn" href="teams.html">See Team Day ${ARR}</a><button type="button" class="linkish" data-restart>Start over</button></div>`;
  } else {
    const p = pkg(id);
    const why = id !== FIRST_PICK[answers.use]
      ? (answers.count === "1" ? "You only need one photo, so a smaller package does the job." : "You want more photos, so this gives you room to choose.")
      : REASON[answers.use];
    box.innerHTML = `<div><p class="small muted" style="margin-bottom:4px">I'd suggest</p><h3>${p.name}</h3><p>${why} ${p.items.slice(0, 2).join(", ")}.</p></div>
      <p class="price">${p.price !== p.base ? `<s>$${p.base}</s>` : ""}$${p.price}</p>
      <div class="acts"><a class="btn" href="${bookHref(id)}">Book ${p.name} ${ARR}</a><button type="button" class="linkish" data-restart>Start over</button></div>`;
  }
  box.hidden = false;
}
if ($("#finderBox")) {
  $$(".opts button").forEach(b => b.addEventListener("click", () => {
    answers[b.dataset.q] = b.dataset.v;
    $$(`.opts button[data-q="${b.dataset.q}"]`).forEach(x => x.setAttribute("aria-pressed", x === b));
    if (b.dataset.q === "use") {
      if (b.dataset.v === "team") { $("#q2").hidden = true; delete answers.count; showPick(); }
      else { $("#q2").hidden = false; if (answers.count) showPick(); else $("#pick").hidden = true; }
    } else showPick();
    bring($("#pick").hidden ? $("#q2") : $("#pick"));
  }));
  $("#finderBox").addEventListener("click", e => {
    if (!e.target.matches("[data-restart]")) return;
    for (const k in answers) delete answers[k];
    $$(".opts button").forEach(x => x.setAttribute("aria-pressed", "false"));
    $("#q2").hidden = true; $("#pick").hidden = true;
    $$(".card").forEach(c => c.classList.remove("hl"));
  });
}

/* ---------- team calculator ---------- */
let showTeam = () => {};
if ($("#tRange")) {
  let people = 6;
  const range = $("#tRange");
  range.max = CONFIG.teamMorningMax; range.min = CONFIG.teamMinimum;
  const team = n => {
    people = Math.max(CONFIG.teamMinimum, Math.min(CONFIG.teamMorningMax, n));
    const out = $("#tCount");
    if (out.textContent !== String(people)) { out.textContent = people; out.classList.remove("bump"); void out.offsetWidth; out.classList.add("bump"); }
    range.value = people;
    range.style.setProperty("--p", ((people - range.min) / (range.max - range.min)) * 100 + "%");
    $("#tTotal").textContent = "$" + (people * CONFIG.teamRate).toLocaleString("en-CA");
    $("#tPhotos").textContent = people * 2;
    const mins = people * 12.5 + 15;            // about 12 to 13 minutes each plus setup
    const h = Math.round(mins / 30) / 2;          // round to the nearest half hour
    $("#tTime").textContent = h < 1 ? "under an hour" : `about ${h} hour${h === 1 ? "" : "s"}`;
    $("#tBook").href = bookHref("team", people); if ($("#tPlan")) $("#tPlan").href = `team-plan.html?people=${people}`;
  };
  $("#tMinus").addEventListener("click", () => team(people - 1));
  $("#tPlus").addEventListener("click", () => team(people + 1));
  range.addEventListener("input", e => team(parseInt(e.target.value, 10)));
  team(6);
  showTeam = () => team(people);
}

/* ---------- what to wear tabs ---------- */
const tabs = $$('[role="tab"]');
function pickTab(t) {
  tabs.forEach((b, i) => {
    const on = b === t;
    b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1;
    $("#" + b.getAttribute("aria-controls")).hidden = !on;
    if (on) b.parentElement.style.setProperty("--i", i);
  });
}
tabs.forEach((t, i) => {
  t.addEventListener("click", () => pickTab(t));
  t.addEventListener("keydown", e => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const n = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length]; pickTab(n); n.focus();
  });
});

/* ---------- photos: hero, home strip, work gallery ---------- */
const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
if (PHOTOS.length) {
  const hv = $("#heroVisual img"); // the page already holds the first photo, so it shows without waiting for this script
  if (hv && hv.getAttribute("src") !== PHOTOS[0].src) { hv.src = PHOTOS[0].src; hv.alt = PHOTOS[0].alt; }
  if ($("#workStrip")) {
    const pick = PHOTOS.slice(1).filter(p => ["Studio", "Outdoor", "Editorial"].includes(p.tag)).slice(0, 4);
    $("#workStrip").hidden = !pick.length;
    $("#strip").innerHTML = pick.map((p, i) => `<a href="work.html" data-reveal style="--d:${i}" aria-label="See more work"><img src="${p.src}" alt="${esc(p.alt)}" loading="lazy"></a>`).join("");
  }
} else if ($("#workEmpty")) $("#workEmpty").hidden = false;
if ($("#gallery") && PHOTOS.length) {
  const gallery = $("#gallery");
  gallery.innerHTML = PHOTOS.map((p, i) => `<button type="button" data-i="${i}" data-tag="${esc(p.tag || "")}" data-reveal style="--d:${i % 3}" aria-label="Open photo: ${esc(p.alt)}"><img src="${p.src}" alt="${esc(p.alt)}" loading="lazy"></button>`).join("");
  /* filter buttons, one per tag in use */
  const tags = [...new Set(PHOTOS.map(p => p.tag).filter(Boolean))];
  const PEOPLE = ["Studio", "Outdoor", "Editorial"];
  const fits = (tag, f) => f === "All" || (f === "People" ? PEOPLE.includes(tag) : tag === f);
  let shown = PHOTOS.map((_, i) => i);
  if (tags.length > 1 && $("#filters")) {
    const bar = $("#filters");
    bar.hidden = false;
    bar.innerHTML = ["People", "All", ...tags].map(t => `<button type="button" class="chip" aria-pressed="false" data-f="${esc(t)}">${esc(t)}<span>${PHOTOS.filter(p => fits(p.tag, t)).length}</span></button>`).join("");
    bar.addEventListener("click", e => {
      const f = e.target.closest("[data-f]"); if (!f) return;
      $$("[data-f]", bar).forEach(x => x.setAttribute("aria-pressed", x === f));
      const t = f.dataset.f;
      shown = PHOTOS.map((p, i) => i).filter(i => fits(PHOTOS[i].tag, t));
      $$("button", gallery).forEach(b => {
        const on = fits(b.dataset.tag, t);
        b.hidden = !on;
        if (on) { b.classList.remove("pop", "wait"); void b.offsetWidth; b.classList.add("pop"); }
      });
    });
    $("[data-f=People]", bar).click(); // open on portraits; the rest is one tap away
  }
  gallery.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    let k = shown.indexOf(+b.dataset.i);
    const lb = document.createElement("div");
    lb.className = "lightbox"; lb.setAttribute("role", "dialog"); lb.setAttribute("aria-modal", "true");
    const many = shown.length > 1;
    lb.innerHTML = `<img alt=""><p class="lb-count" aria-live="polite"></p><button type="button" class="lb-btn lb-close" aria-label="Close">×</button>`
      + (many ? `<button type="button" class="lb-btn lb-prev" aria-label="Previous photo">‹</button><button type="button" class="lb-btn lb-next" aria-label="Next photo">›</button>` : "");
    const img = lb.querySelector("img");
    const show = n => {
      k = (n + shown.length) % shown.length;
      const p = PHOTOS[shown[k]];
      img.src = p.src; img.alt = p.alt; lb.setAttribute("aria-label", p.alt);
      lb.querySelector(".lb-count").textContent = `${k + 1} / ${shown.length}`;
      img.style.animation = "none"; void img.offsetWidth; img.style.animation = "";
    };
    const close = () => { lb.remove(); document.body.style.overflow = ""; b.focus(); document.removeEventListener("keydown", key); };
    const key = e2 => { if (e2.key === "Escape") close(); if (many && e2.key === "ArrowRight") show(k + 1); if (many && e2.key === "ArrowLeft") show(k - 1); };
    lb.addEventListener("click", e2 => {
      if (e2.target === lb || e2.target.classList.contains("lb-close")) close();
      else if (e2.target.classList.contains("lb-next")) show(k + 1);
      else if (e2.target.classList.contains("lb-prev")) show(k - 1);
    });
    /* swipe on phones */
    let sx = null;
    lb.addEventListener("touchstart", e2 => { sx = e2.touches[0].clientX; }, { passive: true });
    lb.addEventListener("touchend", e2 => {
      if (sx === null || !many) return;
      const dx = e2.changedTouches[0].clientX - sx; sx = null;
      if (Math.abs(dx) > 50) show(k + (dx < 0 ? 1 : -1));
    });
    document.addEventListener("keydown", key);
    show(k); document.body.append(lb); document.body.style.overflow = "hidden"; lb.querySelector(".lb-close").focus();
  });
}

/* ---------- scroll reveal ---------- */
/* What's on screen is there from the start. Only what's further down the page fades in. */
(() => {
  if (!("IntersectionObserver" in window) || reduceMotion) return;
  const io = new IntersectionObserver(entries => entries.forEach(({ isIntersecting, target: el }) => {
    if (!isIntersecting) return;
    io.unobserve(el); el.classList.add("show"); el.classList.remove("wait");
    setTimeout(() => el.classList.remove("show"), 1500);
  }), { rootMargin: "0px 0px -6% 0px" });
  $$("[data-reveal]").forEach(el => { if (el.getBoundingClientRect().top > innerHeight) { el.classList.add("wait"); io.observe(el); } });
})();

/* ---------- pointer effects: glow that follows the cursor, magnetic buttons, hero tilt ---------- */
if (finePointer && !reduceMotion) {
  document.addEventListener("pointermove", e => {
    const el = e.target.closest(".glow, .card");
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", e.clientX - r.left + "px");
    el.style.setProperty("--my", e.clientY - r.top + "px");
  }, { passive: true });
  $$(".btn").forEach(b => {
    if (b.classList.contains("full")) return;
    b.addEventListener("pointermove", e => {
      const r = b.getBoundingClientRect();
      b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .18}px, ${(e.clientY - r.top - r.height / 2) * .3}px)`;
    });
    b.addEventListener("pointerleave", () => { b.style.transform = ""; });
  });
  const tilt = $(".tilt");
  if (tilt) {
    const box = tilt.parentElement;
    box.addEventListener("pointermove", e => {
      const r = box.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      tilt.style.transform = `perspective(1000px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`;
    });
    box.addEventListener("pointerleave", () => { tilt.style.transform = ""; });
  }
}

/* ---------- send the request to your inbox ----------
   With a Web3Forms access key, every request is emailed to you the moment it's sent.
   Without one (or if the internet fails), the visitor gets "Send by email" and "Send by text" buttons instead. */
async function sendOnline(subject, fromName, f) {
  const keys = [CONFIG.web3formsKey, CONFIG.copyKey].map(k => (k || "").trim()).filter(Boolean);
  const targets = keys.length ? keys.map(k => ["https://api.web3forms.com/submit", k]) : CONFIG.formEndpoint ? [[CONFIG.formEndpoint, ""]] : [];
  if (!targets.length) return false;
  const post = async ([url, key]) => {
    const data = { subject, _subject: subject, from_name: fromName, name: f.name, phone: f.phone || "not given", message: `${f.body}\n\n${CameFrom.line()}` };
    if (key) data.access_key = key;
    if (f.email) { data.email = f.email; data.replyto = f.email; }
    const stop = new AbortController(), t = setTimeout(() => stop.abort(), 20000); // a stuck connection ends with the email and text buttons
    try {
      const res = await fetch(url, { method: "POST", signal: stop.signal, headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(data) });
      const out = await res.json().catch(() => ({}));
      return res.ok && out.success !== false;
    } catch (_) { return false; } finally { clearTimeout(t); }
  };
  const results = await Promise.all(targets.map(post));
  return results[0]; // the first key (your inbox) decides; the copy is best effort
}
function busy(form, on) {
  const b = form.querySelector('button[type="submit"]');
  if (!b.dataset.label) b.dataset.label = b.innerHTML;
  b.disabled = on; if (on) b.textContent = "Sending..."; else b.innerHTML = b.dataset.label;
}

/* ---------- booking form ---------- */
const sel = $("#pkgSelect");
function fillPackages() {
  sel.innerHTML = PACKAGES.map(({ id }) => { const p = pkg(id); return `<option value="${id}">${p.name}, $${p.price}</option>`; }).join("")
    + `<option value="team">Team Day, $${CONFIG.teamRate} per person</option><option value="unsure">Not sure yet</option>`;
}
function choose(id, people) {
  sel.value = id;
  $("#peopleWrap").hidden = id !== "team";
  if (people) $("#bookForm").elements.people.value = people;
  const tod = $("#todSel");
  [...tod.options].forEach(o => { o.hidden = o.disabled = id === "team" && (o.value === "Afternoon" || o.value === "Evening"); });
  if (id === "team") { $("#bookForm").elements.where.value = "At my office"; tod.value = "Morning"; }
}
if (sel) {
  fillPackages();
  const wanted = params.get("pkg");
  const ok = [...sel.options].some(o => o.value === wanted);
  const n = parseInt(params.get("people"), 10);
  choose(ok ? wanted : "starter", wanted === "team" && n >= CONFIG.teamMinimum ? Math.min(n, CONFIG.teamMax) : 0);
  sel.addEventListener("change", () => choose(sel.value));
  /* Tomorrow in Toronto time, so the date picker is right after 7 PM too */
  const torontoToday = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Toronto", year: "numeric", month: "2-digit", day: "2-digit" }).format(today);
  const tomorrow = new Date(torontoToday + "T12:00:00Z"); tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
  $("#dateIn").min = tomorrow.toISOString().slice(0, 10);
  const day = params.get("date"); if (/^20\d\d-\d\d-\d\d$/.test(day || "") && day >= $("#dateIn").min) $("#dateIn").value = day; // from the Team Day plan
}

/* ---------- booking request ---------- */
/* the message shows right under the field it's about */
function clearErrors() {
  $$("#bookForm .field-hint").forEach(h => h.remove());
  $$('#bookForm [aria-invalid="true"]').forEach(el => el.removeAttribute("aria-invalid"));
  $("#formError").textContent = "";
}
function showError(name, text) {
  const el = $("#bookForm").elements[name];
  el.setAttribute("aria-invalid", "true");
  el.closest("label").insertAdjacentHTML("beforeend", `<span class="field-hint">${text}</span>`);
  $("#formError").textContent = text;
  el.focus({ preventScroll: true });
  el.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
}
if ($("#bookForm")) for (const kind of ["input", "change"]) $("#bookForm").addEventListener(kind, clearErrors);
const nice = iso => { const d = new Date(iso + "T12:00:00"); return d.toLocaleDateString("en-CA", { weekday: "short", month: "short", day: "numeric" }); };
if ($("#bookForm")) $("#bookForm").addEventListener("submit", async e => {
  e.preventDefault();
  if (e.target.querySelector('[type="submit"]').disabled) return; // already sending
  const f = e.target, v = n => (f.elements[n].value || "").trim();
  const id = v("package");
  const label = sel.options[sel.selectedIndex].text;
  const n = parseInt(v("people"), 10);
  clearErrors();
  const err = id === "team" && !(n >= CONFIG.teamMinimum) ? ["people", `Team Days start at ${CONFIG.teamMinimum} people.`] :
    id === "team" && n > CONFIG.teamMax ? ["people", `For more than ${CONFIG.teamMax} people, please call or text so we can plan it together.`] :
    v("date") && v("date") < $("#dateIn").min ? ["date", "Please pick a date from tomorrow on."] :
    !v("name") ? ["name", "Please add your name."] :
    !v("phone") && !v("email") ? ["phone", "Please add a phone number or email so I can confirm."] :
    v("phone") && !PHONE_OK.test(v("phone")) ? ["phone", "Please check your phone number. It looks incomplete."] :
    v("email") && !EMAIL_OK.test(v("email")) ? ["email", "Please check your email address. It looks incomplete."] : null;
  if (err) return showError(...err);
  const when = v("date") ? `${nice(v("date"))}, ${v("tod").toLowerCase()}` : v("tod");
  const body = [
    "Hi, I'd like to book a headshot session.", "",
    `Package: ${label}${id === "team" ? ` for ${n} people ($${(n * CONFIG.teamRate).toLocaleString("en-CA")})` : ""}`,
    `Where: ${v("where")}${v("area") ? ", " + v("area") : ""}`,
    `When: ${when}`,
    `Name: ${v("name")}`,
    v("phone") ? `Phone: ${v("phone")}` : "",
    v("email") ? `Email: ${v("email")}` : "",
    f.elements.sameday.checked ? "Delivery: I need my photos the same day" : "",
    v("notes") ? `Notes: ${v("notes")}` : ""
  ].filter(Boolean).join("\n");
  const subject = `Headshot booking: ${label.split(",")[0]}`;

  busy(f, true);
  const sent = await sendOnline(subject, "A1 Photography website", { name: v("name"), phone: v("phone"), email: v("email"), body });
  busy(f, false);
  if (sent) {
    done("Request sent.", `Thanks, ${v("name").split(" ")[0]}. I've got your request and will ${v("phone") ? "text" : "email"} you soon to confirm.`, []);
    return;
  }
  done("Almost there.", "Your request is written. Send it by email or text and I'll get back to you to confirm.", [
    `<a class="btn full" href="mailto:${CONFIG.email}?${CONFIG.copyEmail ? `cc=${encodeURIComponent(CONFIG.copyEmail)}&` : ""}subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}">Send by email</a>`,
    `<a class="btn ghost full" href="sms:${CONFIG.phone}?&body=${encodeURIComponent(body)}">Send by text</a>`
  ]);
});
function done(title, text, actions) {
  $("#sent h2").textContent = title;
  $("#bookForm").hidden = true;
  $("#sentText").textContent = text;
  $("#sentActions").innerHTML = actions.join("");
  $("#sent").hidden = false; $("#sent").focus({ preventScroll: true });
  $("#sent").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
}
if ($("#again")) $("#again").addEventListener("click", () => { $("#sent").hidden = true; $("#bookForm").hidden = false; });

/* ---------- live settings from the owner's hub (assets/settings.js) ---------- */
SiteSettings.start("a1", v => {
  for (const p of PACKAGES) if (v[p.id]) p.price = v[p.id];
  const brand = PACKAGES.find(p => p.id === "brand");
  if (v.brandJan) brand.jan.price = v.brandJan;
  if (brand.jan.price >= brand.price) brand.jan.price = brand.price;
  brand.jan.note = brand.price > brand.jan.price ? `$${brand.price - brand.jan.price} off` : "";
  if ("janOn" in v) CONFIG.januaryOn = v.janOn;
  if (v.janEnds) CONFIG.januaryPricingUntil = v.janEnds;
  if (v.teamRate) CONFIG.teamRate = v.teamRate;
  if (v.extraPhoto) CONFIG.extraPhoto = v.extraPhoto;
  janOn = janNow();
  const text = { from: "$" + Math.min(...PACKAGES.map(p => p.price)), team: "$" + CONFIG.teamRate, extra: "$" + CONFIG.extraPhoto, janEnds: janEnd() };
  $$("[data-set]").forEach(el => { el.textContent = text[el.dataset.set]; });
  if (offerTag) offerTag.hidden = !janOn;
  if ($("#cards")) { showCards(); }
  if ($("#pick") && !$("#pick").hidden) showPick();
  if (sel) { const kept = sel.value; fillPackages(); sel.value = kept; }
  showTeam();
});
