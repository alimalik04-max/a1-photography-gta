/* The guide pages: compare prices, check the room, build a shot list. Loads after site.js and uses its helpers. Nothing here is sent or saved. */
{
  const base = id => PACKAGES.find(p => p.id === id).price;
  /* ---------- A1's own prices follow the hub ---------- */
  const fill = () => { $$("[data-pkg]").forEach(el => { el.textContent = "$" + base(el.dataset.pkg); }); janLine(); };
  // January pricing, for as long as the site says it's on
  const janLine = () => {
    const el = $("#janLine"); if (!el) return;
    el.hidden = !janOn; if (!janOn) return;
    const b = PACKAGES.find(p => p.id === "brand"), s = PACKAGES.find(p => p.id === "starter"), n = parseInt(s.jan.items[1]);
    const bits = [b.jan.price < b.price && `Personal Brand is $${b.jan.price}`, n && `a Starter session comes with ${n} edited photos`].filter(Boolean);
    el.textContent = `Until ${janEnd()}, ${bits.join(" and ")}. The comparison above uses my regular prices.`;
  };

  /* ---------- compare: [finished photos, price]. Other photographers' prices are from their own pages, December 30, 2026 ---------- */
  const OTHERS = [
    { name: "Studio One Productions", where: "Studio in Mississauga", sets: [[3, 85], [6, 135], [10, 195]] },
    { name: "Magic Cut Studios", where: "Studio in Mississauga", sets: [[1, 119], [3, 199], [6, 299]], extra: 30, hst: true },
    { name: "Ace Studioz", where: "Studio", sets: [[10, 150]] },
    { name: "Foto Reflection", where: "Comes to you", you: true, sets: [[1, 325]], extra: 50, hst: true }
  ];
  const cheapest = (s, n) => s.sets.map(([has, price]) => {
    const more = Math.max(0, n - has); if (more && !s.extra) return null;
    return { price: price + more * s.extra || price, has: Math.max(has, n), more };
  }).filter(Boolean).sort((a, b) => a.price - b.price || b.has - a.has)[0];
  const tool = $("#priceTool"), pick = { where: "you", n: 1 };
  const compare = () => {
    const mine = { name: "A1 Photography GTA", where: "Comes to you", you: true, us: true, sets: [[1, base("quick")], [3, base("starter")], [8, base("brand")], [15, base("signature")]], extra: CONFIG.extraPhoto };
    const rows = [mine, ...OTHERS].filter(s => pick.where === "any" || s.you).map(s => ({ s, c: cheapest(s, pick.n) })).filter(r => r.c)
      .map(r => ({ ...r, all: r.c.price * (r.s.hst ? 1.13 : 1) })).sort((a, b) => a.all - b.all);
    const cash = v => "$" + (v % 1 ? v.toFixed(2) : v);
    const at = rows.findIndex(r => r.s.us);
    $("#priceOut").innerHTML = `<ul class="ranks">${rows.map(({ s, c, all }) => `<li${s.us ? ' class="us"' : ""}><b>${s.name}</b><span class="p">${cash(Math.round(all * 100) / 100)}</span><span>${s.where}, ${c.has} edited photo${c.has === 1 ? "" : "s"}${c.more ? ` (${c.more} bought as extra${c.more === 1 ? "" : "s"})` : ""}${s.hst ? ", with HST" : ""}</span></li>`).join("")}</ul>` +
      `<p>${at === 0 ? `I'm the lowest here, and I come to you. <a href="book.html" style="color:var(--amber)">Book a session</a>` : `A studio costs less for this one. With me you'd pay ${cash(Math.round((all0(rows, at) - all0(rows, 0)) * 100) / 100)} more to have it done at your place.`}</p>`;
  };
  const all0 = (rows, i) => rows[i].all;
  if (tool) {
    tool.addEventListener("click", e => {
      const b = e.target.closest("[data-k]"); if (!b) return;
      pick[b.dataset.k] = b.dataset.k === "n" ? +b.dataset.v : b.dataset.v;
      $$(`[data-k=${b.dataset.k}]`, tool).forEach(x => x.setAttribute("aria-pressed", x === b)); compare();
    });
    compare();
  }
  fill();
  SiteSettings.start("a1", () => { fill(); if (tool) compare(); }); // site.js has already put the hub's prices in PACKAGES

  /* ---------- will it fit: about 10 by 10 feet is comfortable. The package page's own number ---------- */
  const rl = $("#rl"), rw = $("#rw");
  if (rl) {
    const draw = () => {
      const a = +rl.value, b = +rw.value, long = Math.max(a, b), short = Math.min(a, b), k = Math.min(240 / long, 200 / short), w = long * k, h = short * k, x = 160 - w / 2, y = 140 - h / 2;
      const set = (el, o) => Object.entries(o).forEach(([n, v]) => el.setAttribute(n, v));
      set($("#rpRoom"), { x, y, width: w, height: h });
      const n = Math.min(10, long) * k, m = Math.min(10, short) * k; set($("#rpNeed"), { x, y: 140 - m / 2, width: n, height: m });
      $("#rpKit").setAttribute("transform", `translate(${x + 6} 140) scale(${Math.min(n / 156, m / 110)})`);
      $("#rpText").textContent = `${a} × ${b} ft`; $("#rlOut").textContent = a + " ft"; $("#rwOut").textContent = b + " ft";
      [rl, rw].forEach(r => { r.style.setProperty("--p", (r.value - r.min) / (r.max - r.min) * 100 + "%"); r.setAttribute("aria-valuetext", r.value + " feet"); });
      const v = $("#verdict"), s = long >= 10 && short >= 10 ? 2 : long >= 10 && short >= 7 ? 1 : 0;
      v.className = "verdict " + ["no", "", "yes"][s];
      v.innerHTML = ["<b>That's too small for the backdrop.</b> Try the living room, the basement or a party room in your building. You can also text me a photo of the space and I'll tell you.",
        "<b>Tight. It may still work for head and shoulders.</b> Text me a photo of the room before you book, and I'll tell you honestly.",
        "<b>Yes, that fits.</b> There's room for the backdrop, the lights and you."][s];
    };
    [rl, rw].forEach(r => r.addEventListener("input", draw)); draw();
  }

  /* ---------- realtor shot list ---------- */
  const shots = $("#shotTool");
  if (shots) {
    const on = () => $$("[data-s][aria-pressed=true]", shots).map(b => b.dataset.s), copy = $("#shotCopy");
    const list = () => {
      const s = on(); $$("#shotOut li").forEach(li => { li.hidden = !s.includes(li.dataset.for); });
      copy.hidden = !s.length || !navigator.clipboard;
      $("#shotPick").innerHTML = !s.length ? "Tick at least one place you'll use your photo." : s.length === 1 && s[0] === "profile" ? `One good close-up is all you need. That's a Quick Headshot, $${base("quick")}.`
        : s.length <= 2 && !s.includes("social") && !s.includes("web") ? `A Starter session covers this: 3 edited photos for $${base("starter")}.` : `Signature covers this: 15 edited photos, indoors and outdoors, for $${base("signature")}.`;
    };
    shots.addEventListener("click", e => { const b = e.target.closest("[data-s]"); if (!b) return; b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") !== "true"); list(); });
    copy.addEventListener("click", () => {
      const t = "My headshot list\n" + $$("#shotOut li:not([hidden])").map(li => `- ${$("b", li).textContent}: ${$("span", li).textContent}`).join("\n"), was = copy.textContent;
      navigator.clipboard.writeText(t).then(() => { copy.textContent = "Copied"; }, () => { copy.textContent = "Couldn't copy. Press and hold the list instead"; }).finally(() => setTimeout(() => { copy.textContent = was; }, 2500));
    });
    list(); SiteSettings.start("a1", list);
  }
}
