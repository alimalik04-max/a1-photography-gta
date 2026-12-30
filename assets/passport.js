/* Passport photo page: the "Ask about a visit" form. Loads after site.js and uses its helpers
   (CONFIG, PHONE_OK, EMAIL_OK, sendOnline, busy, nice). The prices are typed in passport-photos.html:
   on the page, in the form's data-first and data-extra, and in the block for Google at the top. */
(() => {
  const form = $("#visitForm");
  if (!form) return;
  const box = n => form.elements[n], v = n => (box(n).value || "").trim();
  const first = +form.dataset.first || 0, extra = +form.dataset.extra || 0;
  const count = () => { const n = Number(v("people")); return Number.isInteger(n) && n >= 1 && n <= 40 ? n : 0; };
  const total = n => first && n ? first + extra * (n - 1) : 0;

  /* dates in Toronto time, so the picker is right late in the evening too */
  const day = add => { const d = new Date(new Intl.DateTimeFormat("en-CA", { timeZone: "America/Toronto", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date()) + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + add); return d; };
  const iso = d => d.toISOString().slice(0, 10);
  box("by").min = iso(day(1));
  const soon = () => { let left = 4, add = 0; while (left) { const w = day(++add).getUTCDay(); if (w && w < 6) left--; } return iso(day(add)); }; // a visit tomorrow plus 3 business days

  function refresh() {
    const n = count(), t = total(n), out = $("#visitTotal"), note = [];
    if (out) { out.hidden = !t; out.innerHTML = `For ${n === 1 ? "1 person" : n + " people at the same address"}: <b>$${t.toLocaleString("en-CA")}</b>`; }
    if (v("town") === "Somewhere else") note.push("I visit homes in Mississauga, Brampton and Oakville. Tell me where you are below and I'll say if I can come.");
    if (v("by") && v("by") >= box("by").min && v("by") < soon()) note.push("That's soon. Prints take up to 3 business days after the visit, so I'll check whether I can make it in time.");
    if (v("use") === "Permanent resident card") note.push("For a PR card, one print also needs the person's name and date of birth on the back. I'll ask you for those at the visit.");
    if (v("use") === "Something else") note.push("Tell me below which document and which country, because each has its own photo rules.");
    const text = note.join(" "), el = $("#visitNote");
    if (el.textContent !== text) el.textContent = text;
    el.hidden = !text;
  }

  /* the message shows right under the field it's about */
  function clear() {
    $$(".field-hint", form).forEach(h => h.remove());
    $$('[aria-invalid="true"]', form).forEach(el => { el.removeAttribute("aria-invalid"); el.removeAttribute("aria-describedby"); });
    $("#visitError").textContent = "";
  }
  function fail(name, text) {
    const el = box(name);
    el.setAttribute("aria-invalid", "true"); el.setAttribute("aria-describedby", "visitError");
    el.closest("label").insertAdjacentHTML("beforeend", `<span class="field-hint">${text}</span>`);
    $("#visitError").textContent = text;
    el.focus({ preventScroll: true });
    el.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
  }
  for (const kind of ["input", "change"]) form.addEventListener(kind, () => { clear(); refresh(); });

  form.addEventListener("submit", async e => {
    e.preventDefault();
    if (form.querySelector('[type="submit"]').disabled) return; // already sending
    clear();
    const n = count();
    const err = !v("town") ? ["town", "Please choose your town."] :
      !n ? ["people", "Please enter a number from 1 to 40."] :
      !v("who") ? ["who", "Please choose who the photos are for."] :
      box("by").validity.badInput || (v("by") && v("by") < box("by").min) ? ["by", "Please pick a date from tomorrow on."] :
      !v("name") ? ["name", "Please add your name."] :
      !v("phone") && !v("email") ? ["phone", "Please add a phone number or email so I can answer."] :
      v("phone") && !PHONE_OK.test(v("phone")) ? ["phone", "Please check your phone number. It looks incomplete."] :
      v("email") && !EMAIL_OK.test(v("email")) ? ["email", "Please check your email address. It looks incomplete."] :
      v("town") === "Somewhere else" && !v("notes") ? ["notes", "Please tell me which town you're in."] : null;
    if (err) return fail(...err);
    const t = total(n);
    const body = [
      "Hi, I'd like to ask about passport photos at home.", "",
      `Town: ${v("town")}`,
      `People: ${n}${t ? ` ($${t.toLocaleString("en-CA")} at the website's price)` : ""}`,
      `For: ${v("who")}`,
      `Document: ${v("use")}`,
      v("by") ? `Needed by: ${nice(v("by"))}` : "",
      v("days") ? `Days that suit me: ${v("days")}` : "",
      `Name: ${v("name")}`,
      v("phone") ? `Phone: ${v("phone")}` : "",
      v("email") ? `Email: ${v("email")}` : "",
      v("notes") ? `Notes: ${v("notes")}` : ""
    ].filter((line, i) => line || i === 1).join("\n");
    const subject = `Passport photos at home: ${v("town")}, ${n} ${n === 1 ? "person" : "people"}`;
    busy(form, true);
    const sent = await sendOnline(subject, "A1 Photography website", { name: v("name"), phone: v("phone"), email: v("email"), body });
    busy(form, false);
    const h = $("#visitSent h2");
    if (sent) {
      h.innerHTML = "Request <em>sent.</em>";
      $("#visitSentText").textContent = `Thanks, ${v("name").split(/\s+/)[0]}. I've got your request and will ${v("phone") ? "text" : "email"} you soon to confirm.`;
      $("#visitSentActions").innerHTML = "";
    } else {
      h.innerHTML = "Almost <em>there.</em>";
      $("#visitSentText").textContent = "Your request is written. Send it by email or text and I'll get back to you.";
      $("#visitSentActions").innerHTML = `<a class="btn full" href="mailto:${CONFIG.email}?${CONFIG.copyEmail ? `cc=${encodeURIComponent(CONFIG.copyEmail)}&` : ""}subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}">Send by email</a>
        <a class="btn ghost full" href="sms:${CONFIG.phone}?&body=${encodeURIComponent(body)}">Send by text</a>`;
    }
    form.hidden = true;
    $("#visitSent").hidden = false; $("#visitSent").focus({ preventScroll: true });
    $("#visitSent").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
  });
  $("#visitAgain").addEventListener("click", () => { $("#visitSent").hidden = true; form.hidden = false; box("town").focus(); });

  /* phones: the bar at the bottom steps aside while the form is on the screen */
  const bar = $(".mobile-bar");
  if (bar && "IntersectionObserver" in window) new IntersectionObserver(([s]) => bar.classList.toggle("aside", s.isIntersecting), { rootMargin: "0px 0px -35% 0px" }).observe($("#visit"));
  refresh(); // a browser can bring back what was typed before
})();
