/* A drawn person used by the outfit planner and the Team Day plan. It's a drawing on purpose: no real people. */
const Figure = (() => {
  const TONES = ["#f3d3b8", "#e0b08a", "#c68a5e", "#94603b", "#5f3b26"], HAIR = ["#2a1d18", "#5a3a22", "#8c5a2e", "#1a1717", "#b9b4ad", "#c9a25c"];
  let n = 0;
  const lum = hex => { const v = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(c => (c <= .03928 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4)); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
  const mix = (hex, to, k) => "#" + [1, 3, 5].map(i => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - k) + parseInt(to.slice(i, i + 2), 16) * k).toString(16).padStart(2, "0")).join("");
  const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
  const BACK = {
    studio: '<rect width="200" height="240" fill="#d9d7d3"/><rect width="200" height="240" fill="url(#gID)"/>',
    outdoors: '<rect width="200" height="240" fill="#7d8f62"/><g opacity=".8"><circle cx="30" cy="40" r="42" fill="#a9b57c"/><circle cx="160" cy="30" r="50" fill="#8fa06a"/><circle cx="185" cy="120" r="44" fill="#66784e"/><circle cx="12" cy="140" r="46" fill="#6d7f54"/><circle cx="110" cy="10" r="30" fill="#c8cf9b"/></g>',
    office: '<rect width="200" height="240" fill="#b9b1a6"/><rect x="8" y="0" width="62" height="150" fill="#dfe6ea"/><rect x="36" y="0" width="5" height="150" fill="#b9b1a6"/><rect x="130" y="50" width="70" height="8" fill="#8d8276"/><rect x="138" y="22" width="9" height="28" fill="#6f7f86"/><rect x="149" y="18" width="7" height="32" fill="#a5644a"/><rect x="158" y="24" width="11" height="26" fill="#7a6f5e"/><rect x="0" y="170" width="200" height="70" fill="#9d9285"/>'
  };
  /* o: back, tone, hair, hairColour, top, colour, under, pattern. crop: scale and move for the mismatched team photos */
  function draw(o) {
    const id = "f" + (++n), skin = TONES[o.tone ?? 1], shade = mix(skin, "#3a1c10", .22), h = HAIR[o.hairColour ?? 0], c = o.colour || "#2b3a55", dark = mix(c, "#000000", .3), light = mix(c, "#ffffff", .16), under = o.under || "#f4f1ec";
    const body = "M14 242C16 196 40 180 76 170Q100 186 124 170C160 180 184 196 186 242Z", scarf = o.hair === "headscarf", face = '<g fill="#2b1a14"><circle cx="86" cy="93" r="3"/><circle cx="114" cy="93" r="3"/></g><path d="M80 83q6-4 12-1M108 82q6-3 12 1" fill="none" stroke="#2b1a14" stroke-width="2.200" stroke-linecap="round" opacity=".75"/><path d="M100 97q-3 8 1 10" fill="none" stroke="' + shade + '" stroke-width="2" stroke-linecap="round"/><path d="M88 116q12 10 24 0" fill="none" stroke="#7a2f2a" stroke-width="2.800" stroke-linecap="round"/>';
    let s = (BACK[o.back] || `<rect width="200" height="240" fill="${o.back}"/>`).replace(/ID/g, id), art = "";
    if (o.hair === "long") art += `<path d="M58 96C54 40 146 40 142 96C143 130 150 156 152 184H48C50 156 57 130 58 96Z" fill="${mix(h, "#000000", .18)}"/>`;
    if (scarf) art += `<path d="M56 98C50 34 150 34 144 98C146 130 152 160 156 186H44C48 160 54 130 56 98Z" fill="${mix(o.scarf || "#6b5a7a", "#000000", .14)}"/>`;
    art += `<path d="M84 118V168Q100 188 116 168V118Z" fill="${shade}"/><path d="${body}" fill="${c}"/>`;
    if (o.pattern === "stripes") art += `<path d="${body}" fill="url(#p${id})"/>`; else if (o.pattern === "logo") art += `<rect x="124" y="206" width="34" height="16" rx="3" fill="#f4f1ec"/><path d="M130 217l5-7 5 7 5-7 5 7" fill="none" stroke="#c84a2e" stroke-width="2.400"/>`;
    if (o.top === "crew") art += `<path d="M78 169Q100 196 122 169L124 170Q100 203 76 170Z" fill="${dark}"/><path d="M79 168Q100 192 121 168L116 160H84Z" fill="${shade}"/>`;
    else if (o.top === "shirt") art += `<path d="M84 162L100 196L116 162Z" fill="${shade}"/><path d="M80 160L70 174L92 200L100 188ZM120 160L130 174L108 200L100 188Z" fill="${light}" stroke="${dark}" stroke-width="1.200"/><path d="M100 196V242" stroke="${dark}" stroke-width="1.500"/><g fill="${dark}"><circle cx="100" cy="212" r="1.800"/><circle cx="100" cy="228" r="1.800"/></g>`;
    else if (o.top === "scrubs") art += `<path d="M80 164L100 204L120 164L112 158H88Z" fill="${shade}"/><path d="M76 168L100 212L124 168" fill="none" stroke="${dark}" stroke-width="5" stroke-linejoin="round"/>`;
    else if (o.top === "blazer" || o.top === "blazertop") {
      art += `<path d="M78 166L100 242H100L122 166L112 160H88Z" fill="${under}"/>`;
      art += o.top === "blazer" ? `<path d="M88 160L100 186L112 160Z" fill="${shade}"/><path d="M82 160L76 171L93 194L100 183ZM118 160L124 171L107 194L100 183Z" fill="${under}" stroke="${mix(under, "#000000", .2)}" stroke-width="1.100"/><path d="M100 188V242" stroke="${mix(under, "#000000", .18)}" stroke-width="1.300"/>` : `<path d="M80 165Q100 192 120 165L116 158H84Z" fill="${shade}"/>`;
      art += `<path d="M76 168L62 180L74 192L66 198L96 242H100L78 170ZM124 168L138 180L126 192L134 198L104 242H100L122 170Z" fill="${light}" stroke="${dark}" stroke-width="1.200" stroke-linejoin="round"/>`;
    }
    art += `<ellipse cx="66" cy="96" rx="5.500" ry="9" fill="${shade}"/><ellipse cx="134" cy="96" rx="5.500" ry="9" fill="${shade}"/><path d="M66 88C66 50 134 50 134 88C134 116 120 138 100 138C80 138 66 116 66 88Z" fill="${skin}"/>` + face;
    if (o.hair === "short") art += `<path d="M62 92C54 44 88 38 104 42C136 40 146 62 138 92C136 76 130 70 120 68C104 72 84 70 74 66C68 72 65 80 62 92Z" fill="${h}"/>`;
    if (o.hair === "long") art += `<path d="M60 104C52 48 84 38 102 40C134 38 148 60 140 104C138 84 130 70 112 62C98 74 74 72 68 80C64 86 62 94 60 104Z" fill="${h}"/>`;
    if (o.hair === "curly") art += `<g fill="${h}">${[[68, 70, 14], [76, 54, 15], [94, 46, 16], [112, 48, 15], [127, 58, 14], [134, 74, 12], [64, 84, 9], [137, 86, 8], [100, 58, 13]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("")}</g>`;
    if (scarf) { const k = o.scarf || "#6b5a7a"; art += `<path fill-rule="evenodd" d="M56 100C48 36 152 36 144 100C144 132 134 152 132 168Q100 192 68 168C66 152 56 132 56 100ZM70 94C70 122 84 138 100 138C116 138 130 122 130 94C130 66 70 66 70 94Z" fill="${k}"/><path d="M68 160Q104 178 134 152" fill="none" stroke="${mix(k, "#000000", .25)}" stroke-width="2"/>`; }
    if (o.hair === "turban") { const k = o.scarf || "#b5533a"; art += `<path d="M58 84C48 40 84 26 102 28C130 26 152 44 142 84C130 70 114 62 100 62C86 62 70 70 58 84Z" fill="${k}"/><path d="M60 78C76 52 106 46 134 34M66 56C88 46 116 52 142 76M100 62L84 34" fill="none" stroke="${mix(k, "#000000", .25)}" stroke-width="2.200" stroke-linecap="round"/><path d="M68 112C70 138 86 150 100 150C114 150 130 138 132 112C126 124 114 124 100 122C86 124 74 124 68 112Z" fill="${h}"/><path d="M90 119q10 6 20 0" fill="none" stroke="#7a2f2a" stroke-width="2.600" stroke-linecap="round"/>`; }
    if (o.glasses) art += '<g fill="none" stroke="#1d1716" stroke-width="2.600"><rect x="74" y="84" width="23" height="18" rx="7"/><rect x="103" y="84" width="23" height="18" rx="7"/><path d="M97 91h6"/></g>';
    const v = o.crop ? ` transform="translate(${o.crop[1]} ${o.crop[2]}) rotate(${o.crop[3] || 0} 100 120) scale(${o.crop[0]})"` : "";
    return `<svg viewBox="0 0 200 240" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${o.label || "Drawing of a person"}"><defs><radialGradient id="g${id}" cx=".5" cy=".4" r=".8"><stop offset="0" stop-color="#ffffff" stop-opacity=".55"/><stop offset="1" stop-color="#8a867f" stop-opacity=".35"/></radialGradient><pattern id="p${id}" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(8)"><rect width="2" height="5" fill="${lum(c) > .3 ? "#1d1d1d" : "#ffffff"}" opacity=".75"/></pattern></defs>${s}<g${v}>${art}</g></svg>`;
  }
  return { draw, contrast, lum, TONES, HAIR };
})();
