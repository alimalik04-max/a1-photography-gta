/* The Team Day plan (team-plan.html). Works out the timetable, the total and the note to staff.
   A link can carry the office's name and size: team-plan.html?for=Harbour%20Dental&people=8 . The name is shown as plain text only. Nothing is sent. */
{
const q = new URLSearchParams(window.PREVIEW_Q ?? location.search), MIN = CONFIG.teamMinimum, MAX = CONFIG.teamMorningMax;
const tidy = t => String(t || "").replace(/[^\p{L}\p{N} &'’.,()-]/gu, "").replace(/\.(?=\S)/g, " ").replace(/\s+/g, " ").trim().slice(0, 44);
const S = { name: tidy(q.get("for")), people: Math.min(MAX, Math.max(MIN, parseInt(q.get("people"), 10) || 8)), date: /^20\d\d-\d\d-\d\d$/.test(q.get("d") || "") ? q.get("d") : "", start: /^(8|9|10):(00|30)$/.test(q.get("t") || "") ? q.get("t") : "9:00", after: false };
const f = $("#tpForm").elements, clock = m => `${Math.floor(m / 60) % 12 || 12}:${String(m % 60).padStart(2, "0")} ${m < 720 ? "AM" : "PM"}`;
const day = () => (S.date ? new Date(S.date + "T12:00:00") : null);
const nice = d => d.toLocaleDateString("en-CA", { weekday: "long", month: "long", day: "numeric" });
function times() { // 10 to 15 minutes each, on the five minute mark
  const [h, m] = S.start.split(":").map(Number), t0 = h * 60 + m, at = i => t0 + Math.round(i * 12.5 / 5) * 5;
  return { setup: t0 - 15, rows: Array.from({ length: S.people }, (_, i) => [at(i), at(i + 1)]), end: at(S.people) };
}
/* ---------- the team page, before and after ---------- */
const HAIRS = ["short", "long", "curly", "short", "headscarf", "long", "turban", "short", "curly", "long", "short", "none"], TOPS = ["blazer", "blazertop", "crew", "shirt", "blazertop", "crew", "blazer", "shirt", "shirt", "blazer", "crew", "blazer"];
const COLS = ["#2b3a55", "#6b2434", "#3f4146", "#8fb0cf", "#2f4a3c", "#6b2434", "#3f4146", "#2b3a55", "#2f4a3c", "#2b3a55", "#8fb0cf", "#3f4146"];
const ODD = [["#e8c14a", [1.5, -52, -40, 6]], ["outdoors", [.72, 30, 66, 0]], ["#2d5f8a", [1.25, -8, -20, -7]], ["office", [.8, -20, 50, 0]], ["#f4f4f4", [1.7, -70, -62, 0]], ["#7a3b2e", [.9, 34, 26, 9]], ["#101010", [1.1, -30, 4, 0]], ["outdoors", [1.45, -26, -34, -5]], ["#cfd8c8", [.66, 40, 78, 0]], ["office", [1.3, -44, -10, 5]], ["#b7a1cc", [.95, 10, 14, 0]], ["#e4e0d8", [1.6, -74, -48, -4]]];
function faces() {
  $("#tpFaces").innerHTML = Array.from({ length: S.people }, (_, i) => `<div>${Figure.draw({ back: S.after ? "studio" : ODD[i][0], crop: S.after ? null : ODD[i][1], tone: [1, 3, 2, 0, 1, 4, 2, 2, 3, 0, 1, 4][i], hair: HAIRS[i], hairColour: [0, 3, 0, 5, 0, 3, 0, 1, 3, 2, 4, 0][i], top: TOPS[i], colour: COLS[i], glasses: i % 4 === 2, scarf: i === 4 ? "#6b5a7a" : "#8c3b2e", label: "" })}</div>`).join("");
  $("#tpFaces").classList.toggle("after", S.after);
  $$("[data-after]").forEach(b => b.setAttribute("aria-pressed", String(S.after) === b.dataset.after));
}
function email(t) {
  const d = day(), who = S.name ? `everyone at ${S.name}` : "everyone";
  return `Hi ${who},\n\nWe're having new headshots taken${d ? ` on ${nice(d)}` : ""}. A photographer from A1 Photography GTA sets up here at the office, so you only step away from your desk for about 10 to 15 minutes. You'll get 2 retouched photos, and we'll use them on our website.\n\nWhat to wear: solid colours like navy, charcoal, deep green or burgundy. Please skip thin stripes, small checks and big logos. Bring your glasses if you usually wear them.\n\nThe first person starts at ${clock(t.rows[0][0])} and we finish around ${clock(t.end)}. Reply with a time that suits you:\n\n${t.rows.map(r => clock(r[0])).join("\n")}\n\nIf you'd rather not be photographed or shown online, just tell me. That's fine.\n\nThanks,\n[your name]`;
}
function draw() {
  const t = times(), d = day(), total = "$" + (S.people * CONFIG.teamRate).toLocaleString("en-CA");
  $("#tpTitle").innerHTML = S.name ? 'A Team Day for <em></em>' : "Plan a Team Day <em>in two minutes.</em>"; if (S.name) $("#tpTitle em").textContent = S.name + ".";
  document.title = (S.name ? "Team Day plan for " + S.name : "Team headshot day planner") + " | A1 Photography GTA";
  $("#tpN").textContent = S.people; $("#tpRange").value = S.people; $("#tpRange").style.setProperty("--p", (S.people - MIN) / (MAX - MIN) * 100 + "%");
  $("#tpTotal").textContent = total; $("#tpEach").textContent = `$${CONFIG.teamRate} each`; $("#tpPhotos").textContent = S.people * 2; $("#tpEnd").textContent = clock(t.end);
  const odd = d && S.date <= "2027-01-31" && d.getDay() !== 6, past = d && S.date <= new Intl.DateTimeFormat("en-CA", { timeZone: "America/Toronto" }).format(today);
  $("#tpDateNote").textContent = past ? "That day has passed. Please pick a later one." : odd ? "In January, Team Days run on Saturday mornings. Pick a Saturday, or ask about this day and I'll see what I can do." : "";
  $("#tpWhen").textContent = `${S.name ? S.name + ", " : ""}${S.people} people${d && !past ? ", " + nice(d) : ""}`;
  $("#tpRows").innerHTML = `<tr class="soft"><th scope="row">${clock(t.setup)}</th><td>I arrive and set up. Nobody's needed yet.</td></tr>` + t.rows.map((r, i) => `<tr><th scope="row">${clock(r[0])}</th><td><span class="tp-line" aria-label="Person ${i + 1}"><i>Person ${i + 1}</i></span></td></tr>`).join("") + `<tr class="soft"><th scope="row">${clock(t.end)}</th><td>Done. I pack up in about 10 minutes.</td></tr>`;
  $("#tpMail").value = email(t);
  $("#tpBook").href = `book.html?pkg=team&people=${S.people}${d && !past ? "&date=" + S.date : ""}`;
  faces();
}
const link = via => Share.link("team-plan.html", { ...(S.name ? { for: S.name } : {}), people: S.people, ...(S.date ? { d: S.date } : {}), t: S.start, via });
const setPeople = n => { S.people = Math.min(MAX, Math.max(MIN, n)); draw(); };
$("#tpMinus").addEventListener("click", () => setPeople(S.people - 1)); $("#tpPlus").addEventListener("click", () => setPeople(S.people + 1));
$("#tpRange").addEventListener("input", e => setPeople(+e.target.value));
f.office.value = S.name; f.date.value = S.date; f.start.value = S.start;
f.office.addEventListener("input", () => { S.name = tidy(f.office.value); draw(); });
f.date.addEventListener("input", () => { S.date = f.date.value; draw(); }); f.start.addEventListener("change", () => { S.start = f.start.value; draw(); });
$("#tpForm").addEventListener("submit", e => e.preventDefault());
$$("[data-after]").forEach(b => b.addEventListener("click", () => { S.after = b.dataset.after === "true"; faces(); }));
$("#tpCopy").addEventListener("click", async e => { const b = e.currentTarget, m = $("#tpMail"); if (await Share.copy(m.value)) Share.note(b, "Copied. Paste it into an email to your team."); else { m.focus(); m.select(); Share.note(b, "The note is selected. Copy it from the menu."); } });
$("#tpSend").addEventListener("click", e => { const t = times(); Share.send(e.currentTarget, `A plan for new team headshots at our office${S.name ? " (" + S.name + ")" : ""}: ${S.people} people, ${clock(t.rows[0][0])} to ${clock(t.end)}, $${S.people * CONFIG.teamRate} in total.\n${link("plan")}`, "Copied. Paste it into a message or email."); });
$("#tpPrint").addEventListener("click", e => { const b = e.currentTarget; if (window.PREVIEW_ONLY) return Share.note(b, "Printing is switched off in this preview. On the live website, this prints the timetable on one page."); window.print(); });
draw();
showTeam = draw; // site.js calls this when the hub has a newer rate
}
