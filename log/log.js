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
  const EVENT = l => BASE + "brochures/event/KNPL-7_Event_Brochure_" + (l === "ml" ? "Malayalam" : "English") + ".pdf";
  let TLOGO = [];
  const PAY = { name: "ONE (Organization For Namboodiris Evolution)", bank: "Canara Bank · Pattikkad", acno: "120040460298", ifsc: "CNRB0007457", upi: "339980003460298@cnrb", upiName: "ONE ORGANIZATION FOR NAMBOODIRIS EVOLUT" };
  const CATS = { AM: ["Annadanam Mithra", "#7fc96b"], SD: ["Straight Drive", "#35c4b5"], FL: ["The Flick", "#f08a3c"], PB: ["Poster Boy", "#a98bff"], OT: ["Others", "#9aa5b1"], CD: ["Cover Drive", "#e9b949"] };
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
      TLOGO = d.teams.map(t => t.hd ? "../../knpl7/auction/" + t.hd : "");
      PL = d.teams.flatMap((t, i) => t.pl.map(x => ({ id: x[0], n: (d.p[x[0]] || {}).n || x[0], t: i + 1, r: x[1] })));
    } catch (e) {
      const d = await getJ(BASE + "hub/squads.json"); PL = d.pl.map(x => ({ id: x[0], n: x[1], t: x[2], r: x[3] }));
    }
  }
  const CK = "knpl_log_raw_v1";
  const getQ = u => fetch(u + (u.includes("?") ? "&" : "?") + "t=" + Date.now(), { quiet: true }).then(r => r.json());
  async function fetchRaw() {
    const [m, cd, fl, sp, jx] = await Promise.all([getQ(MULTI + "?action=all"), getQ(CD + "?action=status"), getQ(FL + "?action=status"),
      getQ(MULTI + "?action=splits").catch(() => ({ splits: [] })),
      fetch(JAPI, { method: "POST", quiet: true, headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ fn: "pubList" }) }).then(r => r.json()).catch(() => ({}))]);
    if (!m.ok || !cd.ok || !fl.ok) throw new Error("Could not read all categories.");
    const raw = { m, cd, fl, sp, jx, at: Date.now() }; try { ls.set(CK, JSON.stringify(raw)); } catch (e) {}
    return raw;
  }
  function cachedRaw() { try { const r = JSON.parse(ls.get(CK) || "null"); return r && r.m && r.m.cats ? r : null; } catch (e) { return null; } }
  function build(raw) {
    const { m, cd, fl, sp, jx } = raw;
    if (!m.ok || !cd.ok || !fl.ok) throw new Error("Could not read all categories.");
    const byCat = { AM: (m.cats.AM || {}).items || [], SD: (m.cats.SD || {}).items || [], FL: fl.items, PB: (m.cats.PB || {}).items || [], OT: (m.cats.OT || {}).items || [], CD: cd.items };
    const H = {}; TEAMS.forEach(t => H[norm(t.name)] = { t, conf: 0, wait: 0, list: [] });
    H.COMMITTEE = { t: { name: "KNPL Committee", owner: "Committee head", logo: "../assets/knpl-logo.png", committee: true }, conf: 0, wait: 0, list: [] };
    let direct = 0; const J = {};
    const addJ = (team, amt, sponsor, paid) => { const k = norm(team); if (!H[k] || k === "COMMITTEE") return false; const o = J[k];
      if (!o || amt > o.amt || (amt === o.amt && paid && !o.paid)) J[k] = { amt, sponsor, paid: paid || !!(o && o.paid && o.amt >= amt) }; return true; };
    Object.keys(byCat).forEach(ck => byCat[ck].forEach(it => (it.sponsors || []).forEach(s => {
      const v = it.openAmount ? (Number(s.amount) || 0) : (s.qty || 1) * it.rate;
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
    return { H, J, direct, byCat, ranked, at: new Date(raw.at || Date.now()) };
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
        ${a("event", "📘", "My event brochure", "With your photo & number · English & മലയാളം", mem, "P")}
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
    const t = TEAMS[no - 1], own = ME && ME.r === "O";
    return { title: `Event brochure<small>From ${esc(t.name)} · on behalf of KNPL & ONE</small>`, body: `
      <div class="th"><img src="${t.logo}" alt=""><div><h2>KNPL-7 Event Brochure</h2><p>Your own copy, with <b>your photo, name and number</b> on the last page, requesting support on behalf of KNPL &amp; ONE.</p></div></div>
      <img src="${BASE}brochures/event/cover.jpg" alt="Brochure cover" style="display:block;width:46%;max-width:180px;margin:6px auto 12px;border-radius:10px;box-shadow:0 8px 22px #0007">
      <p class="note">6 pages: the tournament · what KNPL-7 brings · SAHAYOG &amp; FARMRISE · the 16 teams · our partners · <b>your personal request</b>.<span class="ml">ടൂർണമെന്റ്, KNPL-7 ഒരുക്കുന്നത്, SAHAYOG &amp; FARMRISE, 16 ടീമുകൾ, പങ്കാളികൾ, പിന്നെ നിങ്ങളുടെ ഫോട്ടോയും പേരും നമ്പറും സഹിതം ഒരു വ്യക്തിപരമായ അഭ്യർത്ഥന.</span></p>
      <label class="fld">Name on the brochure<input id="ebN" value="${esc(ME ? ME.n : "")}" maxlength="40"></label>
      <label class="fld">Your WhatsApp number (printed on the brochure)<input id="ebP" inputmode="tel" maxlength="16" placeholder="98xxxxxxxx" value="${esc(ls.get("knpl_eb_ph") || "")}"></label>
      <p class="err" id="ebE"></p>
      <div class="row" style="margin-top:8px"><button class="btn sm" data-eb="en">⬇ Make my brochure · English</button><button class="btn sm" data-eb="ml">⬇ Make my brochure · മലയാളം</button></div>
      <div id="ebOut"></div>`,
      setup(el) {
        el.querySelectorAll("[data-eb]").forEach(b => b.addEventListener("click", async () => {
          const L = b.dataset.eb, name = el.querySelector("#ebN").value.trim(), ph = el.querySelector("#ebP").value.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, ""), err = el.querySelector("#ebE"), out = el.querySelector("#ebOut");
          err.textContent = "";
          if (!name) { err.textContent = "Please type your name."; return; }
          if (!/^[6-9]\d{9}$/.test(ph)) { err.textContent = "Please type your 10-digit mobile number."; return; }
          ls.set("knpl_eb_ph", ph);
          const old = b.textContent; b.disabled = true; b.textContent = "Making your brochure…";
          try {
            const bytes = await makeBrochure(no, L, name, ph, own);
            const fn = "KNPL-7 Brochure - " + name + (L === "ml" ? " (Malayalam)" : " (English)") + ".pdf";
            const blob = new Blob([bytes], { type: "application/pdf" }), url = URL.createObjectURL(blob);
            const a = document.createElement("a"); a.href = url; a.download = fn; document.body.appendChild(a); a.click(); a.remove();
            const file = new File([blob], fn, { type: "application/pdf" }), link = BASE + "?team=" + no + "&by=" + ME.id;
            const txt = L === "ml" ? `🙏 നമസ്കാരം! KNPL Season 7-ന് (2027 ഫെബ്രുവരി 11–14, അങ്കമാലി) KNPL-നും ONE-നും വേണ്ടി നിങ്ങളുടെ പിന്തുണ അഭ്യർത്ഥിക്കുന്നു. Brochure കൂടെ. എന്റെ link വഴി പിന്തുണയ്ക്കാം: ${link}`
              : `🙏 Namaskaram! On behalf of KNPL and ONE, I request your support for KNPL Season 7 (11–14 Feb 2027, Angamaly). Brochure attached. Support through my link: ${link}`;
            const canShare = navigator.canShare && navigator.canShare({ files: [file] });
            out.innerHTML = `<p class="note">✓ Saved: <b>${esc(fn)}</b>. Send it with your link to well-wishers.</p><div class="row">
              ${canShare ? `<button class="btn sm" id="ebS">📤 Share the PDF</button>` : ""}<a class="btn soft sm" href="${url}" download="${esc(fn)}">⬇ Download again</a>
              <a class="btn soft sm" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(txt)}">💬 WhatsApp message with my link</a></div>`;
            const sb = out.querySelector("#ebS"); if (sb) sb.addEventListener("click", () => navigator.share({ files: [file], text: txt }).catch(() => {}));
          } catch (e) { err.textContent = (e && e.message) || "Could not make the brochure. Please try again."; }
          finally { b.disabled = false; b.textContent = old; }
        }));
      } };
  }
  /* ---------- personal brochure: pages 1-5 are a ready PDF; page 6 (the person's request) is drawn here and added ---------- */
  const loadScript = src => new Promise((res, rej) => { if (document.querySelector(`script[src="${src}"]`)) return res(); const sc = document.createElement("script"); sc.src = src; sc.onload = res; sc.onerror = () => rej(new Error("Could not load " + src)); document.head.appendChild(sc); });
  const loadImg = src => new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src; });
  function wrap(g, text, maxW) {
    const out = []; let line = "";
    text.split(" ").forEach(w => { const tryL = line ? line + " " + w : w; if (g.measureText(tryL).width > maxW && line) { out.push(line); line = w; } else line = tryL; });
    if (line) out.push(line); return out;
  }
  function rrect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  async function personalPage(no, L, name, ph, own, id) {
    const t = TEAMS[no - 1], ml = L === "ml", W = 1240, H = 1754, S = 1.5, F = ml ? 'Poppins, "Noto Sans Malayalam", sans-serif' : "Poppins, sans-serif";
    await Promise.all(["400", "600", "700"].flatMap(w => [document.fonts.load(w + ' 40px Poppins'), document.fonts.load(w + ' 40px "Noto Sans Malayalam"', "നമസ്കാരം")])).catch(() => {});
    const [ph1, lg, kn, one] = await Promise.all([loadImg("../../knpl7/spa/p/" + id + ".jpg"), loadImg(TLOGO[no - 1] || t.logo), loadImg("../assets/knpl-logo.png"), loadImg("../assets/one-logo.png")]);
    const c = document.createElement("canvas"); c.width = W * S; c.height = H * S; const g = c.getContext("2d"); g.scale(S, S);
    let gr = g.createLinearGradient(0, 0, W * .4, H); gr.addColorStop(0, "#0b1240"); gr.addColorStop(.6, "#22145a"); gr.addColorStop(1, "#0b1a3a"); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    [[1100, 160, 520, "rgba(255,61,127,.35)"], [80, 760, 520, "rgba(46,196,182,.28)"], [1150, 1350, 560, "rgba(255,159,28,.25)"]].forEach(([x, y, r, col]) => { const rg = g.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, col); rg.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = rg; g.fillRect(0, 0, W, H); });
    const circ = (im, x, y, d, bg) => { g.save(); g.beginPath(); g.arc(x, y, d / 2, 0, 7); g.closePath(); if (bg) { g.fillStyle = bg; g.fill(); } g.clip(); if (im) { const k = Math.max(d / im.width, d / im.height) * (bg ? .94 : 1), w = im.width * k, h = im.height * k; g.drawImage(im, x - w / 2, y - h / (bg ? 2 : 2.6) , w, h); } g.restore(); };
    const ctr = (txt, y, font, col) => { g.font = font; g.fillStyle = col; g.textAlign = "center"; g.fillText(txt, W / 2, y); };
    // header
    circ(kn, 140, 120, 120, "#fff");
    g.textAlign = "left"; g.font = "700 26px Poppins"; g.fillStyle = "#ffd166"; g.fillText("KERALA NAMBOODIRIS PREMIER LEAGUE", 225, 112);
    g.font = "500 22px Poppins"; g.fillStyle = "#cfd6ff"; g.fillText("SEASON 7 · 11–14 FEB 2027 · ANGAMALY", 225, 150);
    ctr(ml ? "ഒരു വ്യക്തിപരമായ അഭ്യർത്ഥന" : "A personal request", 290, `700 ${ml ? 58 : 66}px ${F}`, "#fff");
    // photo with ring
    const py = 555, pd = 380; gr = g.createLinearGradient(W / 2 - pd / 2, py - pd / 2, W / 2 + pd / 2, py + pd / 2); gr.addColorStop(0, "#ffd166"); gr.addColorStop(.5, "#ff3d7f"); gr.addColorStop(1, "#7b5cff");
    g.beginPath(); g.arc(W / 2, py, pd / 2 + 14, 0, 7); g.fillStyle = gr; g.fill(); circ(ph1 || kn, W / 2, py, pd, ph1 ? null : "#fff");
    ctr(name, 840, `700 ${name.length > 22 ? 54 : 64}px ${F}`, "#fff");
    // team line with logo
    const role = (own ? "Owner" : "Player") + " · " + t.name; g.font = "600 32px Poppins"; const tw = g.measureText(role).width, lx = W / 2 - (tw + 84) / 2;
    circ(lg, lx + 34, 910, 72, "#fff"); g.textAlign = "left"; g.fillStyle = "#ffd166"; g.fillText(role, lx + 84, 922);
    // phone pill
    const pt = "📞  +91 " + ph.slice(0, 5) + " " + ph.slice(5); g.font = "700 34px Poppins"; const pw = g.measureText(pt).width + 60;
    rrect(g, W / 2 - pw / 2, 970, pw, 66, 33); gr = g.createLinearGradient(W / 2 - pw / 2, 0, W / 2 + pw / 2, 0); gr.addColorStop(0, "#ff3d7f"); gr.addColorStop(1, "#ff9f1c"); g.fillStyle = gr; g.fill();
    ctr(pt, 1015, "700 34px Poppins", "#fff");
    // white card: message + QR
    const cy = 1090, ch = 470; rrect(g, 70, cy, W - 140, ch, 34); g.fillStyle = "#fff"; g.fill();
    const msg = ml ? `നമസ്കാരം! ഞാൻ ${name}, KNPL Season 7-ൽ ${t.name} ${own ? "ടീമിന്റെ Owner ആണ്" : "ടീമിനുവേണ്ടി കളിക്കുന്നു"}. KNPL-നും ONE-നും വേണ്ടി, ഈ സീസണിലേക്ക് നിങ്ങളുടെ പിന്തുണ ഞാൻ വിനയപൂർവം അഭ്യർത്ഥിക്കുന്നു. ചെറുതോ വലുതോ, ഓരോ സംഭാവനയും കളിക്കും, ഏറ്റവും ആവശ്യമുള്ളവർക്കായുള്ള SAHAYOG, FARMRISE എന്നിവയ്ക്കും ഉപകരിക്കും.`
      : `Namaskaram! I am ${name}, ${own ? "owner of" : "playing for"} ${t.name} in KNPL Season 7. On behalf of KNPL and ONE, I humbly request your support for this season. Every contribution, big or small, goes into the game and into SAHAYOG and FARMRISE for those who need it most.`;
    g.font = `500 ${ml ? 27 : 28}px ${F}`; g.fillStyle = "#23284a"; g.textAlign = "left";
    const lines = wrap(g, msg, 700), lh = ml ? 46 : 44; lines.forEach((ln, i) => g.fillText(ln, 115, cy + 70 + i * lh));
    const oy = cy + 70 + lines.length * lh + 14;
    g.font = `700 ${ml ? 26 : 27}px ${F}`; g.fillStyle = "#e0306f";
    wrap(g, ml ? "₹32 മുതൽ ₹50,000 വരെയുള്ള Sponsorship-കൾ online-ൽ ലഭ്യമാണ്." : "Sponsorships from ₹32 to ₹50,000 are open online.", 700).forEach((ln, i) => g.fillText(ln, 115, oy + i * 40));
    // QR
    const qx = 880, qy = cy + 50, qs = 270, m = window.KNPLQR ? KNPLQR.matrix(BASE + "?team=" + no + "&by=" + id, "M") : null;
    if (m) { const n = m.length, cell = qs / n; g.fillStyle = "#000"; m.forEach((row, r) => row.forEach((on, cI) => { if (on) g.fillRect(qx + cI * cell, qy + r * cell, cell + .5, cell + .5); })); }
    g.textAlign = "center"; g.fillStyle = "#2b1d6b"; { const cap = ml ? "Scan ചെയ്ത് പിന്തുണയ്ക്കൂ" : "Scan to support"; let fs = 24; do { g.font = `700 ${fs}px ${F}`; fs--; } while (g.measureText(cap).width > qs + 20 && fs > 14); g.fillText(cap, qx + qs / 2, qy + qs + 46); }
    g.font = "500 18px Poppins"; g.fillStyle = "#6b7194"; g.fillText(t.name, qx + qs / 2, qy + qs + 76);
    // sign-off
    g.textAlign = "left"; g.font = `500 30px ${F}`; g.fillStyle = "#cfd6ff"; g.fillText(ml ? "നന്ദിയോടെ," : "With gratitude,", 90, 1640);
    g.font = `700 36px ${F}`; g.fillStyle = "#fff"; g.fillText(name, 90, 1690);
    circ(one, W - 300, 1655, 70, "#fff"); circ(kn, W - 210, 1655, 70, "#fff");
    g.textAlign = "right"; g.font = "500 16px Poppins"; g.fillStyle = "#aab3e6"; g.fillText("Organised by ONE · Reg. No. 238/IV/24", W - 90, 1725);
    return new Promise(res => c.toBlob(b => b.arrayBuffer().then(res), "image/jpeg", .86));
  }
  async function makeBrochure(no, L, name, ph, own) {
    await Promise.all([loadScript("../poster-boy/js/vendor/pdf-lib.min.js"), loadScript("../hub/qr.js")]);
    const [base, img] = await Promise.all([fetch(EVENT(L)).then(r => { if (!r.ok) throw new Error("Could not fetch the brochure. Please check the internet."); return r.arrayBuffer(); }), personalPage(no, L, name, ph, own, ME.id)]);
    const doc = await PDFLib.PDFDocument.load(base), jpg = await doc.embedJpg(img), pg = doc.addPage([595.28, 841.89]);
    pg.drawImage(jpg, { x: 0, y: 0, width: 595.28, height: 841.89 });
    doc.setTitle("KNPL-7 Event Brochure · " + name); doc.setAuthor("KNPL & ONE");
    return doc.save();
  }
  function availView(no) {
    const t = TEAMS[no - 1];
    const items = Object.keys(D.byCat).flatMap(k => D.byCat[k].filter(it => !it.closed && it.slots - it.taken > 0).map(it => ({ k, it }))).sort((a, b) => (a.it.openAmount ? 1e9 : a.it.rate) - (b.it.openAmount ? 1e9 : b.it.rate));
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
          const list = items.filter(x => x.it.openAmount || (x.it.rate >= a && (!b || x.it.rate <= b)));
          box.innerHTML = list.length ? list.map(({ k, it }) => { const left = it.slots - it.taken, c = CATS[k];
            return `<a class="li" href="${BASE}?team=${no}${ME ? "&by=" + ME.id : ""}&cat=${k}"><span class="d" style="background:${c[1]}"></span><div class="x"><b>${esc(it.name.replace(/^KNPL-7\s+|^KNPL\s+/i, ""))}</b><span>${c[0]} · ${it.openAmount ? "any amount" : left > 1 ? left + " left" : "last one"}</span></div><div class="a">${it.openAmount ? "Any amount" : inr(it.rate)}<small>Sponsor ›</small></div></a>`; }).join("")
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
      <label class="fld">Receipt / screenshot (JPG, PNG or PDF)<input type="file" id="pFile" accept="image/*,application/pdf"></label>
      <p class="note" style="margin:-4px 0 6px">Upload first – the transaction number and date are filled in for you.<span class="ml">ആദ്യം Upload ചെയ്യുക – Transaction Number-ഉം തീയതിയും സ്വയം പൂരിപ്പിക്കും.</span></p>
      <div class="ocr" id="pOcr" hidden></div>
      <label class="fld">Paid on<input type="date" id="pDate" max="${today}" value="${today}"></label>
      <label class="fld">Mode<select id="pMode">${modes.map(m => `<option>${esc(m)}</option>`).join("")}</select></label>
      <label class="fld" id="pUtrL"><span>UTR / reference number</span><input id="pUtr" inputmode="numeric" placeholder="e.g. 6123 4567 8901"></label>
      <label class="fld">Paid by (name)<input id="pPayer" value="${esc((S.owner && S.owner.name) || (ME && ME.n) || "")}"></label>
      <p class="err" id="pErr"></p><button class="btn full" id="pGo">Submit receipt</button>`,
      setup(el) {
        const isCash = m => /cash/i.test(m) || m === modes[2];   // cash to the coordinator: no transaction ID needed
        const relabel = () => { const c = isCash(el.querySelector("#pMode").value); el.querySelector("#pUtrL span").textContent = c ? "Coordinator who received the cash (optional)" : "UTR / reference number";
          const i = el.querySelector("#pUtr"); i.placeholder = c ? "No transaction ID needed for cash" : "e.g. 6123 4567 8901"; i.inputMode = c ? "text" : "numeric"; };
        el.querySelector("#pMode").addEventListener("change", relabel); relabel();
        /* read the receipt in the browser (same reader as the Team Desk) and fill the transaction number, date and mode */
        let ocr = null; const box = el.querySelector("#pOcr");
        const show = (cls, txt) => { box.hidden = false; box.className = "ocr " + cls; box.textContent = txt; };
        el.querySelector("#pFile").addEventListener("change", async e => {
          const f = e.target.files[0]; if (!f) { ocr = null; box.hidden = true; return; }
          if (isCash(el.querySelector("#pMode").value) || !window.KNPLOCR) { ocr = null; box.hidden = true; return; }
          const tok = {}; ocr = { state: "reading", tok }; show("busy", "🔍 Reading your receipt… / Receipt വായിക്കുന്നു…");
          const r = await KNPLOCR.read(f);
          if (!ocr || ocr.tok !== tok) return;
          if (!r.ok) { ocr = { state: "fail" }; return show("muted", "The receipt could not be read automatically. Please type the details. / Receipt സ്വയം വായിക്കാനായില്ല, വിവരങ്ങൾ ടൈപ്പ് ചെയ്യുക."); }
          ocr = { state: "done", r };
          if (!r.utr) return show("bad", "⚠ No transaction number found in this receipt. Please type the UTR, or upload a screenshot that clearly shows the UPI Transaction ID / UTR. / Transaction Number കാണുന്നില്ല – ടൈപ്പ് ചെയ്യുക, അല്ലെങ്കിൽ UTR വ്യക്തമായി കാണുന്ന Screenshot Upload ചെയ്യുക.");
          const got = []; el.querySelector("#pUtr").value = r.utr; got.push("Txn " + r.utr);
          if (r.date && r.date <= today) { el.querySelector("#pDate").value = r.date; got.push("Date " + r.date.split("-").reverse().join("-")); }
          if (r.mode && modes.indexOf(r.mode) >= 0) { el.querySelector("#pMode").value = r.mode; relabel(); got.push(r.mode); }
          let msg = "✔ Filled from the receipt – please check: " + got.join(" · "), warn = false;
          if (r.amount && s.amount && Math.abs(r.amount - s.amount) >= 1) { warn = true; msg += "\nAmount on the receipt is " + inr(r.amount) + ", but " + inr(s.amount) + " is due for this instalment. Please check. / Receipt-ലെ തുക " + inr(r.amount) + ", അടയ്ക്കേണ്ടത് " + inr(s.amount) + "."; }
          show(warn ? "warn" : "good", msg);
        });
        el.querySelector("#pGo").addEventListener("click", async () => {
          const err = el.querySelector("#pErr"), btn = el.querySelector("#pGo"), f = el.querySelector("#pFile").files[0], mode = el.querySelector("#pMode").value, utr = el.querySelector("#pUtr").value;
          err.textContent = "";
          if (ocr && ocr.state === "reading") return err.textContent = "Please wait – the receipt is still being read.";
          if (!isCash(mode) && utr.replace(/\s/g, "").length < 6) return err.textContent = "Please type the UTR / reference number from the payment.";
          if (el.querySelector("#pPayer").value.trim().length < 3) return err.textContent = "Please type who paid.";
          if (!f) return err.textContent = "Please attach the payment screenshot or receipt.";
          btn.disabled = true; btn.innerHTML = `<span class="spin"></span>Uploading…`; KBusy.show("Uploading your receipt…", "Please keep this page open.<br>Receipt upload ആകുന്നു – പേജ് അടയ്ക്കരുത്.");
          try {
            const file = await compress(f, S.maxMb || 5);
            const S2 = await tdApi("teamDeskPay", code, { type: s.code, paidOn: el.querySelector("#pDate").value, mode, utr, payer: el.querySelector("#pPayer").value, note: "Sent from the Sponsorship Log", file });
            toast("Submitted ✓ The committee will check and approve.");
            popView(); depDraw(depBox, no, code, S2);
          } catch (e) { err.textContent = e.message; }
          finally { KBusy.hide(); btn.disabled = false; btn.textContent = "Submit receipt"; }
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
  const loadData = () => fetchRaw().then(build);
  const run = () => loadData().then(d => { D = d; render(); }).catch(() => { if (!D) $("#tiles").innerHTML = `<div class="empty" style="grid-column:1/-1">Could not read the sponsorships just now. <button class="btn sm" onclick="location.reload()">Try again</button></div>`; });
  (async () => {
    $("#tiles").innerHTML = Array.from({ length: 18 }, () => `<div class="tile sk"></div>`).join("");
    const pp = loadPlayers().catch(() => {});
    const c0 = cachedRaw(); let early = false;
    if (c0) { try { D = build(c0); await pp; render(); $("#upd").textContent = "Updating…"; early = true; } catch (e) { D = null; } }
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
