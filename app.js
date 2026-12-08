// The HUB prototype. Shared page furniture, the publication listing, the spoke wheel and the reader question. No framework.

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const spokeOf = (id) => SPOKES.find((s) => s.id === id);
const spokeIds = (item) => (item.spokes && item.spokes.length ? item.spokes : [item.spoke]);
const spokesOf = (item) => spokeIds(item).map(spokeOf);
const hasSpoke = (item, spokeId) => spokeIds(item).includes(spokeId);
const sectorOf = (id) => SECTORS.find((s) => s.id === id);
const itemsIn = (spokeId) => ITEMS.filter((i) => hasSpoke(i, spokeId));
const plural = (n, one, many = one + "s") => `${n} ${n === 1 ? one : many}`;
// A link asked for an id the site does not have. The page says so and offers ways on. It never shows some other
// publication or spoke in its place, and the id from the address is not written into the page.
const notFound = (what, ways) => {
  document.title = `${what} not found | The HUB | MRU`;
  document.querySelector("#main").innerHTML = `<h1>${what} not found</h1>
    <p class="lede">The HUB has no ${what.toLowerCase()} at this address. The link may be mistyped or out of date.</p>
    <ul>${ways.map(([href, label]) => `<li><a href="${href}">${esc(label)}</a></li>`).join("")}</ul>`;
};
// ?print=1 freezes motion for full-page captures.
const PRINT = new URLSearchParams(location.search).has("print");
if (PRINT) document.documentElement.classList.add("is-print");

// Theme options for the prototype. The choice is kept in this browser; ?theme= overrides it.
// The looks being compared. C is A's layout and reading type with B's title band and bracketed page titles.
const THEMES = [["faculty", "A. MRU faculty page"], ["campaign", "B. MRU campaign"], ["blend", "C. Blend of A and B"]];
// The large wheel as the home page's top band is no longer offered, but it still opens from its address
// (?theme=hero): the wheel checks use it to test the wheel turning on the left-hand side.
const UNLISTED = [["hero", "Faculty page, big wheel"]];
const setTheme = (t) => { if (t === "faculty") delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = t; };
const savedTheme = () => { try { return localStorage.getItem("hub-theme"); } catch { return null; } };
const themeAsked = new URLSearchParams(location.search).get("theme");
let theme = themeAsked || savedTheme() || "faculty";
// A saved or linked theme that has been retired opens as A. An unlisted one opens only when the address asks for it.
if (!THEMES.some(([id]) => id === theme) && !(theme === themeAsked && UNLISTED.some(([id]) => id === theme))) theme = "faculty";
setTheme(theme);
const reduceMotion = () => PRINT || matchMedia("(prefers-reduced-motion: reduce)").matches;

const MRU = "https://www.mtroyal.ca/";
const HCE = MRU + "ProgramsCourses/FacultiesSchoolsCentres/HealthCommunityEducation/";

// One entry in a publication list: format and spoke, title, the one-line finding, then who wrote it, when, and who it is for.
// h is the heading level, so the list can sit under an h1, h2 or h3 without skipping a level. compact drops the byline for narrow panels.
// Reading time of the plain-language summary: its words at 200 a minute, rounded up. Adults read non-fiction silently at
// about 238 words a minute (Brysbaert, 2019); 200 leaves room for technical terms. The 1,000-word cap gives 5 minutes at most.
// The website works this out from the text it shows. The journal system does not record a reading time.
const summaryWords = (i) => [i.title, i.bluf, i.why, ...i.takeaways, ...i.actions.flatMap((a) => [a.who, ...a.steps]), i.methods, i.limits, i.next].join(" ").split(/\s+/).filter(Boolean).length;
const readMinutes = (i) => Math.max(1, Math.ceil(summaryWords(i) / 200));

function pub(item, { summary = true, h = 3, compact = false } = {}) {
  const spokes = spokesOf(item).map((s) => `<span>${esc(s.name)}</span>`).join("");
  return `<li class="pub">
    <p class="pub__type"><span>${esc(item.type)}</span>${spokes}</p>
    <h${h} class="pub__title"><a href="summary.html?id=${item.id}">${esc(item.title)}</a></h${h}>
    ${summary ? `<p class="pub__sum">${esc(item.finding)}</p>` : ""}
    <p class="pub__foot">${compact ? "" : `<span>${esc(item.dept)}</span><span>Published ${esc(item.published)}</span>`}<span>${readMinutes(item)} minute read</span><span>For ${esc(item.audience)}</span></p>
  </li>`;
}

function chrome() {
  const here = location.pathname.split("/").pop() || "index.html";
  const crumb = document.body.dataset.crumb;
  const nav = [["index.html", "The HUB home"], ["browse.html", "Publications"], ["monthly.html", "Monthly summaries"], ["ask.html", "Ask for research"], ["submit.html", "For authors"], ["reviewers.html", "For reviewers"], ["impact.html", "Impact report"], ["about.html", "About and governance"]];
  const cur = (href) => (href === here ? ' aria-current="page"' : "");
  const spokeId = here === "spoke.html" ? new URLSearchParams(location.search).get("id") : null;
  const spokeLinks = SPOKES.map((s) => `<li><a href="spoke.html?id=${s.id}"${s.id === spokeId ? ' aria-current="page"' : ""}>${esc(s.name)}</a></li>`).join("");
  const links = nav.map(([href, text]) => `<li><a href="${href}"${cur(href)}>${text}</a>${href === "browse.html" ? `<ul>${spokeLinks}</ul>` : ""}</li>`).join("");

  // In the big-wheel theme the page's heading and the Spoke menu sit in the band above <main>, so the skip link goes there.
  const heroTop = theme === "hero" ? $("[data-hero]") : null;
  if (heroTop) { heroTop.id = "top"; heroTop.tabIndex = -1; }
  document.body.insertAdjacentHTML("afterbegin", `<a class="skip" href="${heroTop ? "#top" : "#main"}">Skip to main content</a>
    <div class="notice"><div class="wrap">Prototype for discussion. The publications and figures shown are sample entries.
      <span class="themepick"><label for="theme">Theme</label><select id="theme">${[...THEMES, ...UNLISTED.filter(([id]) => id === theme)].map(([id, name]) => `<option value="${id}"${id === theme ? " selected" : ""}>${name}</option>`).join("")}</select></span></div></div>
    <header class="header"><div class="wrap">
      <a class="header__logo" href="${HCE}index.htm"><img src="assets/img/mru-hce-wordmark.jpg" alt="Mount Royal University, Faculty of Health, Community and Education" width="250" height="88"></a>
      ${here === "browse.html" ? "" : `<form class="search" role="search" action="browse.html"><label class="vh" for="site-q">Search the HUB</label><input id="site-q" name="q" type="search" placeholder="Search the HUB"><button type="submit" aria-label="Search"><i class="ph ph-magnifying-glass" aria-hidden="true"></i></button></form>`}
    </div></header>
    <div class="titlebar"><div class="wrap">
      <a class="titlebar__name" href="index.html"><img src="assets/img/hub-wheel-160.png" alt="" width="34" height="34">The HUB</a>
      <p class="crumbs">You are here: <a href="${MRU}index.htm">Home</a> &gt; <a href="${HCE}index.htm">Health, Community &amp; Education</a> &gt; ${crumb ? `<a href="index.html">The HUB</a> &gt; ${esc(crumb)}` : "The HUB"}</p>
    </div></div>`);

  $("[data-side]").innerHTML = `<button class="side__toggle" type="button" aria-expanded="false" aria-controls="side-body">In this section <i class="ph ph-caret-down" aria-hidden="true"></i></button>
    <div class="side__body" id="side-body">
      <ul>${links}</ul>
      <a class="btn" href="index.html#subscribe">Subscribe</a>
      <img class="side__dora" src="assets/img/dora-signatory.png" alt="Signatory of DORA" width="70" height="70">
    </div>`;
  $("#theme").addEventListener("change", (e) => { setTheme(e.target.value); try { localStorage.setItem("hub-theme", e.target.value); } catch {} if ($("[data-hero]")) location.reload(); });
  const t = $(".side__toggle");
  t.addEventListener("click", () => t.setAttribute("aria-expanded", String($("#side-body").classList.toggle("is-open"))));

  // The land acknowledgement is Mount Royal's own wording, copied from the footer of mtroyal.ca on 4 December 2026. Do not reword it.
  document.body.insertAdjacentHTML("beforeend", `<footer class="footer"><div class="wrap">
      <div><h2>Health, Community &amp; Education</h2><ul><li><a href="${HCE}index.htm">Faculty home</a></li><li><a href="${HCE}FacultyResearchScholarship/index.htm">Faculty Research &amp; Scholarship</a></li><li><a href="${HCE}AdvisoryCommittees/index.htm">Advisory Committees</a></li></ul></div>
      <div><h2>Open publishing</h2><ul><li><a href="https://library.mtroyal.ca/open/journalhosting">MRU Journal System</a></li><li><a href="https://creativecommons.org/licenses/by-nc/4.0/">Creative Commons BY-NC 4.0</a></li><li><a href="https://sfdora.org/read/">Declaration on Research Assessment</a></li></ul></div>
      <p class="land">With gratitude and reciprocity, Mount Royal acknowledges the relationships to the land and all beings, and the songs, stories and teachings of the Siksika Nation, Piikani Nation, and Kainai Nation of the Blackfoot Confederacy, the Tsuut’ina Nation, the Chiniki, Bearspaw and Goodstoney Nations of the Iethka Stoney Nakoda, and the Métis.</p>
      <p class="copy">Mount Royal University, 4825 Mount Royal Gate SW, Calgary, Alberta T3E 6K6. This is a prototype and not yet an official Mount Royal University page.</p>
    </div></footer>`);
}

/* ---------- The wheel: browse by spoke ---------- */
// Spokes are drawn pointing up and rotated into place. The selected spoke is the one pointing at the list it controls:
// right in the boxed layout, left in the hero layout.
// The wheel follows the pointer's angle around the hub one to one, for mouse and touch alike. Let go and it coasts from
// the speed it had to the spoke it would have reached, slowing all the way. A vertical swipe belongs to the page
// (touch-action: pan-y), so the wheel never traps scrolling.
const WHEEL = {
  coast: 0.3,      // seconds of travel carried after release: distance = speed x coast
  maxSpeed: 1200,  // deg/s, the fastest release that is honoured: one full turn of coasting
  snap: 19.6,      // rad/s, the firmest settle: about a third of a second
  detentPull: 190, // deg/s, the most speed the settle may add to a slow release
  goSpeed: 600,    // deg/s, top speed when a spoke is clicked or chosen from the menu
  hub: 0.22,       // inside this fraction of the radius the wheel turns as if held at the hub's edge
  tell: 140,       // ms, the least time between list updates while the wheel is being turned by hand
};

function buildWheel(box, onPick, side = "right") {
  const n = SPOKES.length, step = 360 / n;
  const base = side === "left" ? 270 : 90, tx = side === "left" ? -248 : 248, turn = side === "left" ? 90 : -90;
  const angleFor = (i) => base - i * step;
  const indexAt = (a) => ((Math.round((base - a) / step) % n) + n) % n;
  const nearest = (a) => base - step * Math.round((base - a) / step);
  const lines = (name) => {
    if (name.length <= 18) return [name];
    const words = name.split(" "); let a = "";
    while (words.length > 1 && (a + " " + words[0]).trim().length <= 21) a = (a + " " + words.shift()).trim();
    return [a, words.join(" ")];
  };
  // Each spoke is a small box of its own, laid over the drawing of the rim. Highlighting a spoke or turning its label over
  // then redraws only that small box. Redrawing the whole wheel takes Safari 40 to 60 ms, which is a visible stutter.
  // Each label is there twice, once for each way round, so turning it over is a fade between two that already exist.
  const spokes = SPOKES.map((s, i) => {
    const ls = lines(s.name), text = ls.map(esc).join("<br>"), two = ls.length > 1 ? " lab--two" : "";
    return `<div class="spoke${[1, 3, 5, 6].includes(i) ? " is-blue" : ""}" data-i="${i}" style="transform:rotate(${i * step}deg)">
      <span class="spoke__bar"></span><span class="lab${two}" style="--r:${turn}deg">${text}</span><span class="lab lab--far${two}" style="--r:${turn + 180}deg">${text}</span></div>`;
  }).join("");
  // The rim's words turn with the wheel, as on a real wheel, but they are never upside down. Each line is drawn twice: once
  // the way the artwork writes the top line (tops of the letters outward) and once the way it writes the bottom line (tops
  // inward). Whichever reads the right way up for where that line now sits is shown, with a fade between them. Each drawing
  // is its own layer, so the fade costs no redraw.
  const TOP = "M -418 0 A 418 418 0 0 1 418 0", BOTTOM = "M -455 0 A 455 455 0 0 0 455 0";
  const word = (id, path, cls, turned) => `<svg class="rimword ${cls}" viewBox="-500 -500 1000 1000" aria-hidden="true" focusable="false"><defs><path id="${id}" d="${path}"/></defs>
      <text class="rimtext"${turned ? ' transform="rotate(180)"' : ""}><textPath href="#${id}" startOffset="50%" text-anchor="middle">research to practice and back again</textPath></text></svg>`;
  const uid = side === "left" ? "h" : "b";
  const words = word(`arc-${uid}1`, TOP, "rimword--near", false) + word(`arc-${uid}2`, BOTTOM, "rimword--near", false)
    + word(`arc-${uid}3`, BOTTOM, "rimword--far", true) + word(`arc-${uid}4`, TOP, "rimword--far", true);
  // Layers, from the back: the plain rim (still), the turning layer (the rim's words and the spokes), the hub (still).
  box.insertAdjacentHTML("afterbegin", `<div class="wheel" role="img" aria-label="The HUB wheel with seven spokes: ${SPOKES.map((s) => esc(s.name)).join(", ")}. Use the Spoke menu to choose one.">
    <div class="wheel__ring"><svg viewBox="-500 -500 1000 1000" aria-hidden="true" focusable="false"><circle class="rim" r="480"/><circle class="inner" r="392"/></svg></div>
    <div class="wheel__spin"><div class="wheel__words" style="transform:rotate(${-base}deg)">${words}</div>${spokes}</div>
    <svg class="wheel__hub" viewBox="-500 -500 1000 1000" aria-hidden="true" focusable="false"><circle class="hubdisc" r="104"/><text class="hubtext" text-anchor="middle" dominant-baseline="central" y="-34">HUB</text><image class="hubbadge" href="assets/img/mru-badge-stacked.svg" x="-27" y="2" width="54" height="81" preserveAspectRatio="xMidYMid meet"/></svg>
  </div>`);
  const root = $(".wheel", box), spin = $(".wheel__spin", box), ring = $(".wheel__ring", box), gs = $$(".spoke", spin);
  // Everything that has a second drawing for the other way up, in pairs: [this way up, the other way up].
  const pairs = [[$$(".rimword--near", root), $$(".rimword--far", root)], ...gs.map((g) => [[$(".lab:not(.lab--far)", g)], [$(".lab--far", g)]])];
  // Sizes inside the wheel are in hundredths of its width, so the spokes and labels scale with it.
  const fit = () => { root.style.fontSize = `${root.clientWidth / 100}px`; };
  fit(); if (window.ResizeObserver) new ResizeObserver(fit).observe(root);
  let A = angleFor(0), sel = -1, told = -1, lastTold = -1e9, tellTimer = 0, anim = null;

  const draw = () => { spin.style.transform = `rotate(${A.toFixed(2)}deg)`; paint(A); };
  // While the wheel moves it is its own compositor layer, so a frame costs a transform and no repaint. At rest the layer is dropped and the text is drawn sharp.
  const setMoving = (on) => root.classList.toggle("is-moving", on);
  const tell = () => { clearTimeout(tellTimer); tellTimer = 0; lastTold = performance.now(); if (told !== sel) { told = sel; onPick(sel); } };
  // Mark a spoke as selected. The highlight changes at once. The list is told at once too, except while the wheel is being
  // turned by hand, when it is told at most every WHEEL.tell ms so it does not flicker through every spoke that passes.
  const select = (i, live = false) => {
    if (i !== sel) { if (sel >= 0) gs[sel].classList.remove("is-on"); gs[i].classList.add("is-on"); sel = i; }
    const wait = live ? WHEEL.tell - (performance.now() - lastTold) : 0;
    if (wait <= 0) tell(); else if (!tellTimer) tellTimer = setTimeout(tell, wait);
  };
  // Stopping a coast leaves the wheel exactly where it is on screen: the spring says where that is for the time elapsed.
  // Stopping a coast leaves the wheel exactly where it is on screen: the spring says where that is for the time elapsed.
  const stop = () => {
    if (!anim) return;
    const a = anim; anim = null; const t = (a.run.currentTime || 0) / 1000;
    flipTimers.forEach(clearTimeout); flipTimers = [];
    A = a.T + a.at(t)[0];
    a.run.onfinish = null; draw(); a.run.cancel(); a.fades.forEach((f) => f.cancel());
  };
  // A label runs along its spoke, so on the far side of the wheel it would be upside down. Each spoke carries a second
  // label drawn the other way round, and the rim's two lines each have a second drawing too. The one that reads the right
  // way up is shown. Each changes over on its own, at the moment it passes the top or bottom of the wheel (the side, for
  // the rim's lines), which is where a real label would turn over. They never all change at once: a photograph of that in
  // Safari showed every label doubled for a quarter of a second, which read as flicker.
  const flipped = gs.map(() => false); let wordsOver = false, flipTimers = [];
  const farSide = (i, angle, was) => { const c = Math.cos(((i * step + angle - 90) * Math.PI) / 180) * (side === "left" ? -1 : 1); return c < -0.08 ? true : c > 0.08 ? false : was; };   // true when the spoke points away from the marker
  const overSide = (angle, was) => { const up = Math.cos(((angle - base) * Math.PI) / 180); return up < -0.08 ? true : up > 0.08 ? false : was; };   // true once the rim's top line is in the bottom half
  const setFar = (i, v) => { if (flipped[i] !== v) { flipped[i] = v; gs[i].classList.toggle("is-far", v); } };
  const setOver = (v) => { if (wordsOver !== v) { wordsOver = v; root.classList.toggle("is-over", v); } };
  const orient = (angle) => { gs.forEach((g, i) => setFar(i, farSide(i, angle, flipped[i]))); setOver(overSide(angle, wordsOver)); };
  // Where a drawing turns over, it fades out as it nears that point and the other way up fades in after it, so the two are
  // never seen together and nothing changes in a single frame. The fade covers the last 11.5 degrees either side (a cosine
  // of 0.2); every spoke at rest sits further from that point than this, so at rest everything is fully shown.
  const BAND = 0.2;
  const fade = (c) => { const x = Math.min(1, Math.max(0, c / BAND)); return x * x * (3 - 2 * x); };
  const facing = (angle) => [Math.cos(((angle - base) * Math.PI) / 180),
    ...gs.map((g, i) => Math.cos(((i * step + angle - 90) * Math.PI) / 180) * (side === "left" ? -1 : 1))];
  const shades = (angle) => facing(angle).flatMap((c) => [fade(c), fade(-c)]);
  const shown = [];
  const paint = (angle) => shades(angle).forEach((o, k) => {
    if (shown[k] === o) return; shown[k] = o;
    for (const el of pairs[k >> 1][k & 1]) el.style.opacity = o.toFixed(3);
  });
  const rest = (T) => { stop(); A = T; draw(); setMoving(false); root.classList.remove("is-coasting"); orient(T); };

  // The firmest spring (as an angular frequency) that covers `dist` degrees from speed `vt` toward the target without its
  // top speed passing `peak`, or passing the release speed when that is higher.
  const stiffness = (dist, vt, peak) => {
    const P = Math.max(peak, vt * 1.03);
    let lo = vt, hi = P * Math.E + vt;                 // u = w * dist - vt; the top speed reached is u * exp(vt / u - 1)
    for (let k = 0; k < 32; k++) { const u = (lo + hi) / 2; if (u * Math.exp(vt / u - 1) > P) hi = u; else lo = u; }
    return Math.min(WHEEL.snap, (lo + vt) / Math.max(dist, 0.01));
  };
  // Ease to angle T from the current angle and speed v0 (deg/s). This is a critically damped spring solved exactly: a
  // flicked wheel only ever slows down, and a far spoke is reached without whipping round.
  // The whole path is worked out here and handed to the browser as one animation of the turning layer, so the compositor
  // plays it at the screen's own refresh rate and nothing the page is doing can make it stutter.
  const settle = (T, v0, peak, t0) => {
    stop();
    const D = T - A, dist = Math.abs(D);
    if (reduceMotion() || !spin.animate || (dist < 0.02 && Math.abs(v0) < 2)) return rest(T);
    const w = stiffness(dist, Math.max(0, v0 * Math.sign(D)), peak), y0 = -D, B = v0 + w * y0;
    const at = (t) => { const e = Math.exp(-w * t); return [(y0 + B * t) * e, (B - w * (y0 + B * t)) * e]; };   // distance from T and speed, t seconds in
    // Walk the path once: collect the angles for the animation, and note the moment each label and the rim's words will
    // pass the point where they change over.
    const path = [], plan = [], far = flipped.slice(); let t = 0, over = wordsOver;
    for (; t < 5; t += 1 / 120) {
      const [y, v] = at(t); if (Math.abs(y) < 0.02 && Math.abs(v) < 1) break;
      const a = T + y; path.push(a);
      for (let i = 0; i < n; i++) { const f = farSide(i, a, far[i]); if (f !== far[i]) { far[i] = f; plan.push([t, () => setFar(i, f)]); } }
      const o = overSide(a, over); if (o !== over) { over = o; plan.push([t, () => setOver(o)]); }
    }
    path.push(T);
    setMoving(true);
    const timing = { duration: t * 1000, easing: "linear", fill: "forwards" };
    const run = spin.animate(path.map((d) => ({ transform: `rotate(${d.toFixed(2)}deg)` })), timing);
    // Each drawing's strength at every point of the path. Where a pair turns over between two points, a point is added
    // at the exact moment, with both at zero, so the browser's blending between points never shows the two together.
    const faces = path.map(facing), last = path.length - 1, fades = [];
    pairs.forEach((pair, j) => {
      const keys = [[], []];
      faces.forEach((f, i) => {
        const c = f[j];
        keys[0].push({ offset: i / last, opacity: fade(c) }); keys[1].push({ offset: i / last, opacity: fade(-c) });
        const d = i < last ? faces[i + 1][j] : c;
        if (c * d < 0) { const at = (i + c / (c - d)) / last; keys[0].push({ offset: at, opacity: 0 }); keys[1].push({ offset: at, opacity: 0 }); }
      });
      keys.forEach((k, w) => { if (k.some((x) => x.opacity !== k[0].opacity)) for (const el of pair[w]) fades.push(el.animate(k, timing)); });
    });
    let late = performance.now() - t0; if (late > 0 && late < 100) run.currentTime = late; else late = 0;   // pick up from the moment of release, not a frame later
    fades.forEach((f) => (f.currentTime = run.currentTime));
    flipTimers = plan.map(([when, change]) => setTimeout(change, Math.max(0, when * 1000 - late)));
    anim = { run, fades, at, T, get v() { return at((run.currentTime || 0) / 1000)[1]; } };
    run.onfinish = () => { if (anim && anim.run === run) rest(T); };
  };
  // Turn to spoke i. A click or the menu always turns the wheel clockwise, carrying any speed it already has.
  const go = (i, t0) => {
    if (drag) return;                                  // the wheel is in the hand; the hand decides
    if (swipe) { clearTimeout(swipe.timer); swipe = null; }
    const v = anim ? anim.v : 0; stop();
    const T = angleFor(i) + 360 * Math.ceil((A - angleFor(i) - 0.5) / 360);
    setHover(-1); select(i); settle(T, Math.max(0, v), WHEEL.goSpeed, t0);
  };
  const home = (t0) => { const T = nearest(A); select(indexAt(T)); settle(T, 0, WHEEL.detentPull, t0); };

  let drag = null, swipe = null, geo = null, hover = -1;
  const measure = () => { const r = root.getBoundingClientRect(); geo = { x: r.left + r.width / 2, y: r.top + r.height / 2, r: r.width / 2 }; };
  // The spoke whose slice of the wheel holds a point, or -1 on the hub or outside the rim. A click anywhere in a slice chooses its spoke.
  const spokeAt = (x, y) => {
    const dx = x - geo.x, dy = y - geo.y, r = Math.hypot(dx, dy);
    if (r > geo.r || r < geo.r * WHEEL.hub) return -1;
    return ((Math.round(((Math.atan2(dy, dx) * 180) / Math.PI + 90 - A) / step) % n) + n) % n;
  };
  const setHover = (i) => { if (i === hover) return; if (hover >= 0) gs[hover].classList.remove("is-hover"); if (i >= 0) gs[i].classList.add("is-hover"); hover = i; };
  // While the wheel is in the hand, the selection follows the spoke nearest the marker, with 4 degrees of slack so that holding it between two spokes does not flicker.
  const follow = () => { const off = A - angleFor(sel); if (Math.abs(off - 360 * Math.round(off / 360)) > step / 2 + 4) select(indexAt(A), true); };
  // Speed at release, in deg/s: a straight-line fit through the last 70 ms of movement. A pointer that rested before
  // letting go counts for less the longer it rested: full speed up to 25 ms, none from 80 ms.
  const speedOf = (hist, tUp) => {
    const last = hist[hist.length - 1], pts = hist.filter((p) => last[0] - p[0] <= 70), rested = tUp - last[0];
    if (rested >= 80 || pts.length < 2) return 0;
    let mt = 0, ma = 0, num = 0, den = 0;
    for (const [t, a] of pts) { mt += t / pts.length; ma += a / pts.length; }
    for (const [t, a] of pts) { num += (t - mt) * (a - ma); den += (t - mt) ** 2; }
    return den > 0 ? (num / den) * 1000 * Math.min(1, (80 - rested) / 55) : 0;
  };
  // Let the wheel go at speed v: it coasts to the spoke it would have reached. With reduced motion there is no throw.
  const fling = (v, t0) => {
    v = reduceMotion() || Math.abs(v) < 30 ? 0 : Math.max(-WHEEL.maxSpeed, Math.min(WHEEL.maxSpeed, v));
    const T = nearest(A + v * WHEEL.coast);
    if (Math.sign(T - A) !== Math.sign(v)) v = 0;   // too slow to reach the next spoke: ease back without first creeping on
    select(indexAt(T)); settle(T, v, WHEEL.detentPull, t0);
  };

  root.addEventListener("pointerdown", (e) => {
    if (e.button || e.ctrlKey || drag) return;   // Ctrl-click opens the menu on a Mac and never sends its release
    measure();
    if (Math.hypot(e.clientX - geo.x, e.clientY - geo.y) > geo.r) return;   // the corners of the box are not the wheel
    const coasting = !!anim && Math.abs(anim.v) > 40;
    stop(); setHover(-1);   // catching a moving wheel holds it where it is
    if (swipe) { clearTimeout(swipe.timer); swipe = null; }
    try { root.setPointerCapture(e.pointerId); } catch {}
    drag = { id: e.pointerId, touch: e.pointerType !== "mouse", started: false, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, moved: 0, pick: coasting ? -1 : spokeAt(e.clientX, e.clientY), hist: [[e.timeStamp, A]] };
    root.classList.add("is-grabbing"); setMoving(true);
    addEventListener("scroll", measure, { passive: true, capture: true });
  });
  root.addEventListener("pointermove", (e) => {
    if (!drag) { if (e.pointerType === "mouse" && !anim && !swipe) { measure(); const i = spokeAt(e.clientX, e.clientY); setHover(i === sel ? -1 : i); } return; }
    if (e.pointerId !== drag.id) return;
    if (e.pointerType === "mouse" && !(e.buttons & 1)) return release(e, true);   // the button came up somewhere that did not tell us
    const x = e.clientX, y = e.clientY;
    drag.moved = Math.max(drag.moved, Math.hypot(x - drag.x0, y - drag.y0));
    if (drag.touch && !drag.started) {
      // A touch becomes a turn only once it has moved further sideways than up or down, the same test the browser uses
      // to tell it from a scroll. Until then the wheel stays still, so scrolling the page across it never nudges it.
      // (Past 36 px with no word from the browser, the gesture is ours whatever its direction.)
      const dx = Math.abs(x - drag.x0), dy = Math.abs(y - drag.y0);
      if (drag.moved < 10 || (dx < dy && drag.moved < 36)) return;
      drag.started = true; drag.x = x; drag.y = y; return;   // start from where the finger is now, so the wheel does not jump
    }
    const ax = drag.x - geo.x, ay = drag.y - geo.y, bx = x - geo.x, by = y - geo.y;
    const cross = ax * by - ay * bx, la = Math.hypot(ax, ay), lb = Math.hypot(bx, by), min = geo.r * WHEEL.hub;
    // Away from the hub: the exact change in the pointer's angle. On the hub: the same sideways movement, as if held at the hub's edge.
    const d = la >= min && lb >= min ? Math.atan2(cross, ax * bx + ay * by) : cross / Math.max(la * lb, min * min);
    A += (d * 180) / Math.PI; draw();
    drag.x = x; drag.y = y;
    drag.hist.push([e.timeStamp, A]); if (drag.hist.length > 16) drag.hist.shift();
    follow(); orient(A);
  });
  root.addEventListener("pointerleave", () => setHover(-1));
  const release = (e, cancelled) => {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag; drag = null;
    root.classList.remove("is-grabbing"); removeEventListener("scroll", measure, { capture: true });
    if (cancelled) return home(e.timeStamp);                                   // the browser took the gesture for scrolling
    if (d.touch ? !d.started : d.moved < 4) return d.pick >= 0 && d.moved < 12 ? go(d.pick, e.timeStamp) : home(e.timeStamp);   // a click or tap, not a drag
    fling(speedOf(d.hist, e.timeStamp), e.timeStamp);
  };
  root.addEventListener("pointerup", (e) => release(e, false));
  root.addEventListener("pointercancel", (e) => release(e, true));
  root.addEventListener("lostpointercapture", (e) => release(e, true));
  addEventListener("blur", () => { if (drag) release({ pointerId: drag.id, timeStamp: performance.now() }, true); });
  // Once a touch has become a turn it stays a turn: some browsers would otherwise hand it back to scrolling part-way round.
  root.addEventListener("touchmove", (e) => { if (drag && drag.started && e.cancelable) e.preventDefault(); }, { passive: false });

  // A sideways two-finger swipe on a trackpad turns the wheel and keeps the trackpad's own momentum. Up and down stays with the page.
  root.addEventListener("wheel", (e) => {
    if (drag || e.ctrlKey) return;
    const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1, dx = e.deltaX * unit, dy = e.deltaY * unit, size = Math.abs(dx);
    // A swipe that has been let go ends when the fingers push again, so a second swipe is not lost in the tail of the first.
    if (swipe && swipe.spent && size > 3 && size > swipe.last * 1.5) { clearTimeout(swipe.timer); swipe = null; }
    if (!swipe) {
      if (size <= Math.abs(dy) || !e.cancelable) return;   // mostly up and down, or already a scroll the page cannot refuse
      measure();
      const py = e.clientY - geo.y;
      if (Math.hypot(e.clientX - geo.x, py) > geo.r) return;
      stop(); setHover(-1); setMoving(true);
      swipe = { dir: py > 0 ? -1 : 1, spent: false, timer: 0, last: size, falling: 0, upright: 0, hist: [[e.timeStamp, A]] };   // the part of the wheel under the pointer goes the way the fingers go
    }
    // Three events in a row that are plainly up and down mean the fingers have gone back to scrolling: give the page its scroll back.
    swipe.upright = Math.abs(dy) > size * 3 ? swipe.upright + 1 : 0;
    if (swipe.upright >= 3) { const s = swipe; clearTimeout(s.timer); swipe = null; if (!s.spent) home(e.timeStamp); return; }
    e.preventDefault();
    clearTimeout(swipe.timer);
    swipe.timer = setTimeout(() => { const s = swipe; swipe = null; if (s && !s.spent) home(performance.now()); }, 120);
    swipe.falling = size <= swipe.last ? swipe.falling + 1 : 0; swipe.last = size;
    if (swipe.spent) return;   // the wheel has already been let go; the tail of the trackpad's momentum is ignored
    A -= (swipe.dir * dx * 180) / Math.PI / geo.r; draw();
    swipe.hist.push([e.timeStamp, A]); if (swipe.hist.length > 16) swipe.hist.shift();
    follow(); orient(A);
    // Momentum dies away steadily. Once it has slowed to a crawl, let the wheel go so it settles on a spoke instead of creeping.
    // Fingers still on the trackpad do not die away steadily, so a slow, deliberate turn is left alone.
    const v = speedOf(swipe.hist, e.timeStamp);
    if (swipe.falling >= 4 && Math.abs(v) < 45) { swipe.spent = true; fling(v, e.timeStamp); }
  }, { passive: false });

  root.classList.add("is-coasting"); draw(); orient(A); select(0);   // set up without fades
  requestAnimationFrame(() => root.classList.remove("is-coasting"));
  return { go: (i) => go(i, performance.now()), current: () => sel };
}

function initSpokes() {
  const hero = theme === "hero" && $("[data-hero]");
  const box = hero ? $("[data-wheel-h]") : $("[data-wheel]"); if (!box) return;
  const panel = hero ? $("[data-spokepanel-h]") : $("[data-spokepanel]"), select = hero ? $("#spoke-select-h") : $("#spoke-select");
  select.innerHTML = SPOKES.map((s, i) => `<option value="${i}">${esc(s.name)}</option>`).join("");
  // Every spoke's panel is in the page from the start, stacked in one grid cell. Turning the wheel only changes which one
  // is shown, so nothing is rebuilt and the panel keeps the height of the tallest: the page never shifts.
  // Each panel says what the spoke covers, who it is written for, and gives its two newest findings.
  const H = hero ? 2 : 3;
  panel.innerHTML = SPOKES.map((s, i) => {
    const items = itemsIn(s.id);
    return `<div class="spokepane" data-pane="${i}">
      <h${H}>${esc(s.full || s.name)}</h${H}>
      <p>${esc(s.blurb)}</p>
      <p class="muted small">${plural(items.length, "publication")}. Written for ${esc(s.readers)}.</p>
      <ul class="pubs">${items.slice(0, 2).map((it) => pub(it, { h: H + 1, compact: true })).join("") || "<li class=\"pub\">No publications yet.</li>"}</ul>
      <p><a href="spoke.html?id=${s.id}">About this spoke and all its publications</a></p>
    </div>`;
  }).join("") + `<p class="vh" role="status"></p>`;
  const panes = $$(".spokepane", panel), status = $("[role=status]", panel);
  let first = true;
  const wheel = buildWheel(box, (i) => {
    select.value = i;
    panes.forEach((p, k) => p.classList.toggle("is-active", k === i));
    if (!first) status.textContent = `${SPOKES[i].name}: ${plural(itemsIn(SPOKES[i].id).length, "publication")}.`;
    first = false;
  }, hero ? "left" : "right");
  // The menu is the keyboard and screen-reader route. It turns the wheel too, unless reduced motion is on.
  select.addEventListener("change", () => wheel.go(+select.value));
}

// A table whose last column is a bar drawn to scale.
function bars(id, rows) {
  const max = Math.max(...rows.map((r) => r[1]));
  $(`#${id} tbody`).innerHTML = rows.map(([label, n, note]) => `<tr><th scope="row">${esc(label)}${note ? `<br><span class="muted small" style="font-weight:400">${esc(note)}</span>` : ""}</th><td class="num">${n.toLocaleString("en-CA")}</td><td class="barcell"><i style="width:${Math.max(0.4, (n / max) * 100).toFixed(1)}%"></i></td></tr>`).join("");
}

// Prototype forms. A form with data-confirm="id" checks its required fields, then hides itself and shows the element with that id.
// Nothing is sent or saved. An email field is checked only if it is required or has been filled in.
function simpleForms() {
  $$("form[data-confirm]").forEach((form) => form.addEventListener("submit", (e) => {
    e.preventDefault();
    const err = $(".error", form), fail = (el, msg) => { if (err) { err.hidden = false; err.textContent = msg; } el.setAttribute("aria-invalid", "true"); el.focus(); };
    $$("[aria-invalid]", form).forEach((el) => el.removeAttribute("aria-invalid")); if (err) err.hidden = true;
    for (const el of $$("input, textarea, select", form)) {
      const v = el.value.trim();
      if (el.type === "checkbox") { if (el.required && !el.checked) return fail(el, form.dataset.tick || "Tick the box to continue."); continue; }
      if (el.required && !v) return fail(el, el.dataset.error || "This field is needed.");
      if (el.type === "email" && v && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) return fail(el, "Enter an email address, for example name@example.org.");
    }
    form.hidden = true; const done = document.getElementById(form.dataset.confirm); if (done) { done.hidden = false; done.focus(); }
  }));
}

/* ---------- The reader question ---------- */
// A one-line bar at the lower right (along the bottom on phones) that opens into the question when the reader chooses.
// Only on a screen wide enough to have an empty margin beside the page does it start open. It never covers the text, never
// takes the keyboard focus, and never appears when a page loads: a page calls askReaders() after a download or at the end of a summary.
// One question first, the reader's role. Two more are offered after that, and the follow-up email is a separate step
// with its own consent, so an address is never sent with the answers. This is a prototype: nothing is saved.
function askReaders() {
  if (PRINT || $("[data-ask]")) { const open = $("[data-ask]"); if (open) { open.hidden = false; document.documentElement.classList.add("has-ask"); } return; }
  const radios = ROLES.map((r) => `<label class="check"><input type="radio" name="role" value="${r.id}">${esc(r.label)}</label>`).join("");
  const ticks = (name, list) => list.map((t, i) => `<label class="check"><input type="checkbox" name="${name}" value="${i}">${t}</label>`).join("");
  document.body.insertAdjacentHTML("beforeend", `<aside class="ask" data-ask aria-label="A question for readers">
    <button class="ask__bar" type="button" aria-expanded="false" aria-controls="ask-body">One quick question <span>Answer</span></button>
    <div class="ask__body" id="ask-body">
      <div class="ask__head"><h2 tabindex="-1">One quick question</h2><button class="ask__close" type="button" aria-label="Close the question"><i class="ph ph-x" aria-hidden="true"></i></button></div>
      <form data-step="1">
        <fieldset><legend>Help us understand who finds this useful. What best describes you today?</legend>${radios}</fieldset>
        <p class="error" role="alert" hidden></p>
        <div class="actions"><button class="btn" type="submit">Send answer</button></div>
        <p class="ask__note">Optional. Nothing on this page depends on it. Draft wording: what is kept, and for how long, will be set after the ethics and privacy reviews. <a href="about.html#reader-data">What happens to your answers</a></p>
      </form>
      <form data-step="2" hidden>
        <p class="done" tabindex="-1">Thank you. Two more, if you have a minute.</p>
        <fieldset><legend>What did this publication do for you?</legend>${ticks("did", ["It was new to me", "It confirms what we already do", "It raises a concern", "It is not relevant to my work"])}</fieldset>
        <fieldset><legend>How do you expect to use it?</legend>${ticks("use", ["Share it with colleagues", "Inform a decision", "Change a procedure or program", "Inform a policy or guideline", "Teach or train with it", "No plans yet"])}</fieldset>
        <div class="actions"><button class="btn" type="submit">Send</button><button class="btn btn--link" type="button" data-next>Skip</button></div>
      </form>
      <div data-step="3" hidden>
        <p class="done" tabindex="-1">Thank you. (Prototype: nothing was saved.)</p>
        <p>Could a researcher email you later to ask whether you used it?</p>
        <div class="actions"><button class="btn btn--plain" type="button" data-follow>Join the follow-up group</button></div>
      </div>
      <form data-step="4" hidden novalidate>
        <p>A researcher would email you three to six months from now. Your address is kept apart from the answers you just gave.</p>
        <div class="field"><label for="ask-email">Email address</label><input id="ask-email" type="email" autocomplete="email" inputmode="email" aria-describedby="ask-err"></div>
        <label class="check"><input type="checkbox" id="ask-consent">I agree to be emailed about this publication by the Faculty of Health, Community and Education. I can withdraw at any time.</label>
        <p class="error" id="ask-err" hidden></p>
        <div class="actions"><button class="btn" type="submit">Join</button></div>
        <p class="ask__note">Draft wording. Whether this is one email or two is not decided yet. The follow-up needs a decision from the research ethics board and a privacy review before it can be used.</p>
      </form>
      <p class="done" data-step="5" tabindex="-1" hidden>You would hear from a researcher in three to six months. (Prototype: no address was saved.)</p>
    </div>
    <p class="vh" role="status">A one-question survey for readers has been added at the end of the page. It is optional.</p>
  </aside>`);
  const el = $("[data-ask]"), bar = $(".ask__bar", el);
  const step = (n) => { $$("[data-step]", el).forEach((x) => (x.hidden = x.dataset.step !== String(n))); const d = $(`[data-step="${n}"]`, el); const say = d.matches(".done") ? d : $(".done", d); if (say && el.contains(document.activeElement)) say.focus(); };
  const close = () => { el.hidden = true; document.documentElement.classList.remove("has-ask"); };
  document.documentElement.classList.add("has-ask");
  bar.addEventListener("click", () => { el.classList.add("is-open"); bar.setAttribute("aria-expanded", "true"); $(".ask__head h2", el).focus(); });
  $(".ask__close", el).addEventListener("click", close);
  el.addEventListener("change", (e) => { if (e.target.name === "role") $('[data-step="1"] .error', el).hidden = true; });
  $("[data-next]", el).addEventListener("click", () => step(3));
  $("[data-follow]", el).addEventListener("click", () => { step(4); $("#ask-email").focus(); });
  el.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
  $('[data-step="1"]', el).addEventListener("submit", (e) => { e.preventDefault(); if ($('input[name="role"]:checked', el)) return step(2);
    // Nothing chosen: say so. Closing without a word looked as if the answer had been lost.
    const err = $('[data-step="1"] .error', el); err.hidden = false; err.textContent = "Choose one, or close this question with the × at the top."; $('input[name="role"]', el).focus(); });
  $('[data-step="2"]', el).addEventListener("submit", (e) => { e.preventDefault(); step(3); });
  $('[data-step="4"]', el).addEventListener("submit", (e) => {
    e.preventDefault();
    const email = $("#ask-email"), err = $("#ask-err"), bad = (m, f) => { err.hidden = false; err.textContent = m; f.focus(); };
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.value.trim())) return bad("Enter an email address, for example name@example.org.", email);
    if (!$("#ask-consent").checked) return bad("Tick the box to agree, or close this question with the × at the top.", $("#ask-consent"));
    step(5);
  });
}

// Minimal ISO-18004 QR code SVG generator (Byte mode, ECC Level L, Versions 1-6: up to 134 UTF-8 bytes) for printed summaries.
function qrSvg(text) {
  const bytes = [...new TextEncoder().encode(text)];
  const V = [[1, 19, 7, 1, []], [2, 34, 10, 1, [6, 18]], [3, 55, 15, 1, [6, 22]], [4, 80, 20, 1, [6, 26]], [5, 108, 26, 1, [6, 30]], [6, 136, 18, 2, [6, 34]]];
  const cfg = V.find(([, cap]) => bytes.length + 2 <= cap);
  if (!cfg) return "";
  const [ver, cap, ecLen, blocks, align] = cfg, size = ver * 4 + 17;
  const bits = [], push = (v, n) => { for (let i = n - 1; i >= 0; i--) bits.push((v >> i) & 1); };
  push(4, 4); push(bytes.length, 8);
  for (const b of bytes) push(b, 8);
  push(0, Math.min(4, cap * 8 - bits.length));
  while (bits.length % 8) bits.push(0);
  const data = [];
  for (let i = 0; i < bits.length; i += 8) data.push(bits.slice(i, i + 8).reduce((a, b) => (a << 1) | b, 0));
  for (let i = 0; data.length < cap; i++) data.push(i % 2 ? 0x11 : 0xec);
  const gfMul = (a, b) => { let r = 0; for (let i = 0; i < 8; i++) { if (b & 1) r ^= a; const hi = a & 0x80; a = (a << 1) & 0xff; if (hi) a ^= 0x1d; b >>= 1; } return r; };
  let gen = [1], root = 1;
  for (let i = 0; i < ecLen; i++) {
    const next = new Array(gen.length + 1).fill(0);
    for (let j = 0; j < gen.length; j++) { next[j] ^= gen[j]; next[j + 1] ^= gfMul(gen[j], root); }
    gen = next; root = gfMul(root, 2);
  }
  const rs = (blk) => {
    const rem = new Array(ecLen).fill(0);
    for (const b of blk) { const f = b ^ rem.shift(); rem.push(0); for (let i = 0; i < ecLen; i++) rem[i] ^= gfMul(gen[i + 1], f); }
    return rem;
  };
  const bSize = cap / blocks, dBlocks = [], eBlocks = [];
  for (let i = 0; i < blocks; i++) { const blk = data.slice(i * bSize, (i + 1) * bSize); dBlocks.push(blk); eBlocks.push(rs(blk)); }
  const cw = [];
  for (let i = 0; i < bSize; i++) for (const b of dBlocks) cw.push(b[i]);
  for (let i = 0; i < ecLen; i++) for (const b of eBlocks) cw.push(b[i]);
  const m = Array.from({ length: size }, () => Array(size).fill(0));
  const f = Array.from({ length: size }, () => Array(size).fill(false));
  const set = (r, c, v) => { if (r >= 0 && r < size && c >= 0 && c < size) { m[r][c] = v ? 1 : 0; f[r][c] = true; } };
  const finder = (r0, c0) => {
    for (let dr = -1; dr <= 7; dr++) for (let dc = -1; dc <= 7; dc++) {
      const inB = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
      set(r0 + dr, c0 + dc, inB && Math.max(Math.abs(dr - 3), Math.abs(dc - 3)) !== 2);
    }
  };
  finder(0, 0); finder(0, size - 7); finder(size - 7, 0);
  for (let i = 8; i < size - 8; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  for (const r of align) for (const c of align) {
    if (f[r][c]) continue;
    for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) set(r + dr, c + dc, Math.max(Math.abs(dr), Math.abs(dc)) !== 1);
  }
  for (let i = 0; i < 9; i++) { if (i !== 6) { set(8, i, 0); set(i, 8, 0); } }
  for (let i = 0; i < 8; i++) { set(8, size - 1 - i, 0); set(size - 1 - i, 8, 0); }
  set(size - 8, 8, 1);
  let bi = 0;
  for (let col = size - 1; col >= 1; col -= 2) {
    if (col === 6) col = 5;
    const up = ((col + 1) >> 1) % 2 === 0;
    for (let i = 0; i < size; i++) {
      const r = up ? size - 1 - i : i;
      for (const c of [col, col - 1]) {
        if (f[r][c]) continue;
        const bit = bi < cw.length * 8 ? (cw[bi >> 3] >> (7 - (bi & 7))) & 1 : 0;
        bi++;
        m[r][c] = bit ^ ((r + c) % 2 === 0 ? 1 : 0);
      }
    }
  }
  const fmt = 0x77c4; // ECC L (01) + Mask 0 (000)
  for (let i = 0; i < 15; i++) {
    const bit = (fmt >> i) & 1;
    if (i < 6) m[i][8] = bit; else if (i < 8) m[i + 1][8] = bit; else if (i === 8) m[8][7] = bit; else m[8][14 - i] = bit;
    if (i < 8) m[8][size - 1 - i] = bit; else m[size - 15 + i][8] = bit;
  }
  let d = "";
  for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) if (m[r][c]) d += `M${c + 2} ${r + 2}h1v1h-1z`;
  const box = size + 4;
  return `<svg class="print-qr" viewBox="0 0 ${box} ${box}" role="img" aria-label="QR code to open this publication online"><rect width="${box}" height="${box}" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
}

chrome(); initSpokes(); simpleForms();
$$("[data-pubs]").forEach((el) => (el.innerHTML = ITEMS.slice(0, +el.dataset.pubs || ITEMS.length).map((i) => pub(i)).join("")));
