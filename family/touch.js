/* Touch on the wall (since Dec 12, 2026). The wall Pi has a touch frame; everything here is look-only, nothing is written anywhere.
   - Calendar: tap a day (the family grid or a Bloom Works day) for that day, large; tap an event in it for its details.
   - Photos (of yore, Po in Dublin, the precious-days album): tap for full screen; swipe, or tap the left or right edge, for the next one.
   - Weather: tap the current conditions or the forecast for the next 12 hours and the rain radar.
   - Now playing (or the music button the scheduler page shows): opens the wall Panharmonicon, only when the Pi's switcher answers.
   - Advent (almanac.js): today's doors wait for a tap until 4pm; tap an earlier day's small door to see that day again.
   An overlay closes on a tap outside it, or by itself a minute after the last touch. While one is open, <html data-ovl> tells the
   scheduler page (../index.html) that swipes belong to the overlay, not to switching boards.
   Privacy: the overlays show only what the board already shows, bigger. Places, descriptions and attendees aren't in the board's
   data and never will be (guests can tap the wall), so an event's details are its title, day, time and calendar.
   Without a touch screen (the DAKboard fallback, a Mac) none of this runs. ?touch=1 turns it on for previews. */
(() => {
  const Q = new URLSearchParams(location.search);
  if (!(navigator.maxTouchPoints > 0 || Q.has("touch"))) return;
  document.documentElement.classList.add("touch");
  const css = document.createElement("style");
  css.textContent = `
html.touch { -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; touch-action: none; }
html.touch #grid .cell[data-date], html.touch #work [data-date], html.touch #past, html.touch #photo, html.touch #now, html.touch #fc { cursor: pointer; }
.tov { position: fixed; left: 0; top: 0; right: 0; bottom: 0; z-index: 900; display: flex; flex-direction: column; align-items: center; justify-content: center;
  background: rgba(4, 8, 16, .78); opacity: 0; transition: opacity .25s; font-family: var(--body); color: var(--fg); }
.tov.on { opacity: 1; }
.tovbox { width: 900px; max-height: 1640px; overflow: hidden; padding: 44px 48px 40px; border-radius: 22px; background: var(--panel, #141b2b);
  box-shadow: 0 0 0 1px rgba(255, 255, 255, .12), 0 24px 70px rgba(0, 0, 0, .6); }
.tovcue { margin-top: 22px; font-size: 20px; color: rgba(255, 255, 255, .55); letter-spacing: .02em; }
.tovh { font-family: var(--display); font-size: 58px; line-height: 1.05; margin: 0 0 6px; }
.tovs { font-size: 24px; color: var(--muted); margin-bottom: 26px; }
.tovsec { font-family: var(--mono); font-size: 19px; letter-spacing: .16em; text-transform: uppercase; color: var(--muted); margin: 26px 0 8px; }
.tev { display: flex; align-items: center; gap: 22px; min-height: 84px; padding: 10px 18px; margin: 0 -18px; border-radius: 14px; font-size: 32px; line-height: 1.2; }
.tev + .tev { border-top: 1px solid rgba(255, 255, 255, .08); }
.tev .tm { flex: 0 0 170px; font-variant-numeric: tabular-nums; color: var(--muted); font-size: 28px; }
.tev .ti { flex: 1 1 0; min-width: 0; overflow-wrap: break-word; }
.tev .ti i { display: block; font-style: normal; font-size: 22px; color: var(--muted); margin-top: 2px; }
.tev .who { flex: 0 0 auto; font-size: 21px; padding: 6px 14px; border-radius: 99px; color: #0b0f18; background: var(--c, #999); }
.tevx { font-size: 30px; color: var(--muted); padding: 30px 0; }
.tdet { font-size: 34px; line-height: 1.5; }
.tdet b { color: var(--fg); font-weight: 600; }
.tdet .who { display: inline-block; font-size: 24px; padding: 6px 16px; border-radius: 99px; color: #0b0f18; background: var(--c, #999); margin-top: 18px; }
.tbtn { display: inline-flex; align-items: center; justify-content: center; min-height: 80px; min-width: 260px; margin-top: 34px; padding: 0 34px; border-radius: 99px;
  font-size: 28px; color: var(--fg); background: rgba(255, 255, 255, .1); box-shadow: inset 0 0 0 1px rgba(255, 255, 255, .2); }
.tov.full { background: #000; }
.pv { position: absolute; left: 0; top: 0; right: 0; bottom: 0; }
.pv img { position: absolute; left: 0; top: 0; width: 100%; height: 100%; object-fit: contain; opacity: 0; transition: opacity .3s; }
.pv img.on { opacity: 1; }
.pvcap { position: absolute; left: 0; right: 0; bottom: 0; padding: 120px 48px 64px; background: linear-gradient(rgba(0, 0, 0, 0), rgba(0, 0, 0, .75));
  font-size: 34px; color: #fff; text-align: center; }
.pvcap b { font-family: var(--display); font-size: 52px; font-weight: 400; margin-right: 18px; }
.pvcap small { display: block; margin-top: 12px; font-size: 20px; color: rgba(255, 255, 255, .6); }
.pvn { position: absolute; top: 36px; left: 0; right: 0; text-align: center; font-family: var(--mono); font-size: 22px; letter-spacing: .14em; color: rgba(255, 255, 255, .7); }
.pvl, .pvr { position: absolute; top: 50%; width: 84px; height: 84px; margin-top: -42px; border-radius: 50%; display: flex; align-items: center; justify-content: center;
  font-size: 56px; line-height: 1; color: rgba(255, 255, 255, .75); background: rgba(0, 0, 0, .35); }
.pvl { left: 28px; } .pvr { right: 28px; }
.twx { display: grid; grid-template-columns: repeat(6, 1fr); gap: 16px 8px; text-align: center; margin-bottom: 30px; }
.twx > div { padding: 10px 0; border-radius: 12px; background: rgba(255, 255, 255, .04); }
.twx .h { font-size: 22px; color: var(--muted); }
.twx svg.wx { width: 58px; height: 58px; margin: 6px auto; display: block; }
.twx .t { font-size: 34px; font-weight: 600; }
.twx .p { font-size: 20px; color: #8fc4ff; min-height: 24px; }
.trad { position: relative; width: 804px; height: 560px; overflow: hidden; border-radius: 14px; background: #0c1018; }
.trad img { position: absolute; width: 256px; height: 256px; }
.trad .me { position: absolute; width: 18px; height: 18px; margin: -9px 0 0 -9px; border-radius: 50%; background: #ffd25e; box-shadow: 0 0 0 4px rgba(0, 0, 0, .6); z-index: 3; }
.tradc { font-size: 18px; color: var(--muted); margin-top: 10px; }
.twtx p { font-size: 30px; line-height: 1.45; margin: 0 0 16px; }
.twtx b { display: block; font-family: var(--mono); font-size: 19px; letter-spacing: .12em; text-transform: uppercase; color: var(--amber); font-weight: 500; margin-bottom: 2px; }
`;
  document.head.appendChild(css);

  /* ---------- the overlay ---------- */
  let ov = null, ovTimer = 0, last = 0, swallow = 0;
  // The click that follows a tap already handled from the touch goes nowhere (it would land on whatever is under the closed overlay).
  document.addEventListener("click", e => { if (Date.now() - swallow < 400) { e.stopPropagation(); e.preventDefault(); } }, true);
  const IDLE = 60000;
  ["touchstart", "click"].forEach(t => document.addEventListener(t, () => { last = Date.now(); }, true));
  function open(html, full) {
    close();
    ov = document.createElement("div"); ov.className = "tov" + (full ? " full" : "");
    ov.innerHTML = full ? html : `<div class="tovbox">${html}</div><div class="tovcue">Tap outside to close · it closes by itself after a minute</div>`;
    // A tap anywhere outside the box closes it, on every side (the cue line under the box counts as outside).
    // Taps are read from the touch itself as well as the click, so a finger that jittered a little on the frame still counts.
    ov._tap = (x, y, target) => {
      if (!target.closest || !target.closest(".tovbox")) { close(); return true; }
      const g = target.closest(".tev, #tback, .tgo"); if (g && g._go) { g._go(); return true; }   // an event row, or back to the day
      return false;
    };
    let ts = null;
    ov.addEventListener("touchstart", e => { const t = e.touches[0]; ts = e.touches.length === 1 && t ? { x: t.clientX, y: t.clientY, t: Date.now() } : null; }, { passive: true });
    ov.addEventListener("touchend", e => {
      const t = e.changedTouches[0], s0 = ts; ts = null; if (!s0 || !t) return;
      if (Math.hypot(t.clientX - s0.x, t.clientY - s0.y) > 40 || Date.now() - s0.t > 700) return;
      const me = ov; if (me._tap(t.clientX, t.clientY, document.elementFromPoint(t.clientX, t.clientY) || e.target)) swallow = Date.now();
    }, { passive: true });
    ov.addEventListener("click", e => { if (Date.now() - swallow < 400 || wasSwipe()) return; ov && ov._tap(e.clientX, e.clientY, e.target); });
    document.body.appendChild(ov); document.documentElement.dataset.ovl = "1";
    try { if (parent !== window && parent.wallOverlay) parent.wallOverlay(true); } catch (e) {}   // the music button hides at once
    last = Date.now(); clearInterval(ovTimer); ovTimer = setInterval(() => { if (Date.now() - last > IDLE) close(); }, 2000);
    requestAnimationFrame(() => requestAnimationFrame(() => ov && ov.classList.add("on")));
    return ov;
  }
  function close() {
    if (!ov) return;
    if (ov._close) ov._close();
    ov.remove(); ov = null; delete document.documentElement.dataset.ovl; clearInterval(ovTimer);
    try { if (parent !== window && parent.wallOverlay) setTimeout(() => parent.wallOverlay(false), 450); } catch (e) {}   // back after the tap's click has passed
  }
  window.touchClose = close;   // the scheduler page calls this when it returns to the schedule
  // A finger that moved isn't a tap. (The scheduler page also eats those clicks; this covers the board opened on its own.)
  let tStart = null, movedAt = 0;
  document.addEventListener("touchstart", e => { const t = e.touches[0]; tStart = t ? { x: t.clientX, y: t.clientY } : null; }, { passive: true, capture: true });
  document.addEventListener("touchmove", e => { const t = e.touches[0]; if (tStart && t && Math.hypot(t.clientX - tStart.x, t.clientY - tStart.y) > 18) movedAt = Date.now(); }, { passive: true, capture: true });
  const wasSwipe = () => Date.now() - movedAt < 600;

  const longDate = iso => new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(iso + "T12:00:00Z"));
  const rel = iso => { const t = isoToday(); return iso === t ? "Today" : iso === isoAdd(t, 1) ? "Tomorrow" : iso === isoAdd(t, -1) ? "Yesterday" : ""; };

  /* ---------- calendar ---------- */
  const CALS = () => ({ morgan: [T("cal.legendMorgan", "Morgan"), CAL.morgan], corey: [T("cal.legendCorey", "Corey"), CAL.corey], family: [T("cal.legendFamily", "Griffano"), CAL.family], holiday: ["Holiday", CAL.holiday], work: [T("labels.work", "Bloom Works"), "var(--muted)"] });
  function dayItems(iso) {
    const items = [];
    const grid = ((typeof DATA !== "undefined" && DATA && DATA.grid) || []).filter(e => e.date === iso)
      .sort((a, b) => (a.time ? 1 : 0) - (b.time ? 1 : 0) || String(a.time).localeCompare(String(b.time)));
    grid.forEach(e => items.push({ title: e.title, start: e.time, cal: e.cal }));
    const w = ((typeof DATA !== "undefined" && DATA && DATA.work) || []).find(d => d.date === iso);
    ((w && w.events) || []).forEach(e => items.push({ title: e.title, start: e.allDay ? null : e.start, end: e.allDay ? null : e.end, cal: "work" }));
    const O = typeof DATA !== "undefined" && DATA && DATA.out;
    ((O && O.events) || []).filter(e => e.date === iso).forEach(e => items.push({ title: e.title, start: e.time || null, place: e.place || "", cal: "out" }));
    return items;
  }
  function dayView(iso) {
    const items = dayItems(iso), C = CALS(), r = rel(iso);
    const row = (e, i) => { const c = C[e.cal] || [T("labels.events", "Around Northampton"), "var(--muted)"];
      return `<div class="tev" data-i="${i}"><span class="tm">${e.start ? t12(e.start) + (e.end ? "–" + t12(e.end) : "") : esc(T("cal.allDay", "all day"))}</span><span class="ti">${esc(e.title)}${e.place ? `<i>${esc(e.place)}</i>` : ""}</span><span class="who" style="--c:${c[1]}">${esc(c[0])}</span></div>`; };
    const sec = (label, list) => list.length ? (label ? `<div class="tovsec">${esc(label)}</div>` : "") + list.map(x => row(x, items.indexOf(x))).join("") : "";
    const fam = items.filter(e => e.cal !== "work" && e.cal !== "out"), work = items.filter(e => e.cal === "work"), out = items.filter(e => e.cal === "out");
    const o = open(`<div class="tovh">${esc(longDate(iso))}</div><div class="tovs">${esc(r)}</div>` +
      (items.length ? sec("", fam) + sec(T("labels.work", "Bloom Works"), work) + sec(T("labels.events", "Around Northampton"), out) : `<div class="tevx">${esc(T("cal.free", "Nothing scheduled"))}</div>`));
    o.querySelectorAll(".tev").forEach(el => { el._go = () => eventView(iso, items[+el.dataset.i]); el.addEventListener("click", el._go); });
  }
  function eventView(iso, e) {
    if (!e) return;
    const c = CALS()[e.cal] || [T("labels.events", "Around Northampton"), "var(--muted)"];
    const o = open(`<div class="tovh">${esc(e.title)}</div><div class="tdet"><div><b>${esc(longDate(iso))}</b>${rel(iso) ? " · " + esc(rel(iso)) : ""}</div>
      <div>${e.start ? t12(e.start) + (e.end ? " to " + t12(e.end) : "") : esc(T("cal.allDay", "all day"))}</div>${e.place ? `<div>${esc(e.place)}</div>` : ""}
      <div class="who" style="--c:${c[1]}">${esc(c[0])}</div></div><div class="tbtn" id="tback">‹ The whole day</div>`);
    const tb = o.querySelector("#tback"); tb._go = () => dayView(iso); tb.addEventListener("click", tb._go);
  }
  document.addEventListener("click", e => {
    if (ov || wasSwipe() || !e.target.closest) return;
    const d = e.target.closest("#grid .cell[data-date], #work [data-date]");
    if (d) { dayView(d.dataset.date); return; }
    if (e.target.closest("#past")) { pastView(); return; }
    if (e.target.closest("#photo")) { poView(); return; }
    const fd = e.target.closest("#fc .d[data-date]");
    if (fd) { wxDay(fd.dataset.date); return; }
    if (e.target.closest("#now, #fc")) { wxView(); return; }
    const np = e.target.closest("#almbody");
    if (np && np.dataset.card === "music") goMusic();
  });

  /* ---------- the Bloom Works list scrolls by finger, and goes back to today a minute after the last touch ---------- */
  (() => {
    let s = null, home = 0, raf = 0;
    const box = () => document.querySelector("#work .wdays");
    const to = y => { const w = box(); if (w) { w.scrollTop = y; workMore(); } };
    document.addEventListener("touchstart", e => {
      cancelAnimationFrame(raf); s = null;
      if (ov || e.touches.length !== 1 || !e.target.closest || !e.target.closest("#work") || !box()) return;
      const y = e.touches[0].clientY; s = { y, top: box().scrollTop, ly: y, lt: Date.now(), v: 0 };
    }, { passive: true });
    document.addEventListener("touchmove", e => {
      if (!s) return; const y = e.touches[0].clientY, n = Date.now();
      if (n > s.lt) { s.v = .6 * s.v + .4 * (s.ly - y) / (n - s.lt); s.ly = y; s.lt = n; }
      to(s.top + s.y - y);
    }, { passive: true });
    const end = () => {
      if (!s) return; let v = Date.now() - s.lt > 80 ? 0 : s.v, last = performance.now(); s = null;
      const glide = t => { const d = t - last; last = t; v *= Math.pow(.996, d); if (Math.abs(v) < .03 || !box()) return; to(box().scrollTop + v * d); raf = requestAnimationFrame(glide); };
      raf = requestAnimationFrame(glide);
      clearTimeout(home); home = setTimeout(() => { const w = box(); if (w) w.scrollTo({ top: 0, behavior: "smooth" }); setTimeout(workMore, 900); }, 60000);
    };
    document.addEventListener("touchend", end, { passive: true }); document.addEventListener("touchcancel", end, { passive: true });
  })();

  /* ---------- photos ---------- */
  function photoView(list, i, capOf, title) {
    if (!list || !list.length) return;
    const o = open(`<div class="pv"><div class="pvn"></div><div class="pvcap"></div><div class="pvl">‹</div><div class="pvr">›</div></div>`, true);
    const pv = o.querySelector(".pv"); let cur = null, n = ((i % list.length) + list.length) % list.length, seq = 0;
    async function go(k) {
      n = ((k % list.length) + list.length) % list.length; const my = ++seq, p = list[n];
      o.querySelector(".pvn").textContent = `${title ? title.toUpperCase() + " · " : ""}${n + 1} / ${list.length}`;
      let url; try { url = p.src || URL.createObjectURL(new Blob([await unlock(PHOTO_DIR + p.file, true)], { type: "image/jpeg" })); } catch (e) { return; }
      if (my !== seq || !ov) { if (!p.src) URL.revokeObjectURL(url); return; }
      const img = new Image(); img.alt = ""; img.src = url; await img.decode().catch(() => {});
      if (my !== seq || !ov) { if (!p.src) URL.revokeObjectURL(url); return; }
      pv.insertBefore(img, pv.firstChild); requestAnimationFrame(() => img.classList.add("on"));
      const old = cur; cur = img; if (old) { old.classList.remove("on"); setTimeout(() => { if (old.src.startsWith("blob:")) URL.revokeObjectURL(old.src); old.remove(); }, 400); }
      o.querySelector(".pvcap").innerHTML = capOf(p) + `<small>Swipe for more · tap the middle to close</small>`;
    }
    o._close = () => { seq++; pv.querySelectorAll("img").forEach(x => { if (x.src.startsWith("blob:")) URL.revokeObjectURL(x.src); }); };
    let s = null;
    o.addEventListener("touchstart", e => { const t = e.touches[0]; s = t && { x: t.clientX, y: t.clientY, t: Date.now() }; }, { passive: true });
    o.addEventListener("touchend", e => {
      if (!s) return; const t = e.changedTouches[0], dx = t.clientX - s.x, dy = t.clientY - s.y; s = null;
      if (Math.abs(dx) > 80 && Math.abs(dx) > 1.3 * Math.abs(dy)) go(n + (dx < 0 ? 1 : -1));
    }, { passive: true });
    // Tap: the arrows step; above or below the picture closes; on the picture, the left or right edge steps and the middle closes.
    o._tap = (cx, cy, target) => {
      if (target.closest && target.closest(".pvl")) { go(n - 1); return true; }
      if (target.closest && target.closest(".pvr")) { go(n + 1); return true; }
      let top = 0, bot = innerHeight;
      if (cur && cur.naturalWidth) { const r = Math.min(innerWidth / cur.naturalWidth, innerHeight / cur.naturalHeight), h = cur.naturalHeight * r; top = (innerHeight - h) / 2; bot = top + h; }
      const x = cx / innerWidth;
      if (cy < top || cy > bot) close(); else if (x < .22) go(n - 1); else if (x > .78) go(n + 1); else close();
      return true;
    };
    go(n);
  }
  function pastView() {
    if (typeof PAST === "undefined" || !PAST.length) return;
    photoView(PAST, pastNext - 1, p => `<b>${esc(p.year)}</b>${esc([p.where, p.ago].filter(Boolean).join(" · "))}`, $("pastmonth") ? $("pastmonth").textContent + " " + ($("yoresfx") ? $("yoresfx").textContent : "") : "");
  }
  function poView() {
    if (typeof SETS === "undefined") return;
    const mode = $("po").dataset.mode, list = SETS[mode]; if (!list) return;
    const title = mode === "dublin" ? ($("poh") ? $("poh").textContent : "") : "Those precious days";
    photoView(list, idx[mode] || 0, p => p.date ? `<b>${esc(p.date)}</b>` : "", title);
  }

  /* ---------- weather: the next 12 hours, and the rain radar (RainViewer over Esri's dark grey map), at the public spot (Leeds post office) ---------- */
  async function wxView() {
    const o = open(`<div class="tovh">The next 12 hours</div><div class="tovs">${esc(T("wx.place", "Leeds"))}</div><div class="twx" id="twx"><div class="h" style="grid-column:1/-1">Loading…</div></div>
      <div class="tradc">Hourly forecast: Open-Meteo</div><div class="tovsec">Rain radar</div><div class="trad" id="trad"></div><div class="tradc" id="tradc"></div>`);
    try {
      const u = `https://api.open-meteo.com/v1/forecast?latitude=${HOME.lat}&longitude=${HOME.lon}&hourly=temperature_2m,precipitation_probability,weather_code&temperature_unit=fahrenheit&timezone=${encodeURIComponent(TZ)}&forecast_hours=13`;
      const w = await (await fetch(u)).json(), h = w.hourly; if (!ov || ov !== o) return;
      o.querySelector("#twx").innerHTML = h.time.slice(1, 13).map((t, i) => { const p = h.precipitation_probability[i + 1];
        return `<div><div class="h">${t12(t.slice(11, 16)).replace(":00", "")}</div>${icon(h.weather_code[i + 1])}<div class="t num">${Math.round(h.temperature_2m[i + 1])}°</div><div class="p num">${p >= 10 ? p + "%" : ""}</div></div>`; }).join("");
    } catch (e) { const x = o.querySelector("#twx"); if (x) x.innerHTML = `<div class="h" style="grid-column:1/-1">The hourly forecast isn't available right now.</div>`; }
    try {
      const m = await (await fetch("https://api.rainviewer.com/public/weather-maps.json")).json(); if (!ov || ov !== o) return;
      const fr = m.radar && m.radar.past && m.radar.past[m.radar.past.length - 1]; if (!fr) throw new Error("no radar");
      const Z = 7, n = 2 ** Z, lat = HOME.lat * Math.PI / 180;
      const fx = (HOME.lon + 180) / 360 * n, fy = (1 - Math.log(Math.tan(lat) + 1 / Math.cos(lat)) / Math.PI) / 2 * n;
      const box = o.querySelector("#trad"), W = 804, H = 560, ox = W / 2 - fx * 256, oy = H / 2 - fy * 256;
      let html = "";
      for (let x = Math.floor(fx) - 2; x <= Math.floor(fx) + 2; x++) for (let y = Math.floor(fy) - 2; y <= Math.floor(fy) + 2; y++) {
        const l = Math.round(ox + x * 256), t = Math.round(oy + y * 256); if (l > W || t > H || l < -256 || t < -256) continue;
        html += `<img style="left:${l}px;top:${t}px" src="https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/${Z}/${y}/${x}" alt="">`;
        html += `<img style="left:${l}px;top:${t}px;opacity:.85" src="${m.host}${fr.path}/256/${Z}/${x}/${y}/2/1_1.png" alt="">`;
      }
      box.innerHTML = html + `<i class="me" style="left:${W / 2}px;top:${H / 2}px"></i>`;
      o.querySelector("#tradc").textContent = `As of ${new Date(fr.time * 1000).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: TZ }).toLowerCase()} · the dot is Leeds · radar RainViewer · map Esri, HERE, Garmin, © OpenStreetMap contributors`;
    } catch (e) { const x = o.querySelector("#tradc"); if (x) x.textContent = "The radar isn't available right now."; }
  }

  /* ---------- one day's weather (Morgan, Dec 21, 2026): tap a day in the forecast. The written forecast is the National
     Weather Service's own text for the public spot (Leeds post office; its Boston/Norton office); the hourly strip is
     Open-Meteo, like the rest of the board's numbers. Both are named on screen. (No separate high/low line: Open-Meteo's
     and the Weather Service's differ by a degree or two, and the text already gives them.) */
  const NWS = { at: 0, periods: null };
  async function nwsPeriods() {
    if (NWS.periods && Date.now() - NWS.at < 30 * 60e3) return NWS.periods;
    const r = await fetch("https://api.weather.gov/gridpoints/BOX/16,91/forecast", { headers: { Accept: "application/geo+json" } });   // = /points/42.355,-72.703
    if (!r.ok) throw new Error("nws " + r.status);
    const j = await r.json(); NWS.periods = (j.properties && j.properties.periods) || []; NWS.at = Date.now(); return NWS.periods;
  }
  async function wxDay(iso) {
    const r = rel(iso);
    const o = open(`<div class="tovh">${esc(longDate(iso))}</div><div class="tovs">${esc([r, T("wx.place", "Leeds")].filter(Boolean).join(" · "))}</div>
      <div class="tovsec">Forecast</div><div class="twtx" id="twtx"><p>Loading…</p></div>
      <div class="tovsec">Through the day</div><div class="twx" id="twx"></div>
      <div class="tradc" id="twsrc">Written forecast: National Weather Service (Boston/Norton office) · hourly temperatures: <span style="white-space:nowrap">Open-Meteo</span></div>
      <div class="tbtn tgo" id="twrad">Next 12 hours and rain radar ›</div>`);
    const rb = o.querySelector("#twrad"); rb._go = () => wxView(); rb.addEventListener("click", rb._go);
    try {
      const ps = (await nwsPeriods()).filter(p => String(p.startTime).slice(0, 10) === iso); if (!ov || ov !== o) return;
      o.querySelector("#twtx").innerHTML = ps.length ? ps.map(p => `<p><b>${esc(p.name)}</b> ${esc(p.detailedForecast || p.shortForecast || "")}</p>`).join("")
        : `<p>The Weather Service's written forecast doesn't reach this day yet.</p>`;
    } catch (e) { const x = o.querySelector("#twtx"); if (x && ov === o) x.innerHTML = `<p>The written forecast isn't available right now.</p>`; }
    try {
      const u = `https://api.open-meteo.com/v1/forecast?latitude=${HOME.lat}&longitude=${HOME.lon}&hourly=temperature_2m,precipitation_probability,weather_code&temperature_unit=fahrenheit&timezone=${encodeURIComponent(TZ)}&start_date=${iso}&end_date=${iso}`;
      const w = await (await fetch(u)).json(), h = w.hourly; if (!ov || ov !== o) return;
      const hrs = [6, 9, 12, 15, 18, 21];
      o.querySelector("#twx").innerHTML = hrs.map(k => { const pp = h.precipitation_probability[k];
        return `<div><div class="h">${t12(String(k).padStart(2, "0") + ":00").replace(":00", "")}</div>${icon(h.weather_code[k])}<div class="t num">${Math.round(h.temperature_2m[k])}°</div><div class="p num">${pp >= 10 ? pp + "%" : ""}</div></div>`; }).join("");
    } catch (e) { const x = o.querySelector("#twx"); if (x && ov === o) x.innerHTML = `<div class="h" style="grid-column:1/-1">The hourly forecast isn't available right now.</div>`; }
  }

  /* ---------- music: the wall Panharmonicon, through the Pi's own switcher (127.0.0.1:8777, nowhere else) ---------- */
  async function musicHere() {
    try { const c = new AbortController(), t = setTimeout(() => c.abort(), 1500); const r = await fetch("http://localhost:8777/ping", { signal: c.signal, cache: "no-store" }); clearTimeout(t); return r.ok; } catch (e) { return false; }
  }
  // Through the scheduler page when there is one: inside the wall page it just asks the wall to show the music (instant).
  async function goMusic() {
    try { if (parent !== window && parent.wallMusic) { parent.wallMusic(); return; } } catch (e) {}
    if (await musicHere()) top.location.href = "http://localhost:8777/music";
  }
  window.touchMusic = goMusic;
  // The now-playing card answers the touch itself, so a slightly moved tap (IR-frame jitter) still opens the music.
  let ms = null;
  document.addEventListener("touchstart", e => { const t = e.touches[0], c = !ov && e.target.closest && e.target.closest('#almbody[data-card="music"]'); ms = c && t && e.touches.length === 1 ? { x: t.clientX, y: t.clientY, t: Date.now() } : null; }, { passive: true, capture: true });
  document.addEventListener("touchend", e => {
    const t = e.changedTouches[0], s0 = ms; ms = null; if (!s0 || !t) return;
    if (Math.hypot(t.clientX - s0.x, t.clientY - s0.y) > 40 || Date.now() - s0.t > 900) return;
    swallow = Date.now(); goMusic();
  }, { passive: true, capture: true });
})();
