/* KNPL-7 sponsorship page: one guided, screen-sized flow for all six categories.
   Thuppan and Shankaran guide the sponsor: Welcome → Choose → Your name → Pay → Thank you.
   Bookings go to the same backends as the category portals (receipts and posters stay there). */
(function () {
  "use strict";
  /* ---------- old links keep working ---------- */
  const qs = new URLSearchParams(location.search);
  const DIRS = { CD: "cover-drive/", FL: "flick/", SD: "straight-drive/", PB: "poster-boy/", AM: "annadanam-mithra/", OT: "others/" };
  const rq = (qs.get("receipt") || "").toUpperCase(), pk = (qs.get("pick") || "").toUpperCase();
  if (rq || pk || qs.get("preview")) {
    const m = (rq.match(/^KNPL7-([A-Z]{2})-/) || [])[1] || pk.slice(0, 2) || "CD";
    location.replace((DIRS[m] || DIRS.CD) + location.search); return;
  }

  const MULTI = "https://script.google.com/macros/s/AKfycbzIXS5l4ne_7SlZZnJcRdCENAayBASFSYH6sMzr0hBCto30iGjs1qUxXb6ykdfC1Ds/exec";
  const CATS = [
    { key: "AM", name: "Annadanam Mithra", title: "Annadanam Mithra", c: "#7fc96b", from: 32, band: "₹32 – ₹300 per unit", unit: "unit", direct: true,
      what: "Rice, dal, milk, coconut and more for every meal of KNPL-7. Give even a single packet.", ml: "അന്നദാനം മഹാദാനം",
      api: MULTI, cat: "AM", pdf: "KNPL-7_Sponsorship_Brochure_5_ANNADANAM_MITHRA.pdf", one: "" },
    { key: "SD", name: "Straight Drive", title: "Straight Drive", c: "#35c4b5", from: 500, band: "₹500 – ₹750",
      what: "Star of the Match, Game Changer, Salute, Russet Cap, match balls and officials.",
      api: MULTI, cat: "SD", pdf: "KNPL-7_Sponsorship_Brochure_3_STRAIGHT_DRIVE.pdf", one: "KNPL-7_OnePager_3_STRAIGHT_DRIVE.pdf" },
    { key: "FL", name: "Flick", title: "The Flick", c: "#f08a3c", from: 1000, band: "₹1,000 – ₹3,000",
      what: "Your name on a match, a breakfast or a special season award.",
      api: "https://script.google.com/macros/s/AKfycby1VzRbBVcU8t_I7YYQqL1E8Hskmt9ZgBZDSpMDOAwudSc0bIzQBlsmZ592Xzc_iSkgyQ/exec", cat: "",
      pdf: "KNPL-7_Sponsorship_Brochure_2_FLICK.pdf", one: "KNPL-7_OnePager_2_FLICK.pdf" },
    { key: "PB", name: "Poster Boy", title: "The KNPL Poster Boy", c: "#a98bff", from: 1000, band: "₹1,000 – ₹25,000",
      what: "Your brand on the auction, contests, Dream XI, FlexCard, Thuppan and the live telecast.",
      api: MULTI, cat: "PB", pdf: "KNPL-7_Sponsorship_Brochure_4_THE_KNPL_POSTER_BOY.pdf", one: "KNPL-7_OnePager_4_THE_KNPL_POSTER_BOY.pdf" },
    { key: "CD", name: "Cover Drive", title: "Cover Drive", c: "#e8b84a", from: 4000, band: "₹4,000 – ₹1,50,000",
      what: "Trophies, title prizes, SAHAYOG & FARMRISE, team jerseys, lunch and season awards.",
      api: "https://script.google.com/macros/s/AKfycbzhb0N02RyK_lLfsMxQCooY_BRN1MtGhnVCVc7Wn4w6RtdVdPc30k3QaJs4gzgSkEOF/exec", cat: "",
      pdf: "KNPL-7_Sponsorship_Brochure_1_COVER_DRIVE.pdf", one: "KNPL-7_OnePager_1_COVER_DRIVE.pdf" },
    { key: "OT", name: "Others", title: "Others · General sponsorship", c: "#9aa5b1", from: 1, band: "Any amount", direct: true, open: true,
      what: "Not sure what to pick? Give any amount you like, from ₹1, towards KNPL-7 and SAHAYOG.", ml: "ഇഷ്ടമുള്ള തുക നൽകാം",
      api: MULTI, cat: "OT", pdf: "", one: "" }
  ];
  const TEAMS = [
    ["Devils Of Chitrakoot", "Balamurali E"], ["Ayodhya Warriors", "Deepu M"], ["Spartans Of Nalanda", "Dileep Mampally"], ["Mighty Mithilas", "Hareesh Govind"],
    ["Kalinga United", "Hareesh Kumar G N"], ["Kurukshetra Yodhas", "Hari Govind N"], ["Jaguars Of Jhansi", "Hari T R"], ["Knights Of Kanchi", "Haridas CMP"],
    ["Kombans Of Pataleeputhra", "Ivish Kumar"], ["Kaaliyanz Of Dwaraka", "Jithin Narayanan"], ["Madhura Mavericks", "Krishnadas M N"], ["Panchaala Panthers", "Midhun Panthavoor"],
    ["Gandhara Giants", "Nikhil S"], ["Vamos Vrindavan", "Praveen Kumar M"], ["Guardians Of Kamboja", "Sunil Narayanan"], ["Varahas Of Vijayanagara", "Umesh Krishna"]
  ].map((t, i) => ({ no: i + 1, name: t[0], owner: t[1], logo: "assets/teams/t" + String(i + 1).padStart(2, "0") + ".png" }));
  const DIRECT = "Direct - KNPL Sponsorship Desk";
  const PAY = { bank: "Canara Bank", name: "ONE (Organization For Namboodiris Evolution)", acno: "120040460298", ifsc: "CNRB0007457", branch: "PATTIKKAD",
    upi: "339980003460298@cnrb", upiName: "ONE ORGANIZATION FOR NAMBOODIRIS EVOLUT", mc: "8398" };
  const TARGET = 50000;
  const META = window.KNPL_ITEMS || {};

  const $ = s => document.querySelector(s);
  const inr = n => "₹" + Math.round(n).toLocaleString("en-IN");
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const isPhone = () => window.matchMedia("(max-width:760px)").matches || /Android|iPhone|iPad/i.test(navigator.userAgent);
  const catOf = k => CATS.find(c => c.key === k);

  const INV = (qs.get("inv") || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  const RANGE = { min: Math.max(0, +qs.get("min") || 0), max: Math.max(0, +qs.get("max") || 0) };
  const sent = {};
  function track(ev, extra) {   // tells the inviting franchise how far the sponsor got (Team Desk ▸ Follow up)
    if (!INV || (ev !== "submit" && sent[ev])) return; sent[ev] = 1;
    try { fetch(MULTI, { method: "POST", keepalive: true, body: JSON.stringify(Object.assign({ action: "track", inv: INV, ev }, extra || {})) }).catch(() => {}); } catch (e) {}
  }
  const S = { useRange: !!RANGE.max, screen: "welcome", team: null, data: {}, loaded: false, failed: false, cat: null, cart: {}, jersey: [], page: 0,
    me: { name: "", mobile: "", email: "" }, by: null, players: [], illams: {}, files: { logo: null, proof: null }, pay: { mode: "UPI", ref: "" }, result: null, showQr: false };

  /* ---------- toast + sheet ---------- */
  function toast(m) { const t = $("#toast"); t.textContent = m; t.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("show"), 3200); }
  function sheet(html) { $("#sheetCard").innerHTML = html; $("#sheet").hidden = false; }
  function closeSheet() { $("#sheet").hidden = true; }
  $("#sheet").addEventListener("click", e => { if (e.target.id === "sheet" || e.target.closest("[data-close]")) closeSheet(); });

  /* ---------- data ---------- */
  async function load() {
    const jobs = [
      fetch(MULTI + "?action=all&t=" + Date.now(), { quiet: true }).then(r => r.json()).then(d => { if (d.ok) Object.keys(d.cats).forEach(k => S.data[k] = d.cats[k].items); }),
      ...CATS.filter(c => !c.cat).map(c => fetch(c.api + "?action=status&t=" + Date.now(), { quiet: true }).then(r => r.json()).then(d => { if (d.ok) S.data[c.key] = d.items; }))
    ].map(p => p.catch(() => {}));
    const before = JSON.stringify(S.data);
    await Promise.all(jobs);
    try { if (Object.keys(S.data).length) localStorage.setItem("knpl_hub_data_v1", JSON.stringify(S.data)); } catch (e) {}
    const same = S.loaded && before === JSON.stringify(S.data);
    S.loaded = true; S.failed = !Object.keys(S.data).length;
    const cq = (qs.get("cat") || "").toUpperCase();   // ?team=N&cat=SD opens that category straight away (links from the Sponsorship Log)
    if (cq && !S.catJumped && S.team && catOf(cq) && S.data[cq] && S.screen === "welcome") { S.catJumped = true; S.cat = cq; go("items"); return; }
    if (!same && !/INPUT|SELECT|TEXTAREA/.test((document.activeElement || {}).tagName || "") && ["choose", "items", "welcome"].includes(S.screen)) render();
  }
  /* ---------- players (for "I'm a player" and "who invited you?") ---------- */
  const PHOTO = id => "https://knplseason7.github.io/knpl7/auction/th/" + id + ".webp";
  const BY = (qs.get("by") || "").toUpperCase().replace(/[^A-Z0-9-]/g, "");
  let playersP = null;
  function loadPlayers() {
    if (playersP) return playersP;
    const live = fetch("https://knplseason7.github.io/knpl7/auction/k7squads.json?t=" + Date.now()).then(r => r.json())
      .then(d => d.teams.flatMap((t, i) => t.pl.map(x => ({ id: x[0], n: (d.p[x[0]] || {}).n || x[0], t: i + 1, r: x[1] }))));
    playersP = live.catch(() => fetch("hub/squads.json").then(r => r.json()).then(d => d.pl.map(x => ({ id: x[0], n: x[1], t: x[2], r: x[3] }))))
      .then(list => { S.players = list.filter(x => x.n); return S.players; }).catch(() => (S.players = []));
    fetch(MULTI + "?action=illams").then(r => r.json()).then(d => { if (d.ok) { S.illams = d.illams; if (!$("#sheet").hidden && $("#pq")) findPlayers();
      document.querySelectorAll(".pl[data-me]").forEach(b => { const il = S.illams[b.dataset.me], sm = b.querySelector(".pi small"); if (il && sm) sm.textContent = il; }); } }).catch(() => {});
    return playersP;
  }
  const pById = id => S.players.find(x => x.id === id);
  const teamOf = pl => TEAMS[pl.t - 1];
  const roleTxt = r => ({ O: "Owner", D: "Drafted", S: "" }[r] || "");
  function pCard(pl, act) {
    const t = teamOf(pl), il = S.illams[pl.id];
    return `<button class="pl" ${act}="${pl.id}"><img class="ph" src="${PHOTO(pl.id)}" alt="" loading="lazy" onerror="this.src='assets/knpl-logo.png'">
      <span class="pi"><b>${esc(pl.n)}</b><small>${il ? esc(il) : "&nbsp;"}</small><span class="pt"><img src="${t.logo}" alt="">${esc(t.name)}${roleTxt(pl.r) ? " · " + roleTxt(pl.r) : ""}</span></span><i>›</i></button>`;
  }
  function setBy(pl) {
    S.by = pl || null;
    const u = new URLSearchParams(location.search); if (pl) u.set("by", pl.id); else u.delete("by");
    history.replaceState(history.state, "", location.pathname + (u.toString() ? "?" + u : ""));
  }

  function tally(teamName) {
    let conf = 0, pend = 0;
    CATS.forEach(c => (S.data[c.key] || []).forEach(it => (it.sponsors || []).forEach(s => {
      const jer = /jersey/i.test(it.name);   // jersey sponsorship counts as amount − ₹4,900 (14 × ₹350), for the team whose jersey it is
      if ((jer ? (s.jerseyTeam || s.team) : s.team) !== teamName) return;
      const v = it.openAmount ? (Number(s.amount) || 0) : (s.qty || 1) * (jer ? Math.max(0, it.rate - 4900) : it.rate); if (s.confirmed) conf += v; else pend += v;
    })));
    return { conf, pend };
  }
  const left = it => Math.max(0, it.slots - it.taken);
  const capOf = it => it.openAmount ? (it.maxAmount || 500000) : left(it);   // an open-amount item takes any rupee amount
  const isOff = it => left(it) === 0 || it.closed;
  const inRange = it => !S.useRange || it.openAmount || (it.rate <= RANGE.max && (it.rate >= RANGE.min || (it.slots > 1 && it.rate * left(it) >= RANGE.min)));
  const listOf = k => (S.data[k] || []).filter(inRange);
  const nm = it => (META[it.code] && META[it.code].n) || it.name.replace(/^KNPL-7 /, "");

  /* ---------- guide (mascot + bubble + buttons) ---------- */
  function guide(who, text, ml, buttons) {
    const T = who === "T";
    $("#buddyImg").src = T ? "hub/m/thuppan-head.png" : "hub/m/shankaran-head.png";
    $("#buddyFull").src = T ? "hub/m/thuppan.png" : "hub/m/shankaran.png";
    $("#buddyName").textContent = T ? "Thuppan" : "Shankaran";
    $("#bubble").innerHTML = text + (ml ? `<span class="ml">${ml}</span>` : "");
    $("#cta").innerHTML = buttons || "";
  }
  function setDots() {
    const order = ["choose", "details", "pay", "thanks"], map = { welcome: -1, choose: 0, items: 0, details: 1, pay: 2, thanks: 3 }, i = map[S.screen];
    document.querySelectorAll("#dots li").forEach((li, j) => { li.classList.toggle("on", j === i); li.classList.toggle("done", j < i); });
    $("#backBtn").hidden = S.screen === "welcome" || S.screen === "thanks";
    document.documentElement.style.setProperty("--c", S.cat ? catOf(S.cat).c : "#e9b949");
  }

  /* ---------- navigation ---------- */
  function go(screen, push = true) {
    S.screen = screen; if (screen === "items") S.page = 0;
    if (push) history.pushState({ screen, cat: S.cat }, "", location.search || location.pathname);
    render();
  }
  window.addEventListener("popstate", e => {
    const st = e.state || { screen: "welcome" };
    if (S.screen === "thanks") { history.pushState({ screen: "thanks" }, ""); return; }
    S.screen = st.screen; if (st.cat) S.cat = st.cat; render();
  });
  $("#backBtn").addEventListener("click", () => history.back());

  function render() {
    setDots();
    const f = { welcome: vWelcome, choose: vChoose, items: vItems, details: vDetails, pay: vPay, thanks: vThanks }[S.screen];
    f();
  }

  /* ---------- 1. welcome ---------- */
  function vWelcome() {
    const t = S.team;
    if (!t && !S.skipTeam) return vGate();
    let teamHtml = "";
    if (t) {
      let x = S.loaded ? tally(t.name) : null;
      if (x && x.conf + x.pend >= TARGET) x = null;   // target met: show no progress, so nobody feels the team needs no more help
      teamHtml = `<div class="teamcard"><img src="${t.logo}" alt=""><div class="t"><small>You are supporting</small><b>${esc(t.name)}</b>
        ${x ? `<small>${inr(x.conf + x.pend)} raised${x.conf + x.pend >= TARGET ? " · target reached 🎉" : " of " + inr(TARGET) + " target"}</small><div class="bar"><i style="width:${Math.min(100, x.conf / TARGET * 100)}%"></i><i class="p" style="width:${Math.min(100, x.pend / TARGET * 100)}%"></i></div>` : `<small>Franchise owner: ${esc(t.owner)}</small>`}
        </div><button class="linkish" data-act="team">change</button></div>`;
      if (S.by) teamHtml += `<div class="bychip"><img src="${PHOTO(S.by.id)}" alt="" onerror="this.src='assets/knpl-logo.png'"><span>Invited by <b>${esc(S.by.n)}</b>${S.illams[S.by.id] ? " · " + esc(S.illams[S.by.id]) : ""}</span></div>`;
    }
    $("#stage").innerHTML = `<section class="scr welcome${S.by ? " hasby" : ""}">
      <img class="logo" src="assets/knpl-logo.png" alt="KNPL">
      <div><h1 class="h1">Namaskaram, and <span>thank you</span> for being here.</h1>
      <p class="ml">നമസ്കാരം! KNPL-ലേക്ക് സ്വാഗതം.</p></div>
      <p class="thanks">KNPL is our own league, built by our community for our community. Whatever you give, a packet of milk or the Champions Trophy, becomes part of Season 7, and we will remember it with gratitude.</p>
      <p class="facts"><b>16</b> teams · <b>248</b> players · <b>47</b> matches · <b>11–14 Feb 2027</b>, Angamaly</p>
      ${teamHtml || `<button class="linkish" data-act="iamsponsor">Invited by a KNPL player? Tap to find him</button>`}
    </section>`;
    guide("T", "Namaskaram! I'm <b>Thuppan</b>. Shankaran and I will walk you through. It takes about two minutes, and every step is on one screen.",
      "", `<button class="btn main" data-act="start">Let's begin 🙏</button>`);
  }

  /* first screen of the common link: player or sponsor? */
  function vGate() {
    $("#stage").innerHTML = `<section class="scr welcome gate">
      <img class="logo" src="assets/knpl-logo.png" alt="KNPL">
      <div><h1 class="h1">Namaskaram! <span>Welcome</span> to KNPL Season 7</h1>
      <p class="ml">നമസ്കാരം! KNPL സീസൺ 7-ലേക്ക് സ്വാഗതം.</p></div>
      <div class="pick2">
        <button class="choice" data-act="iamplayer"><i>🏏</i><b>I’m a KNPL-7 player</b><span>Get my team’s link to share with sponsors</span><span class="ml">എന്റെ ടീമിന്റെ Sponsorship link എടുക്കാം</span></button>
        <button class="choice gold" data-act="iamsponsor"><i>🙏</i><b>I’d like to sponsor</b><span>Find the player who told you, then choose your gift</span><span class="ml">എന്നെ അറിയിച്ച കളിക്കാരനെ കണ്ടെത്തി Sponsor ചെയ്യാം</span></button>
      </div>
      <a class="choice wide" href="log/"><i>📊</i><b>Team progress · Caution deposit</b><span>Every team’s progress · Owners: caution deposit · Players: open sponsorships</span><span class="ml">എല്ലാ team-ന്റെയും Sponsorship നില, Caution deposit</span></a>
      <p class="facts"><b>16</b> teams · <b>248</b> players · <b>47</b> matches · <b>11–14 Feb 2027</b>, Angamaly</p>
    </section>`;
    guide("T", "Namaskaram! I’m <b>Thuppan</b>. Are you a <b>player</b> sharing this link, or a <b>well-wisher</b> who’d like to sponsor? Tap one.",
      "കളിക്കാരനാണോ, Sponsor ആണോ? ഒന്ന് തിരഞ്ഞെടുക്കൂ.", "");
  }

  /* ---------- 2. choose a category ---------- */
  function vChoose() {
    if (!S.loaded) { $("#stage").innerHTML = `<div class="loading"><div><div class="spin"></div>Getting the latest open slots…</div></div>`; guide("S", "One moment, I'm checking which slots are still open…", "", ""); return; }
    const rn = S.useRange ? `<p class="sub" style="margin:-6px 0 10px">Showing options from <b>${inr(RANGE.min)}</b> to <b>${inr(RANGE.max)}</b>${S.team ? ", suggested by " + esc(S.team.name) : ""}. <button class="linkish" data-act="allrange">Show all options</button></p>` : "";
    $("#stage").innerHTML = `<section class="scr"><h2 class="h2">How would you like to help?</h2><p class="sub">Six simple ways. Pick the one that feels right for you.</p>${rn}
      <div class="cats">${CATS.filter(c => (!c.open || S.data[c.key]) && (!S.useRange || listOf(c.key).some(i => !isOff(i)))).map(c => {
        const its = listOf(c.key), open = its.filter(i => !isOff(i)).length;
        return `<button class="cat" style="--cc:${c.c}" data-cat="${c.key}"><span class="k">${esc(c.name)}</span><div class="tx"><div class="n">${esc(c.title)}</div>
          <div class="p">from ${inr(c.from)}</div></div><div class="w">${esc(c.what)}</div>
          <span class="left">${its.length ? open + " of " + its.length + " open" : ""}</span><span class="go">Choose →</span></button>`;
      }).join("")}</div></section>`;
    guide("S", (S.by ? `Thank you! Your gift will count for <b>${esc(teamOf(S.by).name)}</b>, invited by <b>${esc(S.by.n)}</b>. ` : S.team ? `Your gift will count for <b>${esc(S.team.name)}</b>. ` : "") + "I'm <b>Shankaran</b>. There is something here for everyone, from <b>₹32</b> for a packet of milk to the Champions Trophy.",
      "", "");
    if (S.failed) toast("Couldn't reach the live slots. Please check your internet and try again.");
  }

  /* ---------- 3. items of a category ---------- */
  function vItems() {
    const c = catOf(S.cat), its = S.data[c.key];
    if (!its) { go("choose", false); return; }
    $("#stage").innerHTML = `<section class="scr"><div class="ihead"><div><h2 class="h2">${esc(c.title)}</h2><p class="sub">${esc(c.what)}</p></div></div>
      <div class="items" id="items"></div><div class="pager" id="pager"></div></section>`;
    fillItems();
    itemsGuide();
  }
  function itemsGuide() {
    const c = catOf(S.cat), n = cartLines(), tot = cartTotal();
    const msg = n.length ? `Lovely choice! <b>${n.length}</b> selected · <b>${inr(tot)}</b>. Add more or tap Continue.`
      : c.key === "AM" ? "Tap a provision and choose how many. Even <b>one packet of milk</b> feeds someone at KNPL-7." : "Tap what you'd like to support. You can choose more than one.";
    guide("T", msg, c.key === "AM" ? "ഒരു പിടി അരി പോലും വലിയ സഹായമാണ്." : "",
      `<button class="btn main" data-act="details" ${n.length ? "" : "disabled"}>Continue${n.length ? " · " + inr(tot) : ""} →</button>`);
  }
  function fillItems() {
    const box = $("#items"); if (!box) return;
    const c = catOf(S.cat), all = listOf(c.key);
    const w = box.clientWidth, cols = w >= 960 ? 3 : w >= 600 ? 2 : 1, ih = cols === 1 ? 108 : 124, gap = 10;
    const rows = Math.max(1, Math.floor((box.clientHeight + gap) / (ih + gap))), per = rows * cols, pages = Math.ceil(all.length / per);
    if (S.page >= pages) S.page = pages - 1;
    const used = Math.min(rows, Math.ceil(Math.min(all.length, per) / cols)) || 1;
    const fit = Math.floor((box.clientHeight - gap * (used - 1)) / used);
    box.style.gridTemplateColumns = `repeat(${cols},1fr)`; box.style.gridAutoRows = Math.max(ih, Math.min(fit, Math.round(ih * 1.35))) + "px";
    box.innerHTML = all.slice(S.page * per, S.page * per + per).map(card).join("");
    $("#pager").innerHTML = pages > 1 ? `<button data-pg="-1" ${S.page ? "" : "disabled"} aria-label="Previous">‹</button><span>${S.page + 1} of ${pages} · ${all.length} options</span><button data-pg="1" ${S.page < pages - 1 ? "" : "disabled"} aria-label="Next">›</button>` : "";
  }
  function card(it) {
    const m = META[it.code] || {}, c = catOf(S.cat), sel = S.cart[it.code] || 0, l = left(it), off = isOff(it);
    const conf = (it.sponsors || []).filter(s => s.confirmed), wait = (it.sponsors || []).some(s => !s.confirmed);
    let state;
    if (it.closed && l) state = `<span class="badge closed">Booking closed</span>`;
    else if (!l) state = wait ? `<span class="badge wait">⏳ Under approval</span>` : `<span class="badge ok">✓ Sponsored${conf[0] ? " · thank you, " + esc(conf[0].name).slice(0, 26) : ""}</span>`;
    else state = it.openAmount ? `<span>Open to all</span>` : it.slots > 1 ? `<span>${l} of ${it.slots} open</span>` : `<span>Open</span>`;
    let ctl = "";
    if (!off) {
      if (it.openAmount) ctl = `<div class="qty open" data-q="${it.code}"><span style="padding:0 6px;font-weight:700">₹</span><input class="qn" type="number" inputmode="numeric" min="0" max="${capOf(it)}" value="${sel || ""}" placeholder="Amount" style="width:96px" data-qn="${it.code}" aria-label="Amount you would like to give"></div>`;
      else if (it.perTeam) ctl = `<button class="btn soft small" data-jersey="${it.code}">${sel ? sel + " team" + (sel > 1 ? "s" : "") : "Choose teams"}</button>`;
      else if (it.slots > 1) ctl = `<div class="qty" data-q="${it.code}"><button data-d="-1" aria-label="Less">−</button><input class="qn" type="number" inputmode="numeric" min="0" max="${l}" value="${sel}" data-qn="${it.code}" aria-label="How many"><button data-d="1" aria-label="More">+</button></div>`;
      else ctl = `<span class="tick">${sel ? "✓" : ""}</span>`;
    }
    const unit = m.u ? " / " + m.u : it.slots > 1 ? " each" : "";
    return `<div class="it ${sel ? "sel" : ""} ${off ? "off" : ""}" data-code="${it.code}">
      <div class="row1"><div class="nm">${m.ml ? `<span class="ml">${esc(m.ml)}</span>` : ""}${esc(nm(it))}</div><div class="rt">${it.openAmount ? "Any amount" : inr(it.rate)}<small>${it.openAmount ? "" : esc(unit)}</small></div></div>
      <div class="ds">${esc(m.d || "")}</div>
      <div class="ft">${state}<span class="sp"></span>${ctl}</div></div>`;
  }
  function cartLines() {
    const its = S.cat ? S.data[S.cat] || [] : [];
    return its.filter(i => S.cart[i.code]).map(i => ({ code: i.code, name: nm(i), qty: S.cart[i.code], rate: i.openAmount ? S.cart[i.code] : i.rate, amount: i.openAmount ? S.cart[i.code] : S.cart[i.code] * i.rate, teams: i.perTeam ? S.jersey.slice() : null }));
  }
  const cartTotal = () => cartLines().reduce((a, l) => a + l.amount, 0);
  function setQty(code, n) {
    const it = (S.data[S.cat] || []).find(i => i.code === code); if (!it || isOff(it)) return;
    n = Math.max(0, Math.min(Math.floor(+n || 0), capOf(it)));
    if (n) S.cart[code] = n; else delete S.cart[code];
    if (n) track("choose", { cat: S.cat });
    fillItems(); itemsGuide();
  }
  function jerseyPicker(code) {
    const it = S.data[S.cat].find(i => i.code === code), taken = {};
    (it.sponsors || []).forEach(s => { if (s.jerseyTeam) taken[s.jerseyTeam] = s.name; });
    const draft = new Set(S.jersey);
    const paint = () => sheet(`<div class="sheet-head"><div><h3>${esc(nm(it))}</h3><p class="sub" style="margin:0">${inr(it.rate)} per team · tap the teams you'd like to support</p></div><button class="icon-btn" data-close>×</button></div>
      <div class="teams">${TEAMS.map(t => `<button class="tm ${draft.has(t.name) ? "on" : ""}" data-jt="${esc(t.name)}" ${taken[t.name] ? "disabled" : ""}><img src="${t.logo}" alt="">${esc(t.name)}${taken[t.name] ? "<small>taken</small>" : ""}</button>`).join("")}</div>
      <div class="row-btns" style="margin-top:12px;justify-content:flex-end"><span class="sub" style="margin:auto auto auto 0">${draft.size ? draft.size + " × " + inr(it.rate) + " = <b>" + inr(draft.size * it.rate) + "</b>" : ""}</span><button class="btn main" data-jdone>Done</button></div>`);
    paint();
    $("#sheetCard").onclick = e => {
      const b = e.target.closest("[data-jt]");
      if (b && !b.disabled) { const n = b.dataset.jt; draft.has(n) ? draft.delete(n) : draft.add(n); paint(); }
      if (e.target.closest("[data-jdone]")) {
        S.jersey = TEAMS.map(t => t.name).filter(n => draft.has(n));
        if (S.jersey.length) { S.cart[code] = S.jersey.length; track("choose", { cat: S.cat }); } else delete S.cart[code];
        closeSheet(); $("#sheetCard").onclick = null; fillItems(); itemsGuide();
      }
    };
  }

  /* ---------- 4. your name ---------- */
  function vDetails() {
    const c = catOf(S.cat), t = S.team;
    track("form", { cat: S.cat });
    const teamOpts = `<option value="">Choose the franchise</option>` + TEAMS.map(x => `<option ${t && t.name === x.name ? "selected" : ""}>${esc(x.name)}</option>`).join("") +
      (c.direct ? `<option value="${DIRECT}" ${!t && S.me.team === DIRECT ? "selected" : ""}>No franchise – directly to KNPL</option>` : "");
    $("#stage").innerHTML = `<section class="scr"><form class="form" id="fDetails" novalidate>
      <div><h2 class="h2">May we know your name?</h2><p class="sub">${c.key === "AM" ? "Your name goes on the Annadanam Mithra Wall and your receipt." : "Your name goes on your receipt, your sponsor poster and our thank-you."}</p></div>
      <label class="f">Your name or company, as you'd like it shown
        <input name="name" required maxlength="80" autocomplete="name" value="${esc(S.me.name)}" placeholder="e.g. Sreedevi & family / Sree Traders"></label>
      <div class="two">
        <label class="f">Mobile (WhatsApp) <input name="mobile" required inputmode="tel" maxlength="16" autocomplete="tel" value="${esc(S.me.mobile)}" placeholder="10-digit mobile"></label>
        <label class="f">Supporting which franchise? <select name="team" required>${teamOpts}</select></label>
      </div>
      <div class="two">
        <label class="f">E-mail <em>(optional, for the receipt)</em><input name="email" type="email" maxlength="120" autocomplete="email" value="${esc(S.me.email)}"></label>
        ${c.key === "AM" ? "" : `<label class="file"><input type="file" name="logo" accept="image/png,image/jpeg,image/webp"><img id="logoPrev" alt="" ${S.files.logo ? `src="${S.files.logo.data}"` : "hidden"}><span><b>Add your logo</b> <em style="color:var(--muted)">(optional, for your poster)</em></span></label>`}
      </div>
      ${c.open ? `<label class="f">Where would you like it used? <em>(optional)</em>
        <select name="pref"><option value="">No preference – use it where it helps most</option><option>Cover Drive – trophies, prizes, jerseys, awards</option><option>The Flick – matches, breakfast, season awards</option><option>Straight Drive – match awards, balls, officials</option><option>Poster Boy – auction, contests, telecast</option><option>Annadanam Mithra – food for everyone</option><option value="idea">Something else – my own idea</option></select></label>
        <label class="f" id="ideaW" style="display:none">Your idea <input name="idea" maxlength="80" placeholder="e.g. ground decoration, first-aid, prizes for kids"></label>` : ""}
      <p class="err" id="dErr"></p></form></section>`;
    const f = $("#fDetails");
    if (c.open) { const pf = f.elements.pref, iw = $("#ideaW"); if (S.pref) { pf.value = S.pref.head; f.elements.idea.value = S.pref.idea || ""; }
      const sync = () => { iw.style.display = pf.value === "idea" ? "" : "none"; }; pf.addEventListener("change", sync); sync(); }
    if (S.me.team) f.elements.team.value = S.me.team;
    const lg = f.querySelector("[name=logo]");
    if (lg) lg.addEventListener("change", async () => {
      const file = lg.files[0]; if (!file) return;
      if (file.size > 5 * 1024 * 1024) { toast("Please choose a logo smaller than 5 MB."); lg.value = ""; return; }
      S.files.logo = await readFile(file); const p = $("#logoPrev"); p.src = S.files.logo.data; p.hidden = false;
    });
    f.addEventListener("submit", e => { e.preventDefault(); toPay(); });
    guide("S", "Just three things: your <b>name</b>, <b>mobile</b> and the <b>franchise</b> that invited you. We use them only to send your receipt and to thank you.", "",
      `<button class="btn main" data-act="topay">Continue to pay →</button>`);
  }
  function toPay() {
    const f = $("#fDetails"); let bad = null;
    const E = f.elements, v = { name: E.name.value.trim(), mobile: E.mobile.value.trim(), team: E.team.value, email: E.email.value.trim() };
    [["name", v.name.length >= 2], ["mobile", v.mobile.replace(/\D/g, "").length >= 10], ["team", !!v.team], ["email", !v.email || /^\S+@\S+\.\S+$/.test(v.email)]].forEach(([k, ok]) => {
      E[k].classList.toggle("bad", !ok); if (!ok && !bad) bad = E[k];
    });
    if (bad) { $("#dErr").textContent = "Please check the highlighted box."; bad.focus(); return; }
    S.me = v;
    if (E.pref) S.pref = { head: E.pref.value, idea: E.idea.value.trim() };
    go("pay");
  }
  function readFile(file) { return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res({ name: file.name, type: file.type, size: file.size, data: r.result }); r.onerror = rej; r.readAsDataURL(file); }); }

  /* ---------- 5. pay ---------- */
  /* Pay to ONE's official UPI QR / UPI ID (no "open UPI app" button: UPI apps treat such web-page payment links as
   * unverified merchant payments and often stop them with "limit exceeded", so the sponsor scans or types the ID). */
  function vPay() {
    const tot = cartTotal(), lines = cartLines(), phone = isPhone(), amt = String(Math.round(tot));
    const sum = lines.map(l => `${esc(l.name)}${l.qty > 1 ? " × " + l.qty : ""}`).join(" · ");
    const cp = (v, label, done) => `<button type="button" class="cpy" data-copy="${esc(v)}" data-done="${esc(done)}">${label}</button>`;
    $("#stage").innerHTML = `<section class="scr"><div class="pay">
      <div class="paybox" id="paybox"><span class="sub" style="margin:0">Your gift to KNPL Season 7</span>
        <div class="amtrow"><div class="amt">${inr(tot)}</div>${cp(amt, "Copy amount", "Amount copied ✓ · തുക copy ചെയ്തു")}</div>
        <div class="sumline">${sum}</div>
        <div class="qrrow"><div class="qr"><img src="assets/upi-qr.png" alt="UPI QR code of ONE (Organization For Namboodiris Evolution)"></div>
          <div class="qrside"><div class="payto">Pay to <b>ONE</b>${phone ? "" : " (Organization For Namboodiris Evolution)"} · Canara Bank</div>
            <div class="upirow"><span class="upiid">${PAY.upi}</span>${cp(PAY.upi, "Copy UPI ID", "UPI ID copied ✓ · UPI ID copy ചെയ്തു")}</div>
            ${phone ? `<a class="btn soft small" href="assets/upi-qr.png" download="ONE-KNPL7-UPI-QR.png">⬇ Save QR</a>` : ""}</div></div>
        <ol class="howpay">
          ${phone ? `<li><b>Copy UPI ID</b> → GPay / PhonePe → <b>Pay UPI ID</b> → paste. Or <b>Save QR</b> → <b>Scan</b> → pick it from gallery.</li>`
          : `<li><b>Scan the QR</b> with GPay, PhonePe, Paytm or any UPI app.</li>`}
          <li>Enter <b>${inr(tot)}</b> and pay. The name shown should be <b>ONE</b>.<span class="ml">UPI ID copy ചെയ്ത് (അല്ലെങ്കിൽ QR scan ചെയ്ത്) ${inr(tot)} pay ചെയ്യുക.</span></li>
        </ol>
        <details class="bankd"${phone ? "" : " open"}><summary>Bank transfer (NEFT / IMPS)</summary>
          <dl class="bank"><dt>A/c name</dt><dd>${PAY.name}</dd><dt>A/c no</dt><dd>${PAY.acno} ${cp(PAY.acno, "Copy", "Account number copied ✓")}</dd><dt>IFSC</dt><dd>${PAY.ifsc} ${cp(PAY.ifsc, "Copy", "IFSC copied ✓")}</dd><dt>Branch</dt><dd>${PAY.bank}, ${PAY.branch}</dd></dl></details>
      </div>
      <form class="form" id="fPay" novalidate style="align-content:center">
        <div class="hide-sm"><h2 class="h2" style="font-size:clamp(18px,3vw,24px)">After paying, tell us the reference</h2><p class="sub" style="margin:0">It is shown in your UPI app after payment (12-digit UTR / UPI Ref No).</p></div>
        <label class="f" id="refL">After paying, type the UPI reference (UTR) <input name="ref" required maxlength="60" autocomplete="off" value="${esc(S.pay.ref)}" placeholder="12-digit number from your UPI app"></label>
        <div class="two keep"><label class="f">Paid by <select name="mode">${["UPI", "Bank transfer", "Cash to team coordinator", "Cheque"].map(m => `<option ${S.pay.mode === m ? "selected" : ""}>${m}</option>`).join("")}</select></label>
          <label class="file"><input type="file" name="proof" accept="image/*,application/pdf"><span>📎 <b>Screenshot</b> <em style="color:var(--muted)">(optional · fills the UTR)</em> <span id="proofName">${S.files.proof ? esc(S.files.proof.name) : ""}</span></span></label></div>
        <p class="ocr-msg" id="ocrMsg" hidden></p>
        <p class="err" id="pErr"></p></form></div></section>`;
    const f = $("#fPay");
    const relabel = () => { const m = f.mode.value, cash = /^cash/i.test(m); f.ref.required = !cash; f.ref.placeholder = cash ? "No transaction ID needed for cash" : "12-digit number from your UPI app"; f.ref.classList.remove("bad"); $("#refL").firstChild.textContent = { "UPI": "After paying, type the UPI reference (UTR) ", "Bank transfer": "Bank reference (UTR) ", "Cash to team coordinator": "Coordinator who received the cash (optional) ", "Cheque": "Cheque no. & bank " }[m]; };
    f.mode.addEventListener("change", () => { S.pay.mode = f.mode.value; relabel(); }); relabel();
    f.ref.addEventListener("input", () => { S.pay.ref = f.ref.value; f.ref.classList.remove("bad"); });
    f.proof.addEventListener("change", async () => { const file = f.proof.files[0]; if (!file) return; if (file.size > 5 * 1024 * 1024) { toast("Please choose a file smaller than 5 MB."); return; } S.files.proof = await readFile(file); $("#proofName").textContent = "· " + file.name; ocrFill(file, f, relabel, tot); });
    f.addEventListener("submit", e => { e.preventDefault(); submit(); });
    guide("T", phone ? "Copy the <b>UPI ID</b> (or save the QR), pay <b>" + inr(tot) + "</b> in your UPI app, then come back and type the <b>reference number</b>." :
      "Scan the QR and pay <b>" + inr(tot) + "</b>, or use the bank details. Then type the <b>reference number</b> here. That's how we match your gift.",
      "പണം ONE-ന്റെ ഔദ്യോഗിക അക്കൗണ്ടിലേക്കാണ് (Organization For Namboodiris Evolution).",
      `<button class="btn main" data-act="submit" id="subBtn">I have paid · Confirm 🙏</button>`);
  }
  /* read the payment screenshot (same reader as the Team Desk) and fill the UTR, mode and date */
  const OCR = { state: "", tok: null };
  async function ocrFill(file, f, relabel, due) {
    const box = $("#ocrMsg"); if (!box) return;
    const show = (cls, txt) => { box.hidden = false; box.className = "ocr-msg " + cls; box.textContent = txt; };
    OCR.state = ""; OCR.tok = null;
    if (!window.KNPLOCR || /^cash/i.test(f.mode.value)) { box.hidden = true; return; }
    const tok = {}; OCR.state = "reading"; OCR.tok = tok; show("busy", "🔍 Reading your screenshot… / Screenshot വായിക്കുന്നു…");
    const r = await KNPLOCR.read(file);
    if (OCR.tok !== tok || !document.body.contains(box)) return;
    OCR.state = "done";
    if (!r.ok) return show("muted", "Could not read the screenshot. Please type the UTR. / UTR ടൈപ്പ് ചെയ്യുക.");
    if (!r.utr) return show("bad", "⚠ No transaction number found. Please type the UTR from your UPI app. / UTR ടൈപ്പ് ചെയ്യുക.");
    const got = ["UTR " + r.utr];
    if (r.mode === "UPI" || r.mode === "Bank transfer") { f.mode.value = r.mode; S.pay.mode = r.mode; relabel(); got.push(r.mode); }
    f.ref.value = r.utr; S.pay.ref = r.utr; f.ref.classList.remove("bad");
    const today = new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);
    if (r.date && r.date <= today) { S.pay.date = r.date; got.push(r.date.split("-").reverse().join("-")); }
    let msg = "✔ Filled from your screenshot – please check: " + got.join(" · "), warn = false;
    if (r.amount && due && Math.abs(r.amount - due) >= 1) { warn = true; msg += "\nScreenshot shows " + inr(r.amount) + ", your total is " + inr(due) + ". Please check."; }
    show(warn ? "warn" : "good", msg);
  }
  const prefText = () => { const p = S.pref; if (!p || !p.head) return ""; return p.head === "idea" ? (p.idea ? "own idea: " + p.idea : "") : p.head.split(" – ")[0]; };
  async function submit() {
    const f = $("#fPay"), ref = f.ref.value.trim();
    if (OCR.state === "reading") { $("#pErr").textContent = "Please wait – your screenshot is still being read."; return; }
    const cash = /^cash/i.test(f.mode.value);   // cash to the team coordinator: no transaction ID needed
    if (!cash && ref.length < 4) { f.ref.classList.add("bad"); $("#pErr").textContent = "Please type the payment reference so we can match your gift."; f.ref.focus(); return; }
    const c = catOf(S.cat), lines = cartLines(), btn = $("#subBtn");
    const today = new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);
    const payload = { action: "submit", cat: c.cat || undefined,
      data: { sponsorName: S.me.name, displayName: S.me.name, contactPerson: S.me.name, mobile: S.me.mobile, email: S.me.email, city: "", social: "",
        team: S.me.team, paymentMode: f.mode.value, txnRef: cash ? "CASH" + (ref ? " – " + ref : "") + " #" + Date.now().toString(36).toUpperCase() : ref, paymentDate: S.pay.date || today, notes: "Booked on the KNPL-7 sponsorship page" + (S.by && S.me.team === teamOf(S.by).name ? " · Promoted by " + S.by.n + " (" + S.by.id + ", " + teamOf(S.by).name + ")" : ""),
        items: lines.map(l => l.teams ? { code: l.code, qty: l.qty, teams: l.teams } : catOf(S.cat).open ? { code: l.code, qty: 1, amount: l.amount, pref: prefText() } : { code: l.code, qty: l.qty }) },
      files: { logo: S.files.logo, leaflet: null, proof: S.files.proof } };
    btn.disabled = true; btn.textContent = "Sending your gift…"; $("#pErr").textContent = "";
    try {
      const r = await fetch(c.api, { method: "POST", block: true, body: JSON.stringify(payload) }).then(x => x.json());
      if (!r.ok) throw new Error(r.error || "Something went wrong. Please try again.");
      S.result = Object.assign(r, { cat: c.key, total: r.total || cartTotal() });
      track("submit", { cat: c.key, receipt: r.receiptNo, amount: S.result.total, mobile: S.me.mobile });
      S.cart = {}; S.jersey = []; S.files.proof = null; S.pay.ref = ""; S.pay.date = ""; OCR.state = ""; OCR.tok = null;
      go("thanks"); load();
    } catch (err) {
      $("#pErr").textContent = err.message || String(err);
      if (/taken|left|closed/i.test(err.message)) { load(); }
    } finally { if ($("#subBtn")) { btn.disabled = false; btn.textContent = "I have paid · Confirm 🙏"; } }
  }

  /* ---------- 6. thank you ---------- */
  function vThanks() {
    const r = S.result; if (!r) { go("welcome", false); return; }
    const c = catOf(r.cat), first = S.me.name.split(/\s+/)[0];
    const share = `I just supported KNPL Season 7 (Kerala Namboodiris Premier League, 11–14 Feb 2027, Angamaly) 🏏🙏 You can be part of it too, from just ₹32: ${location.origin + location.pathname}${S.team ? "?team=" + S.team.no : ""}`;
    $("#stage").innerHTML = `<section class="scr thanks">
      <div class="big">🙏</div>
      <h1 class="h1">Thank you, ${esc(first)}!</h1>
      <p class="thanks" style="max-width:620px;margin:0;color:#dde4f2">Your gift of <b style="color:var(--c)">${inr(r.total)}</b> to <b>${esc(c.title)}</b>${S.me.team && S.me.team !== DIRECT ? ", for <b>" + esc(S.me.team) + "</b>," : ""} has reached us. You have made KNPL Season 7 a little more possible.</p>
      <p class="ml" style="color:var(--gold2);margin:0">ഹൃദയം നിറഞ്ഞ നന്ദി!</p>
      <div class="ref">Your request number <b>${esc(r.receiptNo)}</b></div>
      <p class="sub" style="max-width:560px;margin:0">Our team will check the payment and send your <b>receipt and sponsor poster</b> on WhatsApp. You can also download them later with this number.</p>
      <div class="row-btns"><a class="btn soft small" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(share)}">Invite friends on WhatsApp</a>
        <a class="btn soft small" href="${DIRS[c.key]}?receipt=${encodeURIComponent(r.receiptNo)}">My receipt (after approval)</a></div>
    </section>`;
    guide("S", "നന്ദി! People like you are why KNPL keeps growing. We will remember your kindness, and we'll see you at the grounds in February.", "",
      `<button class="btn main" data-act="again">Support something else</button>`);
  }

  /* ---------- sheets: team, brochures, lookup ---------- */
  function teamSheet() {
    sheet(`<div class="sheet-head"><div><h3>Which franchise invited you?</h3><p class="sub" style="margin:0">Your gift is counted for that team. Each team also has its own link to share.</p></div><button class="icon-btn" data-close>×</button></div>
      <div class="teams">${TEAMS.map(t => `<button class="tm ${S.team && S.team.no === t.no ? "on" : ""}" data-team="${t.no}"><img src="${t.logo}" alt="">${esc(t.name)}</button>`).join("")}</div>
      <div class="row-btns" style="margin-top:12px"><button class="btn soft small" data-team="0">No particular team</button></div>`);
  }
  /* "I'm a player": last 4 digits of WhatsApp -> who are you -> your team's message */
  function playerSheet(msg) {
    loadPlayers();
    sheet(`<div class="sheet-head"><div><h3>Get your team’s sponsorship link</h3><p class="sub" style="margin:0">Type the <b>last 4 digits</b> of your WhatsApp number (the one you registered with).<span class="ml"> Register ചെയ്ത WhatsApp നമ്പറിന്റെ <b>അവസാന 4 അക്കം</b> നൽകുക.</span></p></div><button class="icon-btn" data-close>×</button></div>
      <form id="l4f" class="l4"><input id="l4" inputmode="numeric" autocomplete="off" maxlength="4" placeholder="• • • •" aria-label="Last 4 digits"><button class="btn main">Find me</button></form>
      <p class="err" id="l4e">${msg || ""}</p><div id="l4r"></div>
      <p class="sub" style="margin:10px 0 0">Owner or coordinator not in a squad? <button class="linkish" data-act="mylink">Choose your team instead</button></p>`);
    const f = $("#l4f"), i = $("#l4");
    setTimeout(() => i.focus(), 60);
    i.addEventListener("input", () => { i.value = i.value.replace(/\D/g, "").slice(0, 4); if (i.value.length === 4) f.requestSubmit(); });
    f.addEventListener("submit", async e => {
      e.preventDefault(); const d = i.value; if (d.length !== 4) { $("#l4e").textContent = "Please type 4 digits."; return; }
      $("#l4e").textContent = ""; $("#l4r").innerHTML = `<p class="sub">Looking you up…</p>`;
      try {
        const [r] = await Promise.all([fetch(MULTI, { method: "POST", body: JSON.stringify({ action: "who", last4: d }) }).then(x => x.json()), loadPlayers()]);
        if (!r.ok) throw new Error(r.error);
        const mine = r.ids.map(pById).filter(Boolean);
        if (!mine.length) { $("#l4r").innerHTML = `<div class="none"><b>No KNPL-7 squad player found with ••••${d}.</b><span class="ml">ഈ നമ്പറിൽ Squad-ൽ ആരെയും കണ്ടില്ല.</span>
          <div class="row-btns"><button class="btn soft small" data-act="iamplayer">Try again</button><button class="btn soft small" data-act="mylink">Choose my team</button></div></div>`; return; }
        $("#l4r").innerHTML = `<p class="sub" style="margin:0 0 6px">${mine.length > 1 ? "Tap your name:" : "Is this you? Tap to continue."}<span class="ml"> നിങ്ങളാണോ? തൊടുക.</span></p><div class="pls">${mine.map(p => pCard(p, "data-me")).join("")}</div>`;
      } catch (err) { $("#l4r").innerHTML = ""; $("#l4e").textContent = (err && err.message) || "Could not check just now. Please try again."; }
    });
  }
  const POSTERS = { ml: "brochures/KNPL-7_Sponsorship_Rates_Malayalam.jpg", en: "brochures/KNPL-7_Sponsorship_Rates_English.jpg" };
  const BROCHURE_ALL = "brochures/KNPL-7_Sponsorship_Brochure_All_Categories.pdf";
  let posterPick = "ml";
  function shareSheet(pl) {
    const t = teamOf(pl), url = location.origin + location.pathname + "?team=" + t.no + "&by=" + pl.id, first = pl.n.split(" ")[0];
    const msg = `🏏 KNPL Season 7 · Sponsorship\n👉 ${url}\n\nനമസ്കാരം! KNPL Season 7-ൽ ഞാൻ *${t.name}* ടീമിനുവേണ്ടി കളിക്കുന്നു. സാധ്യമായ ഒരു സ്പോൺസർഷിപ് നൽകി ഞങ്ങളെ പിന്തുണയ്ക്കാമോ?\n\n₹32 മുതൽ ₹50000 വരെയുള്ള വിവിധ തരത്തിൽ ഉള്ള സ്പോൺസർഷിപ്പുകൾ ലഭ്യമാണ്. സ്പോൺസർഷിപ് തുകകളും കാറ്റഗറിയും കാണാവുന്ന പോസ്റ്റർ അയക്കാം.\n\n2 മിനിറ്റ് മതി. 🙏\n– ${pl.n}`;
    const seg = k => `<button class="sg${posterPick === k ? " on" : ""}" data-pp="${k}">${{ ml: "മലയാളം", en: "English", no: "No poster" }[k]}</button>`;
    sheet(`<div class="sheet-head"><div><h3>Namaskaram, ${esc(first)}! 🙏</h3><p class="sub" style="margin:0">Your message with <b>${esc(t.name)}</b>’s link. Every sponsorship through it counts for your team.<span class="ml"> ഈ link വഴിയുള്ള Sponsorship ടീമിന്റെ Target-ൽ ചേർക്കും.</span></p></div><button class="icon-btn" data-close>×</button></div>
      <div class="msgbox">${esc(msg)}</div>
      <div class="ppick"><span>Add the rates poster:</span>${seg("ml")}${seg("en")}${seg("no")}</div>
      <div class="row-btns" style="margin-top:8px">
        <button class="btn main" id="waSend">Send on WhatsApp</button>
        <button class="btn soft" data-copy="${esc(msg)}" data-done="Message copied ✓ · സന്ദേശം Copy ചെയ്തു">📋 Copy message</button></div>
      <div class="row-btns dl" style="margin-top:8px">
        <a class="btn soft small" id="ppDl" href="${POSTERS[posterPick === "en" ? "en" : "ml"]}" download>⬇ Rates poster</a>
        <a class="btn soft small" href="${BROCHURE_ALL}" download>⬇ Detailed brochure (no rates)</a>
        <button class="linkish" data-act="iamplayer">Not you?</button></div>`);
    $("#sheet").querySelectorAll("[data-pp]").forEach(b => b.addEventListener("click", () => {
      posterPick = b.dataset.pp;
      $("#sheet").querySelectorAll("[data-pp]").forEach(x => x.classList.toggle("on", x === b));
      $("#ppDl").href = POSTERS[posterPick === "en" ? "en" : "ml"];
    }));
    $("#waSend").addEventListener("click", async () => {
      const wa = "https://wa.me/?text=" + encodeURIComponent(msg);
      if (posterPick === "no") { window.open(wa, "_blank"); return; }
      const src = POSTERS[posterPick];
      try {
        const blob = await fetch(src).then(r => r.blob());
        const file = new File([blob], src.split("/").pop(), { type: "image/jpeg" });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          try { await navigator.clipboard.writeText(msg); } catch (e) {}
          await navigator.share({ files: [file], text: msg });
          toast("Choose WhatsApp. If the message is missing, paste it (already copied).");
          return;
        }
      } catch (e) { if (e && e.name === "AbortError") return; }
      // laptop / older phones: save the poster, then open WhatsApp with the message
      const a = document.createElement("a"); a.href = src; a.download = src.split("/").pop(); document.body.appendChild(a); a.click(); a.remove();
      window.open(wa, "_blank");
      toast("Poster saved ✓ Attach it in WhatsApp with the message.");
    });
  }
  /* "I'd like to sponsor": find the player who told you -> his team is credited */
  function sponsorSheet() {
    sheet(`<div class="sheet-head"><div><h3>Who told you about KNPL?</h3><p class="sub" style="margin:0">Search the player’s name or Illam. Your gift will count for his team.<span class="ml"> അറിയിച്ച കളിക്കാരന്റെ പേരോ ഇല്ലപ്പേരോ തിരയൂ.</span></p></div><button class="icon-btn" data-close>×</button></div>
      <input id="pq" class="search" type="search" autocomplete="off" placeholder="🔍 Type a name or Illam, e.g. Krishnadas">
      <div id="pqr" class="pls scroll"><p class="sub">Loading players…</p></div>
      <div class="row-btns" style="margin-top:10px"><button class="btn soft small" data-act="noinvite">No one in particular · continue</button></div>`);
    const q = $("#pq"); setTimeout(() => q.focus(), 60);
    q.addEventListener("input", findPlayers);
    loadPlayers().then(findPlayers);
  }
  function findPlayers() {
    const box = $("#pqr"), q = $("#pq"); if (!box || !q) return;
    const words = q.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    if (!S.players.length) { box.innerHTML = `<p class="sub">Loading players…</p>`; return; }
    if (!words.length) { box.innerHTML = `<p class="sub hint">Start typing. Photos, names, Illam and team will appear here.<span class="ml"> ടൈപ്പ് ചെയ്യാൻ തുടങ്ങൂ.</span></p>`; return; }
    const hits = S.players.filter(p => { const h = (p.n + " " + (S.illams[p.id] || "") + " " + teamOf(p).name).toLowerCase(); return words.every(w => h.includes(w)); })
      .map(p => ({ p, k: words.filter(w => (" " + p.n.toLowerCase()).includes(" " + w)).length })).sort((a, b) => b.k - a.k).map(x => x.p).slice(0, 12);
    box.innerHTML = hits.length ? hits.map(p => pCard(p, "data-by")).join("") : `<p class="sub">No player found. Try another spelling, or tap “No one in particular”.</p>`;
  }

  /* franchise members: pick a team, copy / WhatsApp that team's link */
  function linkSheet(no) {
    const t = TEAMS[no - 1];
    if (!t) {
      sheet(`<div class="sheet-head"><div><h3>Get your team’s sponsorship link</h3><p class="sub" style="margin:0">Choose your team.<span class="ml"> · നിങ്ങളുടെ ടീം തിരഞ്ഞെടുക്കുക.</span></p></div><button class="icon-btn" data-close>×</button></div>
        <div class="teams">${TEAMS.map(x => `<button class="tm" data-lt="${x.no}"><img src="${x.logo}" alt="">${esc(x.name)}</button>`).join("")}</div>`);
      return;
    }
    const url = location.origin + location.pathname + "?team=" + t.no;
    const msg = `🏏 KNPL Season 7 · Sponsorship\n👉 ${url}\n\n${t.name} ടീമിനെ പിന്തുണയ്ക്കാം. ₹32 മുതൽ, 2 മിനിറ്റിൽ. ഹൃദയം നിറഞ്ഞ നന്ദി! 🙏`;
    sheet(`<div class="sheet-head"><div><h3>${esc(t.name)} · sponsorship link</h3><p class="sub" style="margin:0">Share it with your sponsors. Every sponsorship through it counts for ${esc(t.name)}.<span class="ml"> ഈ link വഴിയുള്ള Sponsorship ടീമിന്റെ Target-ൽ ചേർക്കും.</span></p></div><button class="icon-btn" data-close>×</button></div>
      <div class="linkbox"><img src="${t.logo}" alt=""><input id="lnk" readonly value="${esc(url)}"></div>
      <div class="row-btns" style="margin-top:12px">
        <a class="btn main" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(msg)}">Send on WhatsApp<span class="ml"> · WhatsApp-ൽ അയയ്ക്കുക</span></a>
        <button class="btn soft" data-copy="${esc(url)}">📋 Copy link<span class="ml"> · Copy ചെയ്യുക</span></button>
        <button class="linkish" data-act="mylink">change team</button></div>
      <p class="sub" style="margin:12px 0 0">Tip: sending it from <b>Team Desk ▸ Sponsorship</b> also shows you whether each sponsor opened it and paid.<span class="ml"> Team Desk വഴി അയച്ചാൽ Sponsor-ന്റെ നിലയും അറിയാം.</span></p>`);
  }
  function docsSheet() {
    sheet(`<div class="sheet-head"><div><h3>Brochures</h3><p class="sub" style="margin:0">Every item, what it gives you, and the price.</p></div><button class="icon-btn" data-close>×</button></div>
      <div class="doclist">${CATS.filter(c => c.pdf).map(c => `<div class="doc" style="--cc:${c.c}"><b>${esc(c.title)}</b>
        <a class="btn soft small" href="brochures/${c.pdf}" download>⬇ Brochure</a>${c.one ? `<a class="btn soft small" href="brochures/${c.one}" download>⬇ 1 page</a>` : ""}</div>`).join("")}
        <div class="doc" style="--cc:#e9b949"><b>All categories · short guide</b><a class="btn soft small" href="brochures/KNPL-7_Sponsorship_Guide_All_Categories.pdf" download>⬇ Guide</a></div>
        <div class="doc" style="--cc:#e9b949"><b>All categories · detailed brochure (no rates)</b><a class="btn soft small" href="${BROCHURE_ALL}" download>⬇ Brochure</a></div>
        <div class="doc" style="--cc:#e9b949"><b>One-page rates poster</b><a class="btn soft small" href="${POSTERS.ml}" download>⬇ മലയാളം</a><a class="btn soft small" href="${POSTERS.en}" download>⬇ English</a></div></div>
      <p style="margin:12px 0 0"><button class="linkish" data-act="lookup">Already sponsored? Get your receipt & poster</button></p>
      <p class="sub" style="margin:8px 0 0">Questions? Krishnadas M N · <a href="tel:+919986218725" style="color:var(--gold2)">99862 18725</a> · or your franchise's Team Coordinator.</p>`);
  }
  function lookupSheet() {
    sheet(`<div class="sheet-head"><h3>Your receipt & poster</h3><button class="icon-btn" data-close>×</button></div>
      <form id="lk" class="form" style="max-width:none"><label class="f">Request number <input name="no" required placeholder="e.g. KNPL7-SD-0001" autocapitalize="characters"></label>
      <p class="err" id="lkErr"></p><button class="btn main">Find my receipt</button></form>`);
    $("#lk").addEventListener("submit", e => {
      e.preventDefault(); const v = e.target.no.value.trim().toUpperCase(), m = (v.match(/^KNPL7-([A-Z]{2})-\d+$/) || [])[1];
      if (!m || !DIRS[m]) { $("#lkErr").textContent = "Please type it exactly as on your confirmation, e.g. KNPL7-CD-0004."; return; }
      location.href = DIRS[m] + "?receipt=" + encodeURIComponent(v);
    });
  }
  function setTeam(t) {
    S.team = t; S.me.team = t ? t.name : "";
    const u = new URLSearchParams(location.search); if (t) u.set("team", t.no); else u.delete("team");
    history.replaceState(history.state, "", location.pathname + (u.toString() ? "?" + u : ""));
    document.title = t ? "Support " + t.name + " · KNPL-7" : "KNPL-7 · Be part of Season 7";
  }

  /* ---------- events ---------- */
  document.addEventListener("click", e => {
    const a = e.target.closest("[data-act]");
    if (a) {
      const act = a.dataset.act;
      if (act === "start") go("choose");
      else if (act === "team") teamSheet();
      else if (act === "mylink") linkSheet(0);
      else if (act === "iamplayer") playerSheet();
      else if (act === "iamsponsor") sponsorSheet();
      else if (act === "noinvite") { S.skipTeam = true; setBy(null); closeSheet(); go("choose"); }
      else if (act === "lookup") lookupSheet();
      else if (act === "details") go("details");
      else if (act === "topay") toPay();
      else if (act === "submit") submit();
      else if (act === "again") { S.result = null; S.cat = null; go("choose"); }
      else if (act === "allrange") { S.useRange = false; render(); }
      return;
    }
    const me = e.target.closest("[data-me]");
    if (me) { const pl = pById(me.dataset.me); if (pl) shareSheet(pl); return; }
    const by = e.target.closest("[data-by]");
    if (by) { const pl = pById(by.dataset.by); if (pl) { setTeam(teamOf(pl)); setBy(pl); closeSheet(); toast("🙏 Your gift will count for " + teamOf(pl).name + ", invited by " + pl.n); go("choose"); } return; }
    const lt = e.target.closest("[data-lt]");
    if (lt) { linkSheet(+lt.dataset.lt); return; }
    const cp = e.target.closest("[data-copy]");
    if (cp) { const v = cp.dataset.copy; (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject()).then(() => toast(cp.dataset.done || "Link copied ✓ · Link copy ചെയ്തു"), () => { const l = $("#lnk"); if (l) l.select(); toast("Copy did not work here. Press and hold to copy."); }); return; }
    const tm = e.target.closest("[data-team]");
    if (tm && $("#sheet").contains(tm)) { const n = +tm.dataset.team; setTeam(TEAMS[n - 1] || null); if (S.by && (!S.team || S.by.t !== S.team.no)) setBy(null); if (!S.team) S.skipTeam = true; closeSheet(); render(); return; }
    const ct = e.target.closest("[data-cat]");
    if (ct) {
      const k = ct.dataset.cat;
      if (S.cat && S.cat !== k && cartLines().length && !confirm("You have chosen items in " + catOf(S.cat).title + ". Switch and clear that choice?")) return;
      if (S.cat !== k) { S.cart = {}; S.jersey = []; }
      S.cat = k; go("items"); return;
    }
    const pg = e.target.closest("[data-pg]");
    if (pg) { S.page += +pg.dataset.pg; fillItems(); return; }
    if (e.target.closest("input.qn")) return;
    const qb = e.target.closest(".qty button");
    if (qb) { const code = qb.parentElement.dataset.q; setQty(code, (S.cart[code] || 0) + +qb.dataset.d); return; }
    const jb = e.target.closest("[data-jersey]");
    if (jb) { jerseyPicker(jb.dataset.jersey); return; }
    const it = e.target.closest(".it");
    if (it && !it.classList.contains("off")) {
      const code = it.dataset.code, item = S.data[S.cat].find(i => i.code === code);
      if (item.perTeam) { jerseyPicker(code); return; }
      if (item.openAmount) { const inp = it.querySelector("input.qn"); if (inp) inp.focus(); return; }
      setQty(code, S.cart[code] ? 0 : 1);
    }
  });
  document.addEventListener("change", e => { const q = e.target.closest("input.qn"); if (q) setQty(q.dataset.qn, q.value); });
  document.addEventListener("input", e => {   // typing a quantity: update the total at once, keep the cursor in the box
    const q = e.target.closest("input.qn"); if (!q) return;
    const it = (S.data[S.cat] || []).find(i => i.code === q.dataset.qn); if (!it) return;
    const n = Math.max(0, Math.min(Math.floor(+q.value || 0), capOf(it)));
    if (n) S.cart[it.code] = n; else delete S.cart[it.code];
    if (n) track("choose", { cat: S.cat });
    q.closest(".it").classList.toggle("sel", !!n); itemsGuide();
  });
  document.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.matches("input.qn")) e.target.blur(); if (e.key === "Escape") closeSheet(); });
  $("#docsBtn").addEventListener("click", docsSheet);
  $("#linkBtn").addEventListener("click", () => playerSheet());
  let rt; window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { if (S.screen === "items") fillItems(); }, 120); });

  /* ---------- start ---------- */
  const q = qs.get("team");
  const t0 = q ? (/^\d+$/.test(q) ? TEAMS[+q - 1] : TEAMS.find(x => x.name.toLowerCase() === q.toLowerCase())) : null;
  if (t0) setTeam(t0);
  if (BY) loadPlayers().then(() => { const pl = pById(BY); if (!pl) return; if (!S.team) setTeam(teamOf(pl)); if (S.team.no === pl.t) { S.by = pl; if (S.screen === "welcome") render(); } });
  history.replaceState({ screen: "welcome" }, "", location.search || location.pathname);
  render();
  try { const c = JSON.parse(localStorage.getItem("knpl_hub_data_v1") || "null"); if (c && Object.keys(c).length) { S.data = c; S.loaded = true; } } catch (e) {}
  load();
  track("open");
})();
