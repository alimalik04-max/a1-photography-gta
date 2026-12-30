/* The photo check page. The photo is opened, measured and cropped on the visitor's own device. Nothing is uploaded or saved.
   The measuring is in photo-metrics.js. This file is the page: choosing a photo, lining it up, and the results. */
{
const box = $("#pc"), file = $("#pcFile"), stage = $("#pcStage"), zoom = $("#pcZoom"), out = $("#pcOut");
const OVAL = { x: .5, y: .47, h: .58 };              // where the head goes, as parts of the square stage
const MAX = 2400;                                    // longest side kept, so older phones don't run out of memory
let img = null, full = null, view = { s: 1, x: 0, y: 0 }, fit = 1, SIZE = 720, result = null;

const step = n => { ["pcPick", "pcLine", "pcOut"].forEach((id, i) => { $("#" + id).hidden = i !== n; }); box.dataset.step = n; };
const say = t => { $("#pcError").textContent = t; };

/* ---------- open the photo ---------- */
async function openPhoto(f) {
  say("");
  if (!f) return;
  if (f.type && !f.type.startsWith("image/")) return say("That file isn't a photo. Please choose a JPG or PNG.");
  const url = URL.createObjectURL(f), i = new Image();
  i.onload = () => {
    URL.revokeObjectURL(url);
    const w = i.naturalWidth, h = i.naturalHeight, k = Math.min(1, MAX / Math.max(w, h));
    if (Math.min(w, h) < 40) return say("That picture is too small to check.");
    const c = document.createElement("canvas"); c.width = Math.round(w * k); c.height = Math.round(h * k);
    c.getContext("2d", { willReadFrequently: true }).drawImage(i, 0, 0, c.width, c.height);
    start(c, Math.min(w, h), w, h);
  };
  i.onerror = () => { URL.revokeObjectURL(url); say(/hei[cf]/i.test(f.type + f.name) ? "This browser can't open that kind of iPhone photo. Open this page on the phone itself, or save the photo as a JPG first." : "That photo didn't open. Please try another one, or a screenshot of it."); };
  i.src = url;
}
function start(canvas, side, w, h) {
  img = canvas; full = { side, w, h };
  step(1); layout();
  fit = Math.min(SIZE / img.width, SIZE / img.height);
  /* a first guess: most profile photos have the head in the upper middle */
  const s = Math.max(SIZE / img.width, SIZE / img.height) * 1.15;
  view = { s, x: SIZE * OVAL.x - img.width * .5 * s, y: SIZE * OVAL.y - img.height * .36 * s };
  zoom.value = 100 * Math.log(s / (fit * .5)) / Math.log(24);
  draw(); $("#pcLineTitle").focus({ preventScroll: true });
  if (box.getBoundingClientRect().top < 0) box.scrollIntoView({ block: "start", behavior: "auto" });
}

/* ---------- line the head up with the oval ---------- */
function layout() { const w = stage.clientWidth || 360, d = Math.min(2, devicePixelRatio || 1), was = SIZE; SIZE = Math.round(w * d); stage.width = stage.height = SIZE; if (img && was !== SIZE) { const k = SIZE / was; fit *= k; view.s *= k; view.x *= k; view.y *= k; } }
function draw() {
  const c = stage.getContext("2d"), o = { x: SIZE * OVAL.x, y: SIZE * OVAL.y, h: SIZE * OVAL.h };
  c.fillStyle = "#1c1816"; c.fillRect(0, 0, SIZE, SIZE);
  c.imageSmoothingQuality = "high"; c.drawImage(img, view.x, view.y, img.width * view.s, img.height * view.s);
  c.save(); c.beginPath(); c.rect(0, 0, SIZE, SIZE); c.ellipse(o.x, o.y, o.h * .38, o.h / 2, 0, 0, Math.PI * 2, true); c.fillStyle = "rgba(12,10,9,.55)"; c.fill("evenodd"); c.restore();
  c.beginPath(); c.ellipse(o.x, o.y, o.h * .38, o.h / 2, 0, 0, Math.PI * 2); c.setLineDash([SIZE * .022, SIZE * .014]); c.lineWidth = Math.max(2, SIZE * .006); c.strokeStyle = "#f6c27a"; c.stroke(); c.setLineDash([]);
}
function zoomTo(s, cx = SIZE * OVAL.x, cy = SIZE * OVAL.y) {
  s = Math.min(Math.max(s, fit * .5), fit * 12);
  view.x = cx - (cx - view.x) * s / view.s; view.y = cy - (cy - view.y) * s / view.s; view.s = s; hold();
}
function hold() { // the middle of the oval always stays on the photo
  const cx = SIZE * OVAL.x, cy = SIZE * OVAL.y;
  view.x = Math.min(cx, Math.max(cx - img.width * view.s, view.x)); view.y = Math.min(cy, Math.max(cy - img.height * view.s, view.y)); draw();
}
const fingers = new Map(); let gap = 0;
const spot = e => { const r = stage.getBoundingClientRect(), k = SIZE / r.width; return { x: (e.clientX - r.left) * k, y: (e.clientY - r.top) * k }; };
stage.addEventListener("pointerdown", e => { if (!img) return; stage.setPointerCapture(e.pointerId); fingers.set(e.pointerId, spot(e)); gap = 0; });
stage.addEventListener("pointermove", e => {
  if (!fingers.has(e.pointerId)) return;
  const was = fingers.get(e.pointerId), now = spot(e); fingers.set(e.pointerId, now);
  if (fingers.size === 1) { view.x += now.x - was.x; view.y += now.y - was.y; hold(); return; }
  const [a, b] = [...fingers.values()], g = Math.hypot(a.x - b.x, a.y - b.y);
  if (gap) { zoomTo(view.s * g / gap, (a.x + b.x) / 2, (a.y + b.y) / 2); slide(); } gap = g;
});
for (const t of ["pointerup", "pointercancel"]) stage.addEventListener(t, e => { fingers.delete(e.pointerId); gap = 0; });
stage.addEventListener("wheel", e => { if (!img) return; e.preventDefault(); const p = spot(e); zoomTo(view.s * Math.exp(-e.deltaY * .0016), p.x, p.y); slide(); }, { passive: false });
stage.addEventListener("keydown", e => {
  const m = SIZE * .02, k = { ArrowLeft: [-m, 0], ArrowRight: [m, 0], ArrowUp: [0, -m], ArrowDown: [0, m] }[e.key];
  if (k) { view.x += k[0]; view.y += k[1]; hold(); } else if (e.key === "+" || e.key === "=") { zoomTo(view.s * 1.06); slide(); } else if (e.key === "-") { zoomTo(view.s / 1.06); slide(); } else return;
  e.preventDefault();
});
const slide = () => { zoom.value = 100 * Math.log(view.s / (fit * .5)) / Math.log(24); zoom.style.setProperty("--p", zoom.value + "%"); };
zoom.addEventListener("input", () => { zoomTo(fit * .5 * 24 ** (zoom.value / 100)); zoom.style.setProperty("--p", zoom.value + "%"); });
addEventListener("resize", () => { if (img && !$("#pcLine").hidden) { layout(); draw(); } });

/* ---------- the results in words ---------- */
const pct = n => Math.round(n * 100) + "%";
function judge(m) {
  const px = full.w / img.width, side = Math.round(full.side), after = Math.round(m.best.s * px), list = [];
  const add = (id, name, ok, text, fix = "") => list.push({ id, name, ok, text, fix });
  /* framing */
  if (m.fill > .74) add("frame", "How you fill the frame", false, `Your head fills about ${pct(Math.min(m.fill, 1))} of the height, so a round frame trims it.`, "Use a photo taken from a step further back.");
  else if (m.cut) add("frame", "How you fill the frame", "crop", "You're not in the middle, so the round frame most sites use would cut into your head.", "The new crop fixes this.");
  else if (m.fill < .46) add("frame", "How you fill the frame", after >= 400 ? "crop" : false, `Your head fills only about ${pct(m.fill)} of the height. LinkedIn suggests your face fill about 60% of the frame.`, after >= 400 ? "The new crop fixes this." : "You were too far from the camera to crop in. Take a new one from closer.");
  else add("frame", "How you fill the frame", true, `Your head fills about ${pct(m.fill)} of the height, close to the 60% LinkedIn suggests.`);
  /* pixels */
  if (side < 400) add("size", "Size of the file", false, `This photo is ${side} pixels across. LinkedIn asks for at least 400.`, "Find the original on your phone. Photos saved from social media or a chat are often shrunk.");
  else if (after < 400) add("size", "Size of the file", false, `The file is big enough, but cropped to your head it's only ${after} pixels across.`, "Look for the original, or a photo taken from closer.");
  else add("size", "Size of the file", true, `${full.w} by ${full.h} pixels, which is plenty for a profile photo.`);
  /* sharpness: with too few pixels there's nothing to measure */
  if (m.headPx >= 130) {
    if (m.sharp < .68) add("sharp", "Sharpness", false, "Your face looks blurry at the size a profile page shows it.", "Wipe the lens, tap your face to focus, and rest the phone on something.");
    else if (m.sharp < .85) add("sharp", "Sharpness", "ok", "Your face is a little soft. Most people won't notice at a small size.", "For a new one, wipe the lens and tap your face before you take it.");
    else add("sharp", "Sharpness", true, "Your face is in focus.");
  }
  /* light: only what the lighting did, left against right, and never how light or dark a person is */
  if (m.bright < 120) add("light", "Light", false, "The whole photo is dark. Even its brightest parts are dim.", "Face a window in the daytime, with the ceiling lights off.");
  else if (m.light.hot > .08) add("light", "Light", false, "Part of your face is so bright that the detail is gone.", "Step out of direct sun, or turn off the flash.");
  else if (m.light.ratio > 2.6) add("light", "Light", "ok", `The ${m.light.darker} side of the photo is much darker on your face than the other side. That can be a style, but it hides half your face at a small size.`, "For an even look, face the window instead of standing beside it.");
  else add("light", "Light", true, "The light on your face is even.");
  /* background */
  if (m.busy !== null) {
    if (m.busy > 14) add("back", "Background", "ok", "There's a lot going on behind you, and it pulls the eye away.", "Stand two steps in front of a plain wall, or somewhere with space behind you.");
    else add("back", "Background", true, m.busy < 3 ? "Plain and quiet. All the attention goes to you." : "Calm enough that you stand out.");
  }
  return { list, after, px };
}
function verdict(list) {
  const bad = list.filter(x => x.ok === false), soft = list.filter(x => x.ok === "ok"), crop = list.some(x => x.ok === "crop");
  const p = pkg("quick"), price = `$${p.price}`;
  if (!bad.length && soft.length < 2) return crop
    ? { t: "A better crop is <em>all it needs.</em>", d: "The photo itself is fine. Save the new crop below and use that one. You don't need a new photo.", need: false }
    : { t: "Keep it. <em>It's doing its job.</em>", d: soft.length ? "One small thing could be better, but it isn't worth a new photo by itself." : "There's nothing here that a new photo would fix.", need: false };
  const n = bad.length + soft.length;
  return { t: bad.length > 1 || n > 2 ? "Time for <em>a new one.</em>" : "Good start, <em>one thing to fix.</em>", d: `${n === 1 ? "One thing holds" : `${["", "", "Two", "Three", "Four", "Five"][n] || n} things hold`} this photo back. You can fix ${n === 1 ? "it" : "most of it"} with a phone and a window, and the tips are below.${crop ? " Until then, the new crop already helps." : ""}`, need: true, price };
}
/* ---------- draw it in circles, the way people see it ---------- */
function round(canvas, crop, size) {
  const d = Math.min(3, devicePixelRatio || 1), n = Math.round(size * d); canvas.width = canvas.height = n; canvas.style.width = canvas.style.height = size + "px";
  /* shrink in steps, so the small ones look the way a website shows them */
  let src = document.createElement("canvas"), s = Math.min(1024, Math.max(n, Math.round(crop.s))); src.width = src.height = s; src.getContext("2d").drawImage(img, crop.x, crop.y, crop.s, crop.s, 0, 0, s, s);
  while (s / 2 > n) { const h = document.createElement("canvas"); h.width = h.height = s = Math.round(s / 2); h.getContext("2d").drawImage(src, 0, 0, s, s); src = h; }
  const c = canvas.getContext("2d"); c.imageSmoothingQuality = "high"; c.drawImage(src, 0, 0, n, n);
}
const ICON = { true: '<path d="M5 12.5l4.500 4.500L19 7.500"/>', ok: '<path d="M12 6v7M12 17v.5"/>', crop: '<path d="M7 3v14h14M3 7h14v14"/>', false: '<path d="M7 7l10 10M17 7 7 17"/>' };
const LABEL = { true: "Good", ok: "Could be better", crop: "Fixed by the crop", false: "Fix this" };
function check() {
  const c = img.getContext("2d", { willReadFrequently: true }), photo = c.getImageData(0, 0, img.width, img.height);
  const head = { x: (SIZE * OVAL.x - view.x) / view.s, y: (SIZE * OVAL.y - view.y) / view.s, h: SIZE * OVAL.h / view.s };
  const m = PhotoMetrics.all(photo, head); m.headPx = head.h;
  const { list, after } = judge(m), v = verdict(list), good = list.filter(x => x.ok === true).length;
  result = { m, list, after };
  out.innerHTML = `<div class="pc-top"><p class="eyebrow">${good} of ${list.length} look good</p><h2 tabindex="-1">${v.t}</h2><p class="lede">${v.d}</p></div>
    <div class="pc-see"><div class="pc-col"><p class="pc-h">As it is</p><div class="pc-dots" data-crop="middle"></div></div><div class="pc-col new"><p class="pc-h">With a better crop</p><div class="pc-dots" data-crop="best"></div></div>
      <p class="small muted pc-cap">From big to small: your profile page, beside a comment, and in a search list.</p></div>
    <div class="cta-row pc-save"><button type="button" class="btn" id="pcSave">Save the new crop</button><button type="button" class="btn ghost" id="pcAgain">Line it up again</button><button type="button" class="btn ghost" id="pcOther">Try another photo</button></div>
    <div id="pcHold" hidden></div>
    <ul class="pc-list">${list.map(x => `<li class="s-${x.ok}"><span class="pc-ico"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[x.ok]}</svg></span><div><p class="pc-n"><b>${x.name}</b><span>${LABEL[x.ok]}</span></p><p>${x.text}</p>${x.fix ? `<p class="pc-fix">${x.fix}</p>` : ""}</div></li>`).join("")}</ul>
    <div class="pc-self"><h3>Two things only you can answer</h3><p><b>Does it look like you today?</b> If your hair, glasses or beard have changed, it's time for a new one.</p><p><b>Is it dressed for the job you want?</b> People in your field decide that faster than any tool can.</p></div>
    ${v.need ? `<div class="pc-book"><div><h3>Rather have it done for you?</h3><p>I bring the lights and backdrop to your home or office, anywhere in the GTA. A Quick Headshot is ${v.price}, takes about 15 minutes, and you pick the shot with me.</p></div><div class="acts"><a class="btn" href="book.html?pkg=quick">Book a Quick Headshot ${ARR}</a><a class="linkish" href="packages.html">See all packages</a></div></div>`
      : `<div class="pc-book quiet"><div><h3>You don't need me for this one.</h3><p>Know someone whose photo could use a check? Send them this page. It's free, and their photo stays with them too.</p></div><div class="acts"><button type="button" class="btn ghost" data-send>Send this page</button></div></div>`}`;
  $$(".pc-dots", out).forEach(d => [120, 56, 36].forEach((s, i) => { const k = document.createElement("canvas"); k.setAttribute("role", "img"); k.setAttribute("aria-label", ["Your photo at profile page size", "Your photo beside a comment", "Your photo in a search list"][i]); d.append(k); round(k, m[d.dataset.crop], s); }));
  $("#pcSave").addEventListener("click", save);
  $("#pcAgain").addEventListener("click", () => { step(1); layout(); draw(); $("#pcLineTitle").focus({ preventScroll: true }); box.scrollIntoView({ block: "start", behavior: "auto" }); });
  $("#pcOther").addEventListener("click", reset);
  step(2); $("h2", out).focus({ preventScroll: true }); box.scrollIntoView({ block: "start", behavior: "auto" });
}
function reset() { img = null; result = null; out.innerHTML = ""; file.value = ""; step(0); box.scrollIntoView({ block: "start", behavior: "auto" }); }

/* ---------- save the crop ---------- */
async function save(e) {
  const b = e.currentTarget, crop = result.m.best, n = Math.min(1200, Math.max(400, result.after)), c = document.createElement("canvas"); c.width = c.height = n;
  const x = c.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(img, crop.x, crop.y, crop.s, crop.s, 0, 0, n, n);
  const blob = await new Promise(r => c.toBlob(r, "image/jpeg", .93)), hold = $("#pcHold");
  if (!blob || !hold || !hold.isConnected) return;
  const phone = matchMedia("(pointer: coarse)").matches;
  if (phone && navigator.canShare && !window.PREVIEW_ONLY) { // the share menu has Save Image
    const f = new File([blob], "profile-photo.jpg", { type: "image/jpeg" });
    if (navigator.canShare({ files: [f] })) try { await navigator.share({ files: [f] }); return; } catch (err) { if (err && err.name === "AbortError") return; }
  }
  if (!phone && !window.PREVIEW_ONLY) { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "profile-photo.jpg"; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); Share.note(b, "Saved as profile-photo.jpg in your downloads."); return; }
  /* always works: the picture itself, to press and hold */
  hold.hidden = false; hold.innerHTML = `<p>${phone ? "Press and hold the picture, then choose Save to Photos." : "Right-click the picture and choose Save image."}</p>`;
  const i = new Image(); i.alt = "Your cropped profile photo"; i.src = c.toDataURL("image/jpeg", .93); hold.append(i); hold.scrollIntoView({ block: "nearest", behavior: reduceMotion ? "auto" : "smooth" });
}

file.addEventListener("change", () => openPhoto(file.files[0]));
$("#pcCheck").addEventListener("click", check);
$("#pcBack").addEventListener("click", reset);
for (const t of ["dragover", "drop"]) $("#pcPick").addEventListener(t, e => { e.preventDefault(); $("#pcPick").classList.toggle("over", t === "dragover"); if (t === "drop") openPhoto(e.dataTransfer.files[0]); });
$("#pcPick").addEventListener("dragleave", () => $("#pcPick").classList.remove("over"));
document.addEventListener("click", e => { const b = e.target.closest("[data-send]"); if (b) Share.send(b, `This free check shows if your profile photo works, and crops it for you. The photo stays on your phone:\n${Share.link("photo-check.html", { via: "check" })}`); });
step(0);
}
