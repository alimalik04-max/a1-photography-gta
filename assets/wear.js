/* The outfit planner and the countdown list on prepare.html. Nothing here is sent or saved. */
{
const COLOURS = { navy: ["Navy", "#2b3a55"], charcoal: ["Charcoal", "#3f4146"], green: ["Deep green", "#2f4a3c"], burgundy: ["Burgundy", "#6b2434"], blue: ["Soft blue", "#8fb0cf"], beige: ["Beige", "#cbb898"], white: ["White", "#f4f1ec"], grey: ["Light grey", "#cfcdc9"], black: ["Black", "#17161a"], neon: ["Neon", "#6aff3a"] };
const TOPS = { blazer: "Blazer and shirt", blazertop: "Blazer and plain top", shirt: "Collared shirt", crew: "Crew neck", scrubs: "Scrubs" };
const BACKS = { studio: ["Studio backdrop", "#d9d7d3"], outdoors: ["Outdoors", "#7d8f62"], office: ["Your office", "#b9b1a6"] };
const JOBS = {
  search: ["Job search", "blazertop", "navy", "Dress one step above what people wear at the job. A blazer over a plain top works almost everywhere."],
  office: ["Office or finance", "blazer", "charcoal", "A blazer and a collared shirt. A tie only if you'd wear one at work."],
  estate: ["Real estate", "blazer", "navy", "Your photo goes on signs, so pick one strong, solid colour that reads from across a street."],
  health: ["Health care", "scrubs", "green", "Clean, pressed scrubs or a white coat if you wear one. Bring a blazer too, for conferences and LinkedIn."],
  tech: ["Tech", "crew", "charcoal", "A plain crew neck or an open collar is fine. Skip the company hoodie, since jobs change."],
  coach: ["Coach or speaker", "blazertop", "burgundy", "Wear what you'd have on stage. A warmer colour helps on a busy event page."],
  trades: ["Trades", "shirt", "blue", "A clean work shirt or polo in a solid colour. A small company logo is fine if the photo is for that company."],
  creative: ["Creative work", "crew", "green", "More room to play. Keep one thing interesting, like glasses or a colour, and the rest plain."],
  student: ["Student", "shirt", "blue", "A collared shirt or a plain knit. You don't need a suit for a first job or a school program."]
};
const S = { job: "search", top: "blazertop", colour: "navy", back: "studio", pattern: "plain", tone: 2, hair: "long", glasses: false };
const box = $("#wp"), art = $("#wpArt"), say = $("#wpSay");
const chips = (id, list, key) => { $(id).innerHTML = list.map(([v, label, c]) => `<button type="button" class="chip${c ? " dotted" : ""}" data-k="${key}" data-v="${v}" aria-pressed="${String(S[key]) === String(v)}">${c ? `<i style="--c:${c}"></i>` : ""}${label}</button>`).join(""); };
function advice() {
  const c = COLOURS[S.colour][1], back = BACKS[S.back], k = Figure.contrast(c, back[1]), blazer = S.top.startsWith("blazer"), low = [], name = COLOURS[S.colour][0].toLowerCase();
  if (S.colour === "neon") low.push("Neon throws its colour up onto your chin and neck. Leave it at home.");
  if (S.pattern === "stripes") low.push("Thin stripes and small checks shimmer on a screen. Go plain.");
  if (S.pattern === "logo") low.push("A logo dates the photo and pulls the eye down. Keep it for photos the company will use.");
  if (S.colour !== "neon" && k < 1.4) low.push(`${COLOURS[S.colour][0]} is close to the background here, so your shoulders fade into it. ${S.colour === "white" || S.colour === "grey" || S.colour === "beige" ? "Put a darker blazer over it, or pick navy." : "A lighter or warmer colour stands out more."}`);
  if (S.colour === "black" && !low.length) return ["ok", "Black works, with one catch.", "Folds and lapels disappear in black. Charcoal or navy looks just as formal and keeps the shape of your clothes."];
  if (low.length) return ["no", low.length > 1 ? "Change these before the day." : "Change one thing.", low.join(" ")];
  return ["yes", "This will look good.", S.top === "scrubs" ? "Press them the night before, and wear a clean plain shirt underneath if it shows." : blazer ? `A ${name} blazer frames your face and stands out from the background. Check the shoulders fit when your arms are down.` : `${COLOURS[S.colour][0]} stands out from the background without taking over. Make sure the collar or neckline sits flat.`];
}
function second() { // something different enough to be worth packing
  const dark = Figure.lum(COLOURS[S.colour][1]) < .12, casual = S.top === "crew" || S.top === "shirt" || S.top === "scrubs";
  return casual ? `a ${dark ? "charcoal" : "navy"} blazer, for the times you need to look more formal` : `a plain ${dark ? "soft blue" : "deep green"} top without the blazer, for a more relaxed photo`;
}
function draw() {
  art.innerHTML = Figure.draw({ back: S.back, tone: S.tone, hair: S.hair, hairColour: 0, top: S.top, colour: COLOURS[S.colour][1], under: S.top === "blazertop" ? (Figure.lum(COLOURS[S.colour][1]) > .4 ? "#3f4146" : "#ece7de") : "#f4f1ec", pattern: S.pattern, glasses: S.glasses, label: `Drawing of a person in ${COLOURS[S.colour][0].toLowerCase()}, ${TOPS[S.top].toLowerCase()}, ${BACKS[S.back][0].toLowerCase()} behind` });
  const [ok, t, d] = advice();
  say.className = "wp-say s-" + ok;
  say.innerHTML = `<p class="wp-t">${t}</p><p>${d}</p><p class="muted"><b>${JOBS[S.job][0]}:</b> ${JOBS[S.job][3]}</p>${ok === "no" ? "" : `<p class="muted"><b>Also bring:</b> ${second()}.</p>`}`;
  $("#wpMini").innerHTML = art.innerHTML.replace(/id="([gp])/g, 'id="m$1').replace(/url\(#([gp])/g, "url(#m$1") + `<p class="s-${ok}">${t}</p>`; // stays in view on a phone
  $$("[data-k]", box).forEach(b => b.setAttribute("aria-pressed", b.dataset.v === String(S[b.dataset.k])));
}
chips("#wpJobs", Object.entries(JOBS).map(([k, v]) => [k, v[0]]), "job");
chips("#wpTops", Object.entries(TOPS), "top");
chips("#wpCols", Object.entries(COLOURS).map(([k, v]) => [k, v[0], v[1]]), "colour");
chips("#wpPat", [["plain", "Plain"], ["stripes", "Thin stripes"], ["logo", "Logo"]], "pattern");
chips("#wpBack", Object.entries(BACKS).map(([k, v]) => [k, v[0]]), "back");
chips("#wpHair", [["short", "Short"], ["long", "Long"], ["curly", "Curly"], ["headscarf", "Headscarf"], ["turban", "Turban"], ["none", "None"]], "hair");
$("#wpTone").innerHTML = Figure.TONES.map((c, i) => `<button type="button" class="tone" style="--c:${c}" data-k="tone" data-v="${i}" aria-label="Skin tone ${i + 1} of 5" aria-pressed="false"></button>`).join("") + '<button type="button" class="chip" data-k="glasses" data-v="true" aria-pressed="false">Glasses</button>';
box.addEventListener("click", e => {
  const b = e.target.closest("[data-k]"); if (!b) return;
  const { k, v } = b.dataset;
  if (k === "job") { S.job = v; [, S.top, S.colour] = JOBS[v]; S.pattern = "plain"; }
  else if (k === "glasses") S.glasses = !S.glasses; else S[k] = k === "tone" ? +v : v;
  draw();
});
draw();

/* ---------- the countdown ---------- */
const when = $("#cdDate"), list = $("#cdList");
const PLAN = [
  [-7, "Get your haircut or colour now, not the day before."],
  [-3, "Try the whole outfit on. Sit down, lift your arms, and check the fit in a mirror."],
  [-2, "Wash and iron it, then hang it up."],
  [-1, "Pack your tops on hangers, your glasses and a comb. Clear a space of about 10 by 10 feet. Go to bed on time."],
  [0, "Eat something and drink water. I'll arrive, set up in about 15 minutes, and tell you what to do with your hands."],
  [5, "Your edited photos arrive within 3 to 5 days, or the same day if you asked for that. Change your LinkedIn, email and company page together."]
];
const NAME = { "-7": "One week before", "-3": "Three days before", "-2": "Two days before", "-1": "The day before", 0: "The day", 5: "After" };
function count() {
  const d = when.value ? new Date(when.value + "T12:00:00") : null, now = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  list.innerHTML = PLAN.map(([n, t]) => { let day = ""; if (d && n !== 5) { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); day = x < now ? "today, if you can" : x.toLocaleDateString("en-CA", { weekday: "short", month: "short", day: "numeric" }); } return `<li><b>${NAME[n]}${day ? `<span>${day}</span>` : ""}</b><p>${t}</p></li>`; }).join("");
}
when.addEventListener("input", count); count();
$("#cdCopy").addEventListener("click", async e => { const b = e.currentTarget; const t = "Before my headshot\n\n" + $$("li", list).map(li => `${$("b", li).firstChild.textContent}${$("span", li) ? " (" + $("span", li).textContent + ")" : ""}: ${$("p", li).textContent}`).join("\n\n"); Share.note(b, await Share.copy(t) ? "Copied. Paste it into your notes." : "Your browser blocked copying. Take a screenshot instead."); });
$("#wpSend").addEventListener("click", e => Share.send(e.currentTarget, `This helps you pick what to wear for a headshot:\n${Share.link("prepare.html", { via: "wear" })}#wear`));
}
