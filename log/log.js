/* KNPL-7 Sponsorship Log – one screen of team blocks; tap a team for its actions.
   Players log in with the last 4 digits of their WhatsApp number (checked on the server; numbers never reach this page).
   Owner-only: caution deposit (pay / attach receipt through the Team Desk, with the team's Team Desk code) and the list of sponsorships received.
   Team players: available sponsorships (price filter, brochure, rates poster) and their own team link with a ready WhatsApp message. */
(() => {
  const MULTI = "https://script.google.com/macros/s/AKfycbzIXS5l4ne_7SlZZnJcRdCENAayBASFSYH6sMzr0hBCto30iGjs1qUxXb6ykdfC1Ds/exec";
  const CD = "https://script.google.com/macros/s/AKfycbzhb0N02RyK_lLfsMxQCooY_BRN1MtGhnVCVc7Wn4w6RtdVdPc30k3QaJs4gzgSkEOF/exec";
  const FL = "https://script.google.com/macros/s/AKfycby1VzRbBVcU8t_I7YYQqL1E8Hskmt9ZgBZDSpMDOAwudSc0bIzQBlsmZ592Xzc_iSkgyQ/exec";
  const TDAPI = "https://script.google.com/macros/s/AKfycbxX7MQ9VkfZo7USkdxQzldaOVKIkE8hFiwe-xZsJl_ynAKcGBu8wRX6OmwMBTb22ARg/exec";   // Team Desk (deposit instalments + receipts)
  const JAPI = "https://knpl7-finance-api.sobhapremierleague2020.workers.dev/jerseyprop";
  const TARGET = 50000, DEPOSIT = 15000, RATE = 0.2, JERSEY_FEE = 4900;
  const BASE = location.origin + location.pathname.replace(/log\/?(index\.html)?$/, "");
  const POSTERS = { ml: BASE + "brochures/KNPL-7_Sponsorship_Rates_Malayalam.jpg", en: BASE + "brochures/KNPL-7_Sponsorship_Rates_English.jpg" };
  const BROCHURE = BASE + "brochures/KNPL-7_Sponsorship_Brochure_All_Categories.pdf";
  const CODES = ["DOC", "AYW", "SON", "MIM", "KLU", "KUY", "JOJ", "KOK", "KOP", "KOD", "MAM", "PAP", "GAG", "VAV", "GOK", "VOV"];   // same order as TEAMS
  const EVENT = (no, l) => BASE + "brochures/event/KNPL-7_Event_Brochure_" + CODES[no - 1] + "_" + (l === "ml" ? "Malayalam" : "English") + ".pdf";
  const PAY = { name: "ONE (Organization For Namboodiris Evolution)", bank: "Canara Bank · Pattikkad", acno: "120040460298", ifsc: "CNRB0007457", upi: "339980003460298@cnrb", upiName: "ONE ORGANIZATION FOR NAMBOODIRIS EVOLUT" };
  const CATS = { AM: ["Annadanam Mithra", "#7fc96b"], SD: ["Straight Drive", "#35c4b5"], FL: ["The Flick", "#f08a3c"], PB: ["Poster Boy", "#a98bff"], CD: ["Cover Drive", "#e9b949"] };
  const TEAMS = [["Devils Of Chitrakoot", "Balamurali E"], ["Ayodhya Warriors", "Deepu M"], ["Spartans Of Nalanda", "Dileep Mampally"], ["Mighty Mithilas", "Hareesh Govind"],
    ["Kalinga United", "Hareesh Kumar G N"], ["Kurukshetra Yodhas", "Hari Govind N"], ["Jaguars Of Jhansi", "Hari T R"], ["Knights Of Kanchi", "Haridas CMP"],
    ["Kombans Of Pataleeputhra", "Ivish Kumar"], ["Kaaliyanz Of Dwaraka", "Jithin Narayanan"], ["Madhura Mavericks", "Krishnadas M N"], ["Panchaala Panthers", "Midhun Panthavoor"],
    ["Gandhara Giants", "Nikhil S"], ["Vamos Vrindavan", "Praveen Kumar M"], ["Guardians Of Kamboja", "Sunil Narayanan"], ["Varahas Of Vijayanagara", "Umesh Krishna"]]
    .map((t, i) => ({ no: i + 1, name: t[0], owner: t[1], logo: "../assets/teams/t" + String(i + 1).padStart(2, "0") + ".png" }));

  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const inr = n => "₹" + Math.round(n).toLocaleString("en-IN");
  const norm = s => String(s || "").toUpperCase().replace(/[^A-Z]/g, "").replace(/H/g, "").replace(/D/g, "T");
  const PHOTO = id => "https://knplseason7.github.io/knpl7/auction/th/" + id + ".webp";
  const ls = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} } };
  const toast = m => { const t = $("#toast"); t.textContent = m; t.classList.add("on"); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove("on"), 2800); };
  const getJ = u => fetch(u + (u.includes("?") ? "&" : "?") + "t=" + Date.now()).then(r => r.json());
  const isPhone = () => /Android|iPhone|iPad/i.test(navigator.userAgent);
  const tdApi = async (fn, ...args) => {
    let r; try { r = await fetch(TDAPI, { method: "POST", body: JSON.stringify({ fn, args }), redirect: "follow" }); } catch (e) { throw new Error("Could not reach the KNPL server. Please check the internet and try again."); }
    const j = await r.json(); if (!j.ok) throw new Error(String(j.error || "Request failed.").split("\n")[0]); return j.result;
  };

  let D = null, PL = [], ME = null, OPEN = 0;

  /* ---------------- data ---------------- */
  async function loadPlayers() {
    try {
      const d = await getJ("https://knplseason7.github.io/knpl7/auction/k7squads.json");
      PL = d.teams.flatMap((t, i) => t.pl.map(x => ({ id: x[0], n: (d.p[x[0]] || {}).n || x[0], t: i + 1, r: x[1] })));
    } catch (e) {
      const d = await getJ(BASE + "hub/squads.json"); PL = d.pl.map(x => ({ id: x[0], n: x[1], t: x[2], r: x[3] }));
    }
  }
  async function loadData() {
    const [m, cd, fl, sp, jx] = await Promise.all([getJ(MULTI + "?action=all"), getJ(CD + "?action=status"), getJ(FL + "?action=status"),
      getJ(MULTI + "?action=splits").catch(() => ({ splits: [] })),
      fetch(JAPI, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ fn: "pubList" }) }).then(r => r.json()).catch(() => ({}))]);
    if (!m.ok || !cd.ok || !fl.ok) throw new Error("Could not read all categories.");
    const byCat = { AM: (m.cats.AM || {}).items || [], SD: (m.cats.SD || {}).items || [], FL: fl.items, PB: (m.cats.PB || {}).items || [], CD: cd.items };
    const H = {}; TEAMS.forEach(t => H[norm(t.name)] = { t, conf: 0, wait: 0, list: [] });
    H.COMMITTEE = { t: { name: "KNPL Committee", owner: "Committee head", logo: "../assets/knpl-logo.png", committee: true }, conf: 0, wait: 0, list: [] };
    let direct = 0; const J = {};
    const addJ = (team, amt, sponsor, paid) => { const k = norm(team); if (!H[k] || k === "COMMITTEE") return false; const o = J[k];
      if (!o || amt > o.amt || (amt === o.amt && paid && !o.paid)) J[k] = { amt, sponsor, paid: paid || !!(o && o.paid && o.amt >= amt) }; return true; };
    Object.keys(byCat).forEach(ck => byCat[ck].forEach(it => (it.sponsors || []).forEach(s => {
      const v = (s.qty || 1) * it.rate;
      if (/jersey/i.test(it.name) && addJ(s.jerseyTeam || s.team, it.rate, s.name, !!s.confirmed)) return;
      const h = H[norm(s.team)];
      if (!h) { direct += v; return; }
      h[s.confirmed ? "conf" : "wait"] += v;
      h.list.push({ who: s.name, what: it.name.replace(/^KNPL-7\s+|^KNPL\s+/i, "") + ((s.qty || 1) > 1 ? " × " + s.qty : ""), cat: ck, v, ok: !!s.confirmed });
    })));
    ((jx && jx.result && jx.result.list) || []).forEach(x => addJ(x.team, Number(x.amount) || 0, x.sponsor, false));
    Object.keys(J).forEach(k => { const v = Math.max(0, J[k].amt - JERSEY_FEE), h = H[k]; h[J[k].paid ? "conf" : "wait"] += v; h.jersey = J[k];
      h.list.push({ who: J[k].sponsor, what: "Team Jersey Sponsor · " + inr(J[k].amt) + " − " + inr(JERSEY_FEE) + " jersey cost", cat: "CD", v, ok: J[k].paid }); });
    (sp.splits || []).forEach(x => { const a = H[norm(x.from)], b = H[norm(x.to)]; if (!a || !b) return;
      a.conf -= x.amount; b.conf += x.amount;
      a.list.push({ who: x.item, what: "Credit moved to " + b.t.name, cat: "", v: -x.amount, ok: true });
      b.list.push({ who: x.item, what: "Credit moved from " + a.t.name, cat: "", v: x.amount, ok: true }); });
    const got = h => h.conf + h.wait;
    const ranked = TEAMS.map(t => H[norm(t.name)]).sort((a, b) => got(b) - got(a) || a.t.no - b.t.no);
    ranked.forEach((h, i) => h.rank = got(h) > 0 ? i + 1 : 0);
    return { H, J, direct, byCat, ranked, at: new Date() };
  }
  const hOf = no => D && D.H[norm(TEAMS[no - 1].name)];
  const gotOf = h => h.conf + h.wait;

  /* ---------------- main screen ---------------- */
  function bar(h, cls) { const g = gotOf(h), pc = Math.min(100, g / TARGET * 100), cp = Math.max(0, Math.min(pc, h.conf / TARGET * 100)); return `<div class="${cls}"><i style="width:${cp}%"></i><i class="w" style="width:${pc - cp}%"></i></div>`; }
  function tileHtml(h, i) {
    const g = gotOf(h), win = g >= TARGET, t = h.t, mine = ME && ME.t === t.no;
    const v = win ? `${inr(g)} 🏆` : g > 0 ? `${Math.floor(g / TARGET * 100)}%<small> · ${inr(TARGET - g)} to go</small>` : `<small style="display:inline;color:#cfd8ea">Let’s begin</small>`;
    return `<button class="tile${win ? " win" : ""}${mine ? " mine" : ""}" data-team="${t.no}" style="animation-delay:${i * 25}ms">
      ${h.rank ? `<span class="rk">#${h.rank}</span>` : ""}<span class="jy${h.jersey ? " on" : ""}" title="${h.jersey ? "Jersey sponsor: " + esc(h.jersey.sponsor) : "Jersey sponsor open"}">👕</span>
      <img src="${t.logo}" alt="" loading="lazy"><span class="n">${esc(t.name)}</span>${bar(h, "bar")}<span class="v">${v}</span></button>`;
  }
  function render() {
    if (!D) return;
    const all = TEAMS.map(t => D.H[norm(t.name)]), com = D.H.COMMITTEE;
    const total = all.reduce((a, h) => a + gotOf(h), 0) + gotOf(com) + D.direct, conf = all.reduce((a, h) => a + h.conf, 0) + com.conf + D.direct;
    const wins = all.filter(h => gotOf(h) >= TARGET).length, toGo = all.reduce((a, h) => a + Math.max(0, TARGET - gotOf(h)), 0), goal = TARGET * 16;
    $("#hero").innerHTML = `<div class="big"><b>${inr(total)}</b><span>raised together<span class="dk"> · ${all.filter(h => gotOf(h) > 0).length} of 16 teams on the board</span><span class="mo"> · ${wins}/16 at target 🏆 · ${inr(toGo)} to go</span></span>
        <div class="gbar"><i style="width:${Math.min(100, conf / goal * 100)}%"></i><i class="w" style="width:${Math.max(0, Math.min(100, (total - conf) / goal * 100))}%"></i></div></div>
      <div><b>${wins}<small style="font-size:.55em;color:#d3dbec"> / 16</small></b><span>teams at ₹50,000 🏆</span></div>
      <div><b>${inr(toGo)}</b><span>to go for all 16 teams</span></div>`;
    const jn = Object.keys(D.J).length;
    $("#tiles").innerHTML = D.ranked.map(tileHtml).join("") +
      `<button class="tile cm" data-team="C" style="animation-delay:${16 * 25}ms"><img src="../assets/knpl-logo.png" alt=""><span class="n">Committee head</span>${bar(com, "bar")}<span class="v">${inr(gotOf(com))}</span></button>
       <button class="tile jt" data-team="J" style="animation-delay:${17 * 25}ms"><span class="big">👕</span><span class="n">Jersey sponsors</span><span class="v">${jn}<small style="display:inline"> / 16</small></span></button>`;
    $("#upd").textContent = "Live · " + D.at.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
    if (OPEN && $("#panel").classList.contains("on") && VIEWS.length === 1) refreshTop();
  }
  $("#tiles").addEventListener("click", e => { const b = e.target.closest("[data-team]"); if (!b) return; const v = b.dataset.team; openPanel(v === "C" ? "C" : v === "J" ? "J" : +v); });

  /* ---------------- panel with stacked views ---------------- */
  let VIEWS = [];
  function openPanel(what) {
    OPEN = what; VIEWS = []; $("#views").innerHTML = "";
    pushView(what === "C" ? committeeView() : what === "J" ? jerseyView() : teamView(what), true);
    $("#panel").classList.add("on"); $("#scrim").classList.add("on"); $("#panel").setAttribute("aria-hidden", "false");
    if (typeof what === "number") { const u = new URL(location.href); u.searchParams.set("team", what); history.replaceState(null, "", u); }
  }
  function closePanel() {
    $("#panel").classList.remove("on"); $("#scrim").classList.remove("on"); $("#panel").setAttribute("aria-hidden", "true"); OPEN = 0;
    const u = new URL(location.href); u.searchParams.delete("team"); history.replaceState(null, "", u);
  }
  $("#scrim").addEventListener("click", closePanel);
  document.addEventListener("keydown", e => { if (e.key === "Escape") { if (!$("#login").hidden) return; VIEWS.length > 1 ? popView() : closePanel(); } });
  function pushView(v, first) {
    const el = document.createElement("div"); el.className = "view" + (first ? "" : " off-r");
    el.innerHTML = `<div class="vh">${first ? "" : `<button class="ib" data-back aria-label="Back">‹</button>`}<h3>${v.title}</h3><button class="ib" data-close aria-label="Close">×</button></div><div class="vb">${v.body}</div>`;
    $("#views").appendChild(el);
    const prev = VIEWS[VIEWS.length - 1]; VIEWS.push({ el, v });
    if (!first) requestAnimationFrame(() => requestAnimationFrame(() => { el.classList.remove("off-r"); if (prev) prev.el.classList.add("off-l"); }));
    if (v.setup) v.setup(el);
  }
  function popView() {
    if (VIEWS.length < 2) return closePanel();
    const top = VIEWS.pop(), prev = VIEWS[VIEWS.length - 1];
    top.el.classList.add("off-r"); prev.el.classList.remove("off-l"); setTimeout(() => top.el.remove(), 320);
    if (VIEWS.length === 1) refreshTop();
  }
  function refreshTop() {
    if (!VIEWS.length) return; const nv = OPEN === "C" ? committeeView() : OPEN === "J" ? jerseyView() : teamView(OPEN);
    const b = VIEWS[0].el.querySelector(".vb"), y = b.scrollTop; b.innerHTML = nv.body; b.scrollTop = y; VIEWS[0].v = nv;
  }
  $("#views").addEventListener("click", e => {
    if (e.target.closest("[data-close]")) return closePanel();
    if (e.target.closest("[data-back]")) return popView();
    const a = e.target.closest("[data-act]"); if (a) return act(a.dataset.act, +a.dataset.no);
    const cp = e.target.closest("[data-copy]"); if (cp) return copy(cp.dataset.copy, cp.dataset.done);
  });
  // swipe down to close on phones
  (() => { let y0 = null; const p = $("#panel");
    p.addEventListener("touchstart", e => { const vb = e.target.closest(".vb"); y0 = (!vb || vb.scrollTop <= 0) ? e.touches[0].clientY : null; }, { passive: true });
    p.addEventListener("touchmove", e => { if (y0 == null) return; const dy = e.touches[0].clientY - y0; if (dy > 0 && window.innerWidth <= 760) { p.style.transition = "none"; p.style.transform = `translateY(${dy}px)`; } }, { passive: true });
    p.addEventListener("touchend", e => { if (y0 == null) return; const dy = (e.changedTouches[0].clientY - y0); p.style.transition = ""; p.style.transform = ""; if (dy > 110 && window.innerWidth <= 760) closePanel(); y0 = null; });
  })();

  function memberOf(no) { return ME && ME.t === no; }
  function teamView(no) {
    const t = TEAMS[no - 1], h = hOf(no), g = gotOf(h), win = g >= TARGET, mem = memberOf(no), own = mem && ME.r === "O";
    const counted = h.conf;   // confirmed sponsorship counts for the caution-deposit refund
    const st = win ? `<b>${inr(g)}</b> raised · target achieved 🏆 Thank you, sponsors!`
      : g > 0 ? `<b>${Math.floor(g / TARGET * 100)}%</b> of ₹50,000 · <b>${inr(TARGET - g)}</b> to reach the target` : `Be the first sponsor for ${esc(t.name)}! <b>₹50,000</b> to go`;
    const lock = need => `<span>${!ME ? "🔒 Log in with your number" : "🔒 Only for " + (need === "O" ? "the owner of " : "players of ") + esc(t.name)}</span>`;
    const a = (k, ic, ti, sub, ok, need) => `<button class="act${ok ? "" : " lock"}" data-act="${ok ? k : "login"}" data-no="${no}"><span class="ic">${ic}</span><div><b>${ti}</b>${ok ? `<span>${sub}</span>` : lock(need)}</div><i>${ok ? "›" : "🔒"}</i></button>`;
    return { title: `${esc(t.name)}<small>Owner: ${esc(t.owner)}${h.rank ? " · #" + h.rank : ""}</small>`, body: `
      <div class="th"><img src="${t.logo}" alt=""><div><h2>${esc(t.name)}</h2><p>${mem ? (own ? "You are the owner 👑" : "You play for this team 🏏") : "Owner: " + esc(t.owner)}</p></div></div>
      ${bar(h, "prog")}<div class="st">${st}</div>
      <div class="chips">${counted >= DEPOSIT ? `<span class="chip ok">✓ Deposit covered</span>` : `<span class="chip">${inr(DEPOSIT - Math.max(0, counted))} more to cover the ₹15,000 deposit</span>`}
        ${h.jersey ? `<span class="chip ok">👕 ${esc(h.jersey.sponsor)}</span>` : `<span class="chip">👕 Jersey sponsor open · by 30 Dec</span>`}
        ${h.wait > 0 ? `<span class="chip gold">${mem ? inr(h.wait) + " " : ""}awaiting approval</span>` : ""}</div>
      <div class="acts">
        ${a("deposit", "💰", "Sponsorship caution deposit", "Pay an instalment or attach a payment receipt", own, "O")}
        ${a("received", "📋", "Sponsorships received", `${h.list.filter(x => x.v > 0).length} entries · sponsor-wise details`, own, "O")}
        ${a("event", "📘", "Event brochure · from " + esc(t.name), "On behalf of KNPL & ONE · English & മലയാളം", mem, "P")}
        ${a("avail", "🎯", "Available sponsorships", "Filter by price · brochure & rates poster", mem, "P")}
        ${a("link", "🔗", "My team link & WhatsApp", "Ready message with the rates poster", mem, "P")}
      </div>
      <a class="btn full" style="margin-top:14px" href="${BASE}?team=${no}${mem ? "&by=" + ME.id : ""}">🙏 Sponsor ${esc(t.name)}</a>` };
  }
  function committeeView() {
    const h = D.H.COMMITTEE, g = gotOf(h);
    return { title: "Committee head<small>Treated as a team · allowance goes to SAHAYOG</small>", body: `
      <div class="th"><img src="../assets/knpl-logo.png" alt=""><div><h2>KNPL Committee</h2><p>Contributions gifted to the league</p></div></div>
      ${bar(h, "prog")}<div class="st"><b>${inr(g)}</b> on the Committee head · <b>${inr(Math.max(0, Math.round((g - DEPOSIT) * RATE)))}</b> goes to the <b>SAHAYOG</b> fund 🙏</div>
      <div class="list">${h.list.map(x => `<div class="li"><span class="d" style="background:#7fc96b"></span><div class="x"><b>${esc(x.who)}</b><span>${esc(x.what)}</span></div><div class="a">${inr(x.v)}</div></div>`).join("") || `<p class="empty">Nothing yet.</p>`}</div>
      <p class="note">A big salute to Ivish Kumar (Kombans of Pataleeputhra) for gifting his team’s Ever-Rolling Trophy share to the league.</p>` };
  }
  function jerseyView() {
    const rows = TEAMS.slice().sort((a, b) => (D.J[norm(b.name)] ? 1 : 0) - (D.J[norm(a.name)] ? 1 : 0)).map(t => { const j = D.J[norm(t.name)];
      return `<div class="li"><img src="${t.logo}" alt="" style="width:34px;height:34px;border-radius:50%;background:#fff;object-fit:contain${j ? "" : ";opacity:.5"}"><div class="x"><b>${esc(t.name)}</b><span>${j ? "✓ " + esc(j.sponsor) : "Open"}</span></div>${j ? `<span class="pill ${j.paid ? "ok" : "wait"}">${j.paid ? "Paid" : "Confirmed"}</span>` : ""}</div>`; }).join("");
    return { title: `Jersey sponsors<small>${Object.keys(D.J).length} of 16 teams · last date 30 Dec 2026</small>`, body: `<p class="note">A jersey sponsorship counts for the team after the jersey cost of ₹4,900 (14 × ₹350); e.g. ₹7,500 adds ₹2,600.</p><div class="list">${rows}</div>` };
  }

  /* ---------------- actions ---------------- */
  function act(k, no) {
    if (k === "login") return showLogin(true);
    if (k === "avail") return pushView(availView(no));
    if (k === "event") return pushView(eventView(no));
    if (k === "link") return pushView(linkView(no));
    if (k === "received") return pushView(receivedView(no));
    if (k === "deposit") return pushView(depositView(no));
  }
  function eventView(no) {
    const t = TEAMS[no - 1], fn = l => "KNPL-7 Event Brochure - " + t.name + (l === "ml" ? " (Malayalam)" : " (English)") + ".pdf";
    const msg = l => (l === "ml"
      ? `🏏 *KNPL Season 7* · 2027 ഫെബ്രുവരി 11–14 · അങ്കമാലി\n📘 Event Brochure: ${EVENT(no, "ml")}\n\nKNPL-നും ONE-നും വേണ്ടി *${t.name}* സമർപ്പിക്കുന്നു. KNPL-7 ഒരുക്കുന്നതെല്ലാം ഈ brochure-ൽ കാണാം. ചെറുതോ വലുതോ, നിങ്ങളുടെ പിന്തുണ വിനയപൂർവം അഭ്യർത്ഥിക്കുന്നു 🙏`
      : `🏏 *KNPL Season 7* · 11–14 Feb 2027 · Angamaly\n📘 Event Brochure: ${EVENT(no, "en")}\n\nSubmitted by *${t.name}* on behalf of KNPL and ONE. See everything KNPL-7 brings to the game. We humbly request your support; big or small, it makes the impossible a reality 🙏`);
    return { title: `Event brochure<small>Submitted by ${esc(t.name)} on behalf of KNPL & ONE</small>`, body: `
      <div class="th"><img src="${t.logo}" alt=""><div><h2>KNPL-7 Event Brochure</h2><p>Submitted by <b>${esc(t.name)}</b> on behalf of KNPL &amp; ONE, requesting support</p></div></div>
      <a href="${EVENT(no, "en")}" target="_blank" rel="noopener"><img src="${BASE}brochures/event/cover_${CODES[no - 1]}.jpg" alt="Brochure cover" style="display:block;width:62%;max-width:240px;margin:6px auto 12px;border-radius:10px;box-shadow:0 8px 22px #0007"></a>
      <p class="note">Three colourful pages: the tournament, what KNPL-7 brings to the game, and your team with player photos. No rates inside, so it is easy to share with anyone.<span class="ml">ടൂർണമെന്റ്, KNPL-7 ഒരുക്കുന്നത്, നിങ്ങളുടെ ടീം (കളിക്കാരുടെ ഫോട്ടോ സഹിതം) - മൂന്ന് പേജ്. Rates ഇല്ല, ആർക്കും അയയ്ക്കാം.</span></p>
      <div class="row" style="margin-top:10px">
        <a class="btn sm" href="${EVENT(no, "en")}" download="${esc(fn("en"))}">⬇ English (PDF)</a>
        <a class="btn sm" href="${EVENT(no, "ml")}" download="${esc(fn("ml"))}">⬇ മലയാളം (PDF)</a></div>
      <div class="row" style="margin-top:10px">
        <a class="btn soft sm" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(msg("en"))}">💬 WhatsApp · English</a>
        <a class="btn soft sm" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(msg("ml"))}">💬 WhatsApp · മലയാളം</a></div>` };
  }
  function availView(no) {
    const t = TEAMS[no - 1];
    const items = Object.keys(D.byCat).flatMap(k => D.byCat[k].filter(it => !it.closed && it.slots - it.taken > 0).map(it => ({ k, it }))).sort((a, b) => a.it.rate - b.it.rate);
    const Q = [["All", 0, 0], ["Under ₹1,000", 0, 999], ["₹1,000–5,000", 1000, 5000], ["₹5,000–25,000", 5000, 25000], ["₹25,000+", 25000, 0]];
    return { title: `Available sponsorships<small>Live · ${items.length} options open</small>`, body: `
      <div class="flt"><input id="fFrom" inputmode="numeric" placeholder="From ₹"><span>–</span><input id="fTo" inputmode="numeric" placeholder="To ₹"></div>
      <div class="qch">${Q.map((q, i) => `<button data-q="${q[1]}-${q[2]}"${i ? "" : ` class="on"`}>${q[0]}</button>`).join("")}</div>
      <div class="list" id="avl"></div>
      <div class="row" style="margin-top:14px"><a class="btn soft sm" href="${BROCHURE}" download>⬇ Brochure (PDF)</a><a class="btn soft sm" href="${POSTERS.ml}" download>⬇ Rates poster · മലയാളം</a><a class="btn soft sm" href="${POSTERS.en}" download>⬇ Rates poster · English</a></div>`,
      setup(el) {
        const from = el.querySelector("#fFrom"), to = el.querySelector("#fTo"), box = el.querySelector("#avl");
        const draw = () => {
          const a = +from.value.replace(/\D/g, "") || 0, b = +to.value.replace(/\D/g, "") || 0;
          const list = items.filter(x => x.it.rate >= a && (!b || x.it.rate <= b));
          box.innerHTML = list.length ? list.map(({ k, it }) => { const left = it.slots - it.taken, c = CATS[k];
            return `<a class="li" href="${BASE}?team=${no}${ME ? "&by=" + ME.id : ""}&cat=${k}"><span class="d" style="background:${c[1]}"></span><div class="x"><b>${esc(it.name.replace(/^KNPL-7\s+|^KNPL\s+/i, ""))}</b><span>${c[0]} · ${left > 1 ? left + " left" : "last one"}</span></div><div class="a">${inr(it.rate)}<small>Sponsor ›</small></div></a>`; }).join("")
            : `<p class="empty">Nothing in this range. Try a wider range.</p>`;
        };
        el.querySelectorAll("[data-q]").forEach(b => b.addEventListener("click", () => { const [x, y] = b.dataset.q.split("-"); from.value = +x ? x : ""; to.value = +y ? y : "";
          el.querySelectorAll("[data-q]").forEach(z => z.classList.toggle("on", z === b)); draw(); }));
        [from, to].forEach(i => i.addEventListener("input", () => { el.querySelectorAll("[data-q]").forEach(z => z.classList.remove("on")); draw(); }));
        draw();
      } };
  }
  let posterPick = "ml";
  function linkView(no) {
    const t = TEAMS[no - 1], url = BASE + "?team=" + no + "&by=" + ME.id;
    const msg = `🏏 KNPL Season 7 · Sponsorship\n👉 ${url}\n\nനമസ്കാരം! KNPL Season 7-ൽ ഞാൻ *${t.name}* ടീമിനുവേണ്ടി കളിക്കുന്നു. സാധ്യമായ ഒരു സ്പോൺസർഷിപ് നൽകി ഞങ്ങളെ പിന്തുണയ്ക്കാമോ?\n\n₹32 മുതൽ ₹50000 വരെയുള്ള വിവിധ തരത്തിൽ ഉള്ള സ്പോൺസർഷിപ്പുകൾ ലഭ്യമാണ്. സ്പോൺസർഷിപ് തുകകളും കാറ്റഗറിയും കാണാവുന്ന പോസ്റ്റർ അയക്കാം.\n\n2 മിനിറ്റ് മതി. 🙏\n– ${ME.n}`;
    const seg = k => `<button data-pp="${k}" class="${posterPick === k ? "on" : ""}">${{ ml: "മലയാളം", en: "English", no: "No poster" }[k]}</button>`;
    return { title: `My team link<small>${esc(t.name)} · sponsorships through it count for your team</small>`, body: `
      <div class="msg">${esc(msg)}</div>
      <div class="seg">Add the rates poster: ${seg("ml")}${seg("en")}${seg("no")}</div>
      <div class="row" style="margin-top:12px"><button class="btn" id="waSend">Send on WhatsApp</button><button class="btn soft" data-copy="${esc(msg)}" data-done="Message copied ✓">📋 Copy message</button><button class="btn soft sm" data-copy="${esc(url)}">🔗 Copy link</button></div>
      <p class="note">Your link carries your name, so every sponsor you bring is recorded under you and ${esc(t.name)}.<span class="ml">ഈ link വഴിയുള്ള Sponsor-മാർ നിങ്ങളുടെ പേരിലും ടീമിന്റെ പേരിലും രേഖപ്പെടുത്തും.</span></p>`,
      setup(el) {
        el.querySelectorAll("[data-pp]").forEach(b => b.addEventListener("click", () => { posterPick = b.dataset.pp; el.querySelectorAll("[data-pp]").forEach(x => x.classList.toggle("on", x === b)); }));
        el.querySelector("#waSend").addEventListener("click", async () => {
          const wa = "https://wa.me/?text=" + encodeURIComponent(msg);
          if (posterPick === "no") { window.open(wa, "_blank"); return; }
          const src = POSTERS[posterPick];
          try {
            const blob = await fetch(src).then(r => r.blob()), file = new File([blob], src.split("/").pop(), { type: "image/jpeg" });
            if (navigator.canShare && navigator.canShare({ files: [file] })) {
              try { await navigator.clipboard.writeText(msg); } catch (e) {}
              await navigator.share({ files: [file], text: msg }); toast("Choose WhatsApp. If the text is missing, paste it (already copied)."); return;
            }
          } catch (e) { if (e && e.name === "AbortError") return; }
          const a = document.createElement("a"); a.href = src; a.download = src.split("/").pop(); document.body.appendChild(a); a.click(); a.remove();
          window.open(wa, "_blank"); toast("Poster saved ✓ Attach it in WhatsApp with the message.");
        });
      } };
  }
  function receivedView(no) {
    const t = TEAMS[no - 1], h = hOf(no), list = h.list.slice().sort((a, b) => (b.ok - a.ok) || (b.v - a.v));
    return { title: `Sponsorships received<small>${esc(t.name)}</small>`, body: `
      <div class="chips"><span class="chip ok">Confirmed ${inr(h.conf)}</span><span class="chip gold">Awaiting ${inr(h.wait)}</span><span class="chip">Total ${inr(gotOf(h))} of ₹50,000</span></div>
      <div class="list">${list.map(x => `<div class="li"><span class="d" style="background:${x.cat ? CATS[x.cat][1] : "#cfd8ea"}"></span><div class="x"><b>${esc(x.who)}</b><span>${esc(x.what)}</span></div><div class="a">${x.v < 0 ? "− " + inr(-x.v) : inr(x.v)}<small><span class="pill ${x.ok ? "ok" : "wait"}">${x.ok ? "Confirmed" : "Awaiting"}</span></small></div></div>`).join("") || `<p class="empty">No sponsorship yet. Share your team link to get the first one!</p>`}</div>
      <p class="note">Jersey sponsorship counts after the ₹4,900 jersey cost. “Awaiting” turns into “Confirmed” once the committee sees the payment.</p>` };
  }

  /* ---------- caution deposit: Team Desk instalments, paid / receipts attached through the Team Desk ---------- */
  const TDC = no => "knpl_tdc_" + no;
  function depositView(no) {
    const t = TEAMS[no - 1];
    return { title: `Sponsorship caution deposit<small>${esc(t.name)}</small>`, body: `<div id="dep"><p class="empty"><span class="spin"></span>Opening…</p></div>`,
      setup(el) { depLoad(el.querySelector("#dep"), no); } };
  }
  async function depLoad(box, no, codeIn) {
    const t = TEAMS[no - 1], code = codeIn || ls.get(TDC(no));
    if (!code) {
      box.innerHTML = `<p class="note">For payments, enter your <b>Team Desk code</b> once (the same code you use on the Team Desk / Team Draft page). It is saved on this phone only.<span class="ml">Payment-ന് Team Desk code ഒരു തവണ നൽകുക.</span></p>
        <label class="fld">Team Desk code<input id="tdc" autocomplete="off" autocapitalize="characters" placeholder="KD7-XXXX-XXXXXX"></label><p class="err" id="tde"></p>
        <button class="btn full" id="tdgo">Open my deposit</button>`;
      box.querySelector("#tdgo").addEventListener("click", () => { const c = box.querySelector("#tdc").value.trim(); if (!c) { box.querySelector("#tde").textContent = "Please enter the code."; return; } depLoad(box, no, c); });
      return;
    }
    box.innerHTML = `<p class="empty"><span class="spin"></span>Reading your deposit from the Team Desk…</p>`;
    let S;
    try { S = await tdApi("teamDeskLogin", code); }
    catch (e) { ls.set(TDC(no), null); box.innerHTML = `<p class="err">${esc(e.message)}</p><button class="btn soft full" id="re">Enter the code again</button>`; box.querySelector("#re").onclick = () => depLoad(box, no); return; }
    if (norm(S.team) !== norm(t.name)) { box.innerHTML = `<p class="err">This code belongs to ${esc(S.team)}, not ${esc(t.name)}.</p><button class="btn soft full" id="re">Enter the code again</button>`; box.querySelector("#re").onclick = () => depLoad(box, no); return; }
    ls.set(TDC(no), code);
    depDraw(box, no, code, S);
  }
  function depDraw(box, no, code, S) {
    const h = hOf(no), dep = (S.schedule || []).filter(s => /^CD\d/.test(s.code));
    const last = c => (S.payments || []).filter(p => p.type === c).pop() || null;
    const sum = f => dep.filter(f).reduce((n, s) => n + Number(s.amount || 0), 0);
    const paid = sum(s => (last(s.code) || {}).status === "APPROVED"), wait = sum(s => { const p = last(s.code); return p && p.status !== "APPROVED" && p.status !== "REJECTED"; }), total = sum(() => true);
    const rows = dep.map((s, i) => { const p = last(s.code), stt = p ? p.status : "";
      const pill = stt === "APPROVED" ? `<span class="pill ok">Paid ✓</span>` : stt === "REJECTED" ? `<span class="pill bad">Rejected · pay again</span>` : p ? `<span class="pill wait">Awaiting approval</span>` : `<span class="pill due">Due ${esc(dmy(s.due))}</span>`;
      const can = s.amount != null && (!p || stt === "REJECTED");
      return `<div class="li"><span class="d" style="background:${stt === "APPROVED" ? "#7fc96b" : "#e9b949"}"></span><div class="x"><b>Instalment ${i + 1} of ${dep.length}</b><span>${s.amount != null ? inr(s.amount) : "Amount to be fixed"}</span></div><div class="a" style="font:inherit">${pill}${can ? `<div style="margin-top:5px"><button class="btn sm" data-pay="${s.code}">Pay / attach receipt</button></div>` : ""}</div></div>`; }).join("");
    box.innerHTML = `
      <div class="chips"><span class="chip ok">Paid ${inr(paid)}</span>${wait ? `<span class="chip gold">Awaiting ${inr(wait)}</span>` : ""}<span class="chip">Deposit ${inr(total)}</span></div>
      <div class="st" style="margin-top:8px">Refund: the deposit comes back up to the confirmed sponsorship your team brings. Counted so far: <b>${inr(Math.max(0, Math.min(DEPOSIT, h.conf)))}</b> of ₹15,000${h.conf >= DEPOSIT ? " ✓" : ""}.</div>
      <div class="list">${rows || `<p class="empty">No deposit instalment found for your team.</p>`}</div>
      <button class="link" id="fg" style="margin-top:14px">Use another Team Desk code</button>`;
    box.querySelectorAll("[data-pay]").forEach(b => b.addEventListener("click", () => pushView(payView(no, code, S, dep.find(s => s.code === b.dataset.pay), box))));
    box.querySelector("#fg").onclick = () => { ls.set(TDC(no), null); depLoad(box, no); };
  }
  function dmy(iso) { const m = String(iso || "").match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? +m[3] + " " + ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][+m[2] - 1] : String(iso || ""); }
  function payView(no, code, S, s, depBox) {
    const today = new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10), modes = S.modes || ["UPI", "Bank transfer", "Cash"];
    return { title: `Pay ${inr(s.amount)}<small>Sponsorship caution deposit · ${esc(TEAMS[no - 1].name)}</small>`, body: `
      <p class="note">1. Pay to the official ONE account.<span class="ml">ONE അക്കൗണ്ടിലേക്ക് പണമടയ്ക്കുക.</span></p>
      <div class="paybox"><img src="../assets/upi-qr.png" alt="UPI QR"><dl><dt>Name</dt><dd>${esc(PAY.name)}</dd><dt>UPI</dt><dd>${PAY.upi}</dd><dt>A/c</dt><dd>${PAY.acno}</dd><dt>IFSC</dt><dd>${PAY.ifsc}</dd><dt>Bank</dt><dd>${esc(PAY.bank)}</dd></dl></div>
      <div class="row" style="margin-top:8px"><button class="btn soft sm" data-copy="${PAY.upi}">Copy UPI ID</button><button class="btn soft sm" data-copy="${PAY.acno}">Copy A/c no.</button><button class="btn soft sm" data-copy="${s.amount}">Copy amount</button></div>
      <p class="note" style="margin-top:6px">Scan the QR, or paste the UPI ID in GPay / PhonePe (Pay UPI ID), and enter ${inr(s.amount)}.<span class="ml">QR scan ചെയ്യുക, അല്ലെങ്കിൽ UPI ID paste ചെയ്ത് ${inr(s.amount)} നൽകുക.</span></p>
      <p class="note" style="margin-top:14px">2. Attach the payment receipt. The committee checks it and your receipt is ready on the Team Desk.<span class="ml">Receipt ചേർക്കുക. കമ്മിറ്റി പരിശോധിച്ച് Approve ചെയ്യും.</span></p>
      <label class="fld">Paid on<input type="date" id="pDate" max="${today}" value="${today}"></label>
      <label class="fld">Mode<select id="pMode">${modes.map(m => `<option>${esc(m)}</option>`).join("")}</select></label>
      <label class="fld">UTR / reference number<input id="pUtr" inputmode="numeric" placeholder="e.g. 6123 4567 8901"></label>
      <label class="fld">Paid by (name)<input id="pPayer" value="${esc((S.owner && S.owner.name) || (ME && ME.n) || "")}"></label>
      <label class="fld">Receipt / screenshot (JPG, PNG or PDF)<input type="file" id="pFile" accept="image/*,application/pdf"></label>
      <p class="err" id="pErr"></p><button class="btn full" id="pGo">Submit receipt</button>`,
      setup(el) {
        el.querySelector("#pGo").addEventListener("click", async () => {
          const err = el.querySelector("#pErr"), btn = el.querySelector("#pGo"), f = el.querySelector("#pFile").files[0], mode = el.querySelector("#pMode").value, utr = el.querySelector("#pUtr").value;
          err.textContent = "";
          if (mode !== modes[2] && utr.replace(/\s/g, "").length < 6) return err.textContent = "Please type the UTR / reference number from the payment.";
          if (el.querySelector("#pPayer").value.trim().length < 3) return err.textContent = "Please type who paid.";
          if (!f) return err.textContent = "Please attach the payment screenshot or receipt.";
          btn.disabled = true; btn.innerHTML = `<span class="spin"></span>Uploading…`;
          try {
            const file = await compress(f, S.maxMb || 5);
            const S2 = await tdApi("teamDeskPay", code, { type: s.code, paidOn: el.querySelector("#pDate").value, mode, utr, payer: el.querySelector("#pPayer").value, note: "Sent from the Sponsorship Log", file });
            toast("Submitted ✓ The committee will check and approve.");
            popView(); depDraw(depBox, no, code, S2);
          } catch (e) { err.textContent = e.message; }
          finally { btn.disabled = false; btn.textContent = "Submit receipt"; }
        });
      } };
  }
  async function compress(file, maxMb) {   // same rules as the Team Desk: images to max 1600 px JPEG, PDFs as they are
    const toB64 = blob => new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result).split(",")[1]); fr.onerror = () => rej(new Error("Could not read the file.")); fr.readAsDataURL(blob); });
    if (file.type === "application/pdf") { if (file.size > maxMb * 1048576) throw new Error("The PDF is larger than " + maxMb + " MB. Upload a screenshot instead."); return { name: file.name, mime: file.type, data: await toB64(file), size: file.size }; }
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) throw new Error("Upload a JPG, PNG, WEBP image or a PDF.");
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error("The image could not be opened.")); i.src = url; });
      const k = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement("canvas"); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
      const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
      const blob = await new Promise(res => c.toBlob(res, "image/jpeg", 0.75)), use = blob && blob.size < file.size ? blob : file;
      if (use.size > maxMb * 1048576) throw new Error("The file is too large.");
      return { name: file.name.replace(/\.\w+$/, "") + (use === blob ? ".jpg" : ""), mime: use === blob ? "image/jpeg" : file.type, data: await toB64(use), size: use.size };
    } finally { URL.revokeObjectURL(url); }
  }
  function copy(v, done) {
    (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject()).then(() => toast(done || "Copied ✓"), () => {
      const ta = document.createElement("textarea"); ta.value = v; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); toast(done || "Copied ✓"); } catch (e) { toast("Press and hold to copy."); } ta.remove(); });
  }

  /* ---------------- login (last 4 digits) ---------------- */
  function setMe(pl) {
    ME = pl || null; ls.set("knpl_log_me", pl ? pl.id : null);
    const b = $("#meBtn");
    b.innerHTML = ME ? `<img src="${PHOTO(ME.id)}" alt="" onerror="this.src='../assets/knpl-logo.png'"><span>${esc(ME.n.split(" ")[0])}</span>` : `🔑 <span>Log in</span>`;
    render(); if (OPEN) refreshTop();
  }
  function showLogin(fromAction) {
    $("#login").hidden = false; $("#le").textContent = ""; $("#lr").innerHTML = ""; $("#l4").value = "";
    $("#guest").textContent = fromAction ? "Not now" : "Just view the log →";
    setTimeout(() => $("#l4").focus(), 80);
  }
  const hideLogin = () => { $("#login").hidden = true; ls.set("knpl_log_seen", "1"); };
  $("#guest").addEventListener("click", hideLogin);
  $("#login").addEventListener("click", e => { if (e.target.id === "login") hideLogin(); });
  $("#meBtn").addEventListener("click", () => {
    if (!ME) return showLogin(false);
    if (confirm("Logged in as " + ME.n + ". Log out?")) { setMe(null); toast("Logged out"); }
  });
  $("#l4").addEventListener("input", e => { e.target.value = e.target.value.replace(/\D/g, "").slice(0, 4); if (e.target.value.length === 4) $("#lf").requestSubmit(); });
  $("#lf").addEventListener("submit", async e => {
    e.preventDefault(); const d = $("#l4").value; if (d.length !== 4) { $("#le").textContent = "Please type 4 digits."; return; }
    $("#le").textContent = ""; $("#lr").innerHTML = `<p class="note"><span class="spin"></span>Looking you up…</p>`;
    try {
      const r = await fetch(MULTI, { method: "POST", body: JSON.stringify({ action: "who", last4: d }) }).then(x => x.json());
      if (!r.ok) throw new Error(r.error || "Please try again.");
      if (!PL.length) await loadPlayers();
      const mine = r.ids.map(id => PL.find(p => p.id === id)).filter(Boolean);
      if (!mine.length) { $("#lr").innerHTML = `<p class="err">No KNPL-7 squad player found with ••••${d}. You can still view the log.</p>`; return; }
      $("#lr").innerHTML = mine.map(p => `<button class="who" data-pid="${p.id}"><img src="${PHOTO(p.id)}" alt="" onerror="this.src='../assets/knpl-logo.png'"><div><b>${esc(p.n)}</b><span>${esc(TEAMS[p.t - 1].name)}${p.r === "O" ? " · Owner" : ""}</span></div><i>›</i></button>`).join("");
    } catch (err) { $("#lr").innerHTML = ""; $("#le").textContent = err.message || "Could not check just now. Please try again."; }
  });
  $("#lr").addEventListener("click", e => { const b = e.target.closest("[data-pid]"); if (!b) return; const p = PL.find(x => x.id === b.dataset.pid); hideLogin(); setMe(p); toast("Namaskaram, " + p.n.split(" ")[0] + "! 🙏"); openPanel(p.t); });

  /* ---------------- start ---------------- */
  const run = () => loadData().then(d => { D = d; render(); }).catch(() => { if (!D) $("#tiles").innerHTML = `<div class="empty" style="grid-column:1/-1">Could not read the sponsorships just now. <button class="btn sm" onclick="location.reload()">Try again</button></div>`; });
  (async () => {
    $("#tiles").innerHTML = Array.from({ length: 18 }, () => `<div class="tile sk"></div>`).join("");
    const pp = loadPlayers().catch(() => {});
    await Promise.all([run(), pp]);
    const sid = ls.get("knpl_log_me"), p = sid && PL.find(x => x.id === sid);
    if (p) setMe(p);
    const q = +new URLSearchParams(location.search).get("team");
    if (q >= 1 && q <= 16 && D) openPanel(q);
    else if (!p && !ls.get("knpl_log_seen")) showLogin(false);
  })();
  setInterval(() => { if (!document.hidden) run(); }, 60000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden && D) run(); });
})();
