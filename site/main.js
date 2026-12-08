(() => {
  const D = window.SABHYA;
  const $ = (s) => document.querySelector(s);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch {} },
    del(k) { try { localStorage.removeItem(k); } catch {} },
  };

  // ---------- content ----------
  const billing = { pancake: "Headliner", gritloom: "Main stage", spacesweep: "Main stage", hackpack: "Special guest", keyboards: "Live set", duinominer: "Acoustic", anyclaude: "Closing act" };
  for (const p of D.projects) {
    const li = el("li");
    const head = el("div", "act-head");
    head.append(el("h4", null, p.title), el("span", "leader"), el("span", "billing", p.role || billing[p.id] || "Featuring"));
    const links = el("p", "links");
    for (const l of p.links) { const a = el("a", null, l.label); a.href = l.href; a.rel = "noopener"; links.append(a); }
    li.append(head, el("p", null, p.blurb), el("p", "tags", p.tags.join(" · ")), links);
    $("#acts").append(li);
  }
  for (const m of D.more) {
    const li = el("li");
    const a = el("a", null, m.title); a.href = m.href; a.rel = "noopener";
    li.append(el("small", null, m.tag), a, document.createTextNode(" — " + m.blurb));
    $("#late").append(li);
  }
  for (const t of D.profile.about) $("#about").append(el("p", null, t));
  $("#stack").textContent = "Regular order: " + D.profile.stack.join(", ") + ".";

  // ---------- the pass ----------
  function hash(s) { let h = 2166136261; for (const c of s) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
  function setGuest(name) {
    const n = (name || "").trim().slice(0, 28) || "Guest";
    $("#pass-name").textContent = n;
    $("#hello").textContent = n === "Guest" ? "guest" : n;
    const h = hash(n.toLowerCase());
    $("#pass-no").textContent = "No. " + String(h % 10000).padStart(4, "0");
    // barcode: bar widths from the name's hash
    let x = 0, bars = "", r = h || 1;
    while (x < 200) {
      r ^= r << 13; r ^= r >>> 17; r ^= r << 5; r >>>= 0;
      const w = 1 + (r % 4), gap = 1 + ((r >>> 4) % 3);
      if (x + w > 200) break;
      bars += `<rect x="${x}" y="0" width="${w}" height="40" fill="currentColor"/>`;
      x += w + gap;
    }
    $("#barcode").innerHTML = bars;
    document.title = n === "Guest" ? "sabhya.vip — you're on the list" : `sabhya.vip — ${n} is on the list`;
    return n;
  }
  $("#pass-date").textContent = new Date().toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });

  // tilt
  const pass = $("#pass"), wrap = $("#pass-wrap");
  function tilt(px, py) { // px, py in 0..1
    pass.style.setProperty("--ry", ((px - 0.5) * 26).toFixed(2) + "deg");
    pass.style.setProperty("--rx", ((0.5 - py) * 22).toFixed(2) + "deg");
    pass.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
    pass.style.setProperty("--my", (py * 100).toFixed(1) + "%");
  }
  if (!reduce) {
    wrap.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      const r = pass.getBoundingClientRect();
      pass.classList.add("live");
      tilt(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)));
    });
    wrap.addEventListener("pointerleave", () => { pass.classList.remove("live"); tilt(0.5, 0.5); });
    addEventListener("deviceorientation", (e) => {
      if (e.gamma == null) return;
      tilt(0.5 + Math.max(-30, Math.min(30, e.gamma)) / 60, 0.5 + Math.max(-30, Math.min(30, (e.beta || 45) - 45)) / 60);
    });
  }

  // ---------- the door ----------
  const cord = document.querySelector(".cord"), hook = document.querySelector(".hook");
  function animateRope(done) {
    // the right end unhooks and falls, swinging down beside the left post
    const from = { cx: 300, cy: 170, ex: 534, ey: 56 }, to = { cx: 120, cy: 190, ex: 70, ey: 188 };
    const t0 = performance.now(), dur = reduce ? 1 : 700;
    function frame(now) {
      let t = Math.min(1, (now - t0) / dur);
      const e = t < 1 ? 1 - Math.pow(1 - t, 3) * Math.cos(t * 6) : 1;  // a little overshoot
      const L = (a, b) => a + (b - a) * e;
      const ex = L(from.ex, to.ex), ey = L(from.ey, to.ey);
      cord.setAttribute("d", `M66 56 Q${L(from.cx, to.cx)} ${L(from.cy, to.cy)} ${ex} ${ey}`);
      hook.setAttribute("cx", ex); hook.setAttribute("cy", ey);
      if (t < 1) requestAnimationFrame(frame); else done();
    }
    requestAnimationFrame(frame);
  }
  function resetRope() { cord.setAttribute("d", "M66 56 Q300 170 534 56"); hook.setAttribute("cx", 534); hook.setAttribute("cy", 56); }

  function enter(name, instant) {
    const n = setGuest(name);
    store.set("vip-guest", n);
    const url = new URL(location.href);
    url.searchParams.set("guest", n);
    history.replaceState(null, "", url);
    const body = document.body;
    const finish = () => { body.classList.add("gone"); body.classList.remove("locked"); };
    if (instant || reduce) { body.classList.add("open"); finish(); return; }
    animateRope(() => {
      body.classList.add("open");
      body.classList.remove("locked");
      setTimeout(finish, 1300);
    });
  }

  $("#guest-form").addEventListener("submit", (e) => { e.preventDefault(); window.sa && sa("enter"); enter($("#guest-name").value); });
  $("#leave").addEventListener("click", () => {
    store.del("vip-guest");
    const url = new URL(location.href); url.searchParams.delete("guest"); history.replaceState(null, "", url);
    resetRope();
    document.body.classList.remove("open", "gone");
    document.body.classList.add("locked");
    scrollTo(0, 0);
    $("#guest-name").value = "";
    $("#guest-name").focus();
  });
  $("#share").addEventListener("click", async (e) => {
    const btn = e.currentTarget;
    window.sa && sa("share");
    try { await navigator.clipboard.writeText(location.href); btn.textContent = "Link copied"; }
    catch { btn.textContent = "Copy failed"; }
    setTimeout(() => (btn.textContent = "Copy my pass link"), 1800);
  });

  // someone with a pass link, or a returning guest, walks straight in
  const fromUrl = new URLSearchParams(location.search).get("guest");
  const known = fromUrl || store.get("vip-guest");
  if (known) { $("#guest-name").value = known; enter(known, true); }
  else { setGuest(""); $("#guest-name").focus({ preventScroll: true }); }
})();
