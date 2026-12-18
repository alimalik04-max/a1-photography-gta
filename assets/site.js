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
  januaryPricingUntil: "2027-01-10", // last day of January pricing
  teamRate: 75,
  teamMinimum: 3,
  extraPhoto: 20,
  teamMorningMax: 12, // most people one Team Day morning fits (about 3 hours)
  teamMax: 40         // most people the booking form takes
};
const EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/* Packages. "jan" holds what changes until januaryPricingUntil. */
const PACKAGES = [
  { id: "quick", name: "Quick Headshot", price: 49, who: "Students, first jobs and job seekers",
    items: ["15 minutes", "1 edited photo", "One look, studio backdrop"] },
  { id: "starter", name: "Starter", price: 99, who: "LinkedIn, résumés and work profiles",
    items: ["20 to 30 minutes", "3 edited photos", "Photos ready in 3 to 5 days"],
    jan: { items: ["20 to 30 minutes", "4 edited photos", "Photos ready in 3 to 5 days"], note: "4 photos instead of 3" } },
  { id: "brand", name: "Personal Brand", price: 179, who: "Your website, social media and speaker bios",
    items: ["45 to 60 minutes", "8 edited photos", "Indoor studio plus one outdoor spot"],
    jan: { price: 159, note: "$20 off" } },
  { id: "signature", name: "Signature", price: 249, who: "Realtors, coaches and business owners",
    items: ["About an hour", "15 edited photos", "2 outfits", "Indoor and outdoor"] }
];

/* Your photos. Put the files in assets/photos/ and list them here, newest first.
   Only add photos of people who said yes to being shown on the website.
   Example: { src: "assets/photos/realtor-oakville.jpg", alt: "Realtor in a navy blazer, studio backdrop" } */
const PHOTOS = [];

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const today = new Date();
const janOn = today <= new Date(CONFIG.januaryPricingUntil + "T23:59:59");
$("#yr").textContent = today.getFullYear();

const pkg = id => {
  const p = PACKAGES.find(x => x.id === id);
  return janOn && p.jan ? { ...p, ...p.jan, base: p.price } : { ...p, base: p.price };
};

/* ---------- package cards ---------- */
if (janOn) $("#offerTag").hidden = false;
$("#cards").innerHTML = PACKAGES.map(({ id }) => {
  const p = pkg(id);
  const cut = p.price !== p.base;
  return `<article class="card" id="card-${id}">
    <h3>${p.name}</h3>
    <p class="who">${p.who}</p>
    <p class="price">$${p.price}${cut ? `<s>$${p.base}</s>` : ""}</p>
    <p class="was">${p.note && janOn ? p.note + " until Jan 10" : ""}</p>
    <ul>${p.items.map(i => `<li>${i}</li>`).join("")}</ul>
    <a class="btn line" href="#book" data-book="${id}">Book ${p.name}</a>
  </article>`;
}).join("");

/* ---------- booking form package list ---------- */
const sel = $("#pkgSelect");
sel.innerHTML = PACKAGES.map(({ id }) => { const p = pkg(id); return `<option value="${id}">${p.name}, $${p.price}</option>`; }).join("")
  + `<option value="team">Team Day, $${CONFIG.teamRate} per person</option><option value="unsure">Not sure yet</option>`;
sel.value = "starter";
function choose(id, people) {
  sel.value = id;
  $("#peopleWrap").hidden = id !== "team";
  if (people) $("#bookForm").elements.people.value = people;
  const tod = $("#todSel");
  [...tod.options].forEach(o => { o.hidden = o.disabled = id === "team" && (o.value === "Afternoon" || o.value === "Evening"); });
  if (id === "team") { $("#bookForm").elements.where.value = "At my office"; tod.value = "Morning"; }
}
sel.addEventListener("change", () => choose(sel.value));
document.addEventListener("click", e => {
  const a = e.target.closest("[data-book]");
  if (a) choose(a.dataset.book);
});
/* Tomorrow in Toronto time, so the date picker is right after 7 PM too */
const torontoToday = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Toronto", year: "numeric", month: "2-digit", day: "2-digit" }).format(today);
const tomorrow = new Date(torontoToday + "T12:00:00Z"); tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
$("#dateIn").min = tomorrow.toISOString().slice(0, 10);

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
function showPick() {
  const id = suggest();
  $$(".card").forEach(c => c.classList.toggle("hl", c.id === "card-" + id));
  const box = $("#pick");
  if (id === "team") {
    box.innerHTML = `<div><h3>Team Day</h3><p>${REASON.team} Use the calculator below to see your total.</p></div>
      <p class="price">$${CONFIG.teamRate}<small style="font-size:18px"> each</small></p>
      <div class="acts"><a class="btn" href="#teams">See Team Day</a><button type="button" class="linkish" data-restart>Start over</button></div>`;
  } else {
    const p = pkg(id);
    const why = id !== FIRST_PICK[answers.use]
      ? (answers.count === "1" ? "You only need one photo, so a smaller package does the job." : "You want more photos, so this gives you room to choose.")
      : REASON[answers.use];
    box.innerHTML = `<div><p class="small" style="opacity:.6;margin-bottom:4px">I'd suggest</p><h3>${p.name}</h3><p>${why} ${p.items.slice(0, 2).join(", ")}.</p></div>
      <p class="price">${p.price !== p.base ? `<s>$${p.base}</s>` : ""}$${p.price}</p>
      <div class="acts"><a class="btn" href="#book" data-book="${id}">Book ${p.name}</a><button type="button" class="linkish" data-restart>Start over</button></div>`;
  }
  box.hidden = false;
}
$$(".opts button").forEach(b => b.addEventListener("click", () => {
  answers[b.dataset.q] = b.dataset.v;
  $$(`.opts button[data-q="${b.dataset.q}"]`).forEach(x => x.setAttribute("aria-pressed", x === b));
  if (b.dataset.q === "use") {
    if (b.dataset.v === "team") { $("#q2").hidden = true; delete answers.count; showPick(); }
    else { $("#q2").hidden = false; if (answers.count) showPick(); else $("#pick").hidden = true; }
  } else showPick();
}));
$("#finderBox").addEventListener("click", e => {
  if (!e.target.matches("[data-restart]")) return;
  for (const k in answers) delete answers[k];
  $$(".opts button").forEach(x => x.setAttribute("aria-pressed", "false"));
  $("#q2").hidden = true; $("#pick").hidden = true;
  $$(".card").forEach(c => c.classList.remove("hl"));
});

/* ---------- team calculator ---------- */
let people = 6;
function team(n) {
  people = Math.max(CONFIG.teamMinimum, Math.min(CONFIG.teamMorningMax, n));
  $("#tCount").textContent = people;
  $("#tRange").value = people;
  $("#tTotal").textContent = "$" + (people * CONFIG.teamRate).toLocaleString("en-CA");
  $("#tPhotos").textContent = people * 2;
  const mins = people * 12.5 + 15;            // about 12 to 13 minutes each plus setup
  const h = Math.round(mins / 30) / 2;          // round to the nearest half hour
  $("#tTime").textContent = h < 1 ? "under an hour" : `about ${h} hour${h === 1 ? "" : "s"}`;
}
$("#tMinus").addEventListener("click", () => team(people - 1));
$("#tPlus").addEventListener("click", () => team(people + 1));
$("#tRange").addEventListener("input", e => team(parseInt(e.target.value, 10)));
$("#tBook").addEventListener("click", () => choose("team", people));
team(6);

/* ---------- what to wear tabs ---------- */
const tabs = $$('[role="tab"]');
function pickTab(t) {
  tabs.forEach(b => { const on = b === t; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; $("#" + b.getAttribute("aria-controls")).hidden = !on; });
}
tabs.forEach((t, i) => {
  t.addEventListener("click", () => pickTab(t));
  t.addEventListener("keydown", e => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const n = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length]; pickTab(n); n.focus();
  });
});

/* ---------- gallery ---------- */
if (PHOTOS.length) {
  $("#work").hidden = false;
  $("#gallery").innerHTML = PHOTOS.map((p, i) => `<button type="button" data-i="${i}" aria-label="Open photo: ${p.alt}"><img src="${p.src}" alt="${p.alt}" loading="lazy"></button>`).join("");
  $("#gallery").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    const p = PHOTOS[b.dataset.i];
    const lb = document.createElement("div");
    lb.className = "lightbox"; lb.setAttribute("role", "dialog"); lb.setAttribute("aria-label", p.alt);
    lb.innerHTML = `<img src="${p.src}" alt="${p.alt}"><button type="button" aria-label="Close">×</button>`;
    const close = () => { lb.remove(); b.focus(); document.removeEventListener("keydown", esc); };
    const esc = e2 => { if (e2.key === "Escape") close(); };
    lb.addEventListener("click", e2 => { if (e2.target === lb || e2.target.tagName === "BUTTON") close(); });
    document.addEventListener("keydown", esc);
    document.body.append(lb); lb.querySelector("button").focus();
  });
}

/* ---------- send the request to your inbox ----------
   With a Web3Forms access key, every request is emailed to you the moment it's sent.
   Without one (or if the internet fails), the visitor gets "Send by email" and "Send by text" buttons instead. */
async function sendOnline(subject, fromName, f) {
  const keys = [CONFIG.web3formsKey, CONFIG.copyKey].map(k => (k || "").trim()).filter(Boolean);
  const targets = keys.length ? keys.map(k => ["https://api.web3forms.com/submit", k]) : CONFIG.formEndpoint ? [[CONFIG.formEndpoint, ""]] : [];
  if (!targets.length) return false;
  const post = async ([url, key]) => {
    const data = { subject, _subject: subject, from_name: fromName, name: f.name, phone: f.phone || "not given", message: f.body };
    if (key) data.access_key = key;
    if (f.email) { data.email = f.email; data.replyto = f.email; }
    try {
      const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(data) });
      const out = await res.json().catch(() => ({}));
      return res.ok && out.success !== false;
    } catch (_) { return false; }
  };
  const results = await Promise.all(targets.map(post));
  return results[0]; // the first key (your inbox) decides; the copy is best effort
}
function busy(form, on) {
  const b = form.querySelector('button[type="submit"]');
  if (!b.dataset.label) b.dataset.label = b.textContent;
  b.disabled = on; b.textContent = on ? "Sending..." : b.dataset.label;
}

/* ---------- booking request ---------- */
const nice = iso => { const d = new Date(iso + "T12:00:00"); return d.toLocaleDateString("en-CA", { weekday: "short", month: "short", day: "numeric" }); };
$("#bookForm").addEventListener("submit", async e => {
  e.preventDefault();
  const f = e.target, v = n => (f.elements[n].value || "").trim();
  const id = v("package");
  const label = sel.options[sel.selectedIndex].text;
  const n = parseInt(v("people"), 10);
  const err = !v("name") ? "Please add your name." :
    !v("phone") && !v("email") ? "Please add a phone number or email so I can confirm." :
    v("email") && !EMAIL_OK.test(v("email")) ? "Please check your email address. It looks incomplete." :
    id === "team" && !(n >= CONFIG.teamMinimum) ? `Team Days start at ${CONFIG.teamMinimum} people.` :
    id === "team" && n > CONFIG.teamMax ? `For more than ${CONFIG.teamMax} people, please call or text so we can plan it together.` : "";
  $("#formError").textContent = err;
  if (err) return;
  const when = v("date") ? `${nice(v("date"))}, ${v("tod").toLowerCase()}` : v("tod");
  const body = [
    "Hi, I'd like to book a headshot session.", "",
    `Package: ${label}${id === "team" ? ` for ${n} people ($${(n * CONFIG.teamRate).toLocaleString("en-CA")})` : ""}`,
    `Where: ${v("where")}${v("area") ? ", " + v("area") : ""}`,
    `When: ${when}`,
    `Name: ${v("name")}`,
    v("phone") ? `Phone: ${v("phone")}` : "",
    v("email") ? `Email: ${v("email")}` : "",
    v("notes") ? `Notes: ${v("notes")}` : ""
  ].filter(Boolean).join("\n");
  const subject = `Headshot booking: ${label.split(",")[0]}`;

  busy(f, true);
  const sent = await sendOnline(subject, "A1 Photography website", { name: v("name"), phone: v("phone"), email: v("email"), body });
  busy(f, false);
  if (sent) {
    done(`Thanks, ${v("name").split(" ")[0]}. I've got your request and will ${v("phone") ? "text" : "email"} you soon to confirm.`, []);
    return;
  }
  done("Your request is written. Send it by email or text and I'll get back to you to confirm.", [
    `<a class="btn full" href="mailto:${CONFIG.email}?${CONFIG.copyEmail ? `cc=${encodeURIComponent(CONFIG.copyEmail)}&` : ""}subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}">Send by email</a>`,
    `<a class="btn line full" href="sms:${CONFIG.phone}?&body=${encodeURIComponent(body)}">Send by text</a>`
  ]);
});
function done(text, actions) {
  $("#bookForm").hidden = true;
  $("#sentText").textContent = text;
  $("#sentActions").innerHTML = actions.join("");
  $("#sent").hidden = false; $("#sent").focus();
}
$("#again").addEventListener("click", () => { $("#sent").hidden = true; $("#bookForm").hidden = false; });
