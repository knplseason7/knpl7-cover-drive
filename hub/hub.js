/* KNPL-7 sponsorship hub: one page for all five categories, with team-wise pages (?team=1..16) */
(function () {
  /* ---------- old links keep working ---------- */
  const qs = new URLSearchParams(location.search);
  const PREFIX_DIR = { CD: "cover-drive/", FL: "flick/", SD: "straight-drive/", PB: "poster-boy/", AM: "annadanam-mithra/" };
  const rq = (qs.get("receipt") || "").toUpperCase();
  const pick = (qs.get("pick") || "").toUpperCase();
  if (rq || pick || qs.get("preview")) {
    const m = (rq.match(/^KNPL7-([A-Z]{2})-/) || [])[1] || pick.slice(0, 2) || "CD";
    location.replace((PREFIX_DIR[m] || "cover-drive/") + location.search);
    return;
  }

  const MULTI = "https://script.google.com/macros/s/AKfycbzIXS5l4ne_7SlZZnJcRdCENAayBASFSYH6sMzr0hBCto30iGjs1qUxXb6ykdfC1Ds/exec";
  const CATS = [
    { key: "CD", name: "Cover Drive", title: "The “Cover Drive” Category", tag: "Premium Sponsorships with High Impact & Visibility", band: "₹4,000 – ₹1,50,000",
      what: "Legacy trophies, title prizes, CSR partnerships, team jerseys, lunch and the season awards.", c: "#e8b84a", dir: "cover-drive/",
      api: "https://script.google.com/macros/s/AKfycbzhb0N02RyK_lLfsMxQCooY_BRN1MtGhnVCVc7Wn4w6RtdVdPc30k3QaJs4gzgSkEOF/exec",
      pdf: "KNPL-7_Sponsorship_Brochure_1_COVER_DRIVE.pdf", one: "KNPL-7_OnePager_1_COVER_DRIVE.pdf" },
    { key: "FL", name: "Flick", title: "The “Flick” Category", tag: "Strategic & High-Volume Engagement Opportunities", band: "₹1,000 – ₹3,000",
      what: "Match sponsors for all 47 matches, breakfast and the special season awards.", c: "#f08a3c", dir: "flick/",
      api: "https://script.google.com/macros/s/AKfycby1VzRbBVcU8t_I7YYQqL1E8Hskmt9ZgBZDSpMDOAwudSc0bIzQBlsmZ592Xzc_iSkgyQ/exec",
      pdf: "KNPL-7_Sponsorship_Brochure_2_FLICK.pdf", one: "KNPL-7_OnePager_2_FLICK.pdf" },
    { key: "SD", name: "Straight Drive", title: "The “Straight Drive” Category", tag: "Every-Match Honours · Straight to the Heart of the Game", band: "₹500 – ₹750",
      what: "Star of the Match, Game Changer, Salute, Russet Cap, match balls and match officials.", c: "#35c4b5", dir: "straight-drive/",
      pdf: "KNPL-7_Sponsorship_Brochure_3_STRAIGHT_DRIVE.pdf", one: "KNPL-7_OnePager_3_STRAIGHT_DRIVE.pdf" },
    { key: "PB", name: "The KNPL Poster Boy", title: "The KNPL Poster Boy", tag: "Brand Promotion on Every Screen KNPL-7 Is Watching", band: "₹1,000 – ₹25,000",
      what: "Auction, Legion Board, digital contests, Dream XI, FlexCard, Thuppan, selfie wall and live telecast.", c: "#a98bff", dir: "poster-boy/",
      pdf: "KNPL-7_Sponsorship_Brochure_4_THE_KNPL_POSTER_BOY.pdf", one: "KNPL-7_OnePager_4_THE_KNPL_POSTER_BOY.pdf" },
    { key: "AM", name: "Annadanam Mithra", title: "The “Annadanam Mithra” Category", tag: "Feed the Game · Provisions for Breakfast, Lunch & Tea", band: "₹32 – ₹300 per unit",
      what: "Rice, dal, oil, coconut, milk and more for every meal. Give from a single unit.", c: "#7fc96b", dir: "annadanam-mithra/",
      pdf: "KNPL-7_Sponsorship_Brochure_5_ANNADANAM_MITHRA.pdf", one: "" }
  ];
  const TEAMS = [
    ["Devils Of Chitrakoot", "Balamurali E"], ["Ayodhya Warriors", "Deepu M"], ["Spartans Of Nalanda", "Dileep Mampally"], ["Mighty Mithilas", "Hareesh Govind"],
    ["Kalinga United", "Hareesh Kumar G N"], ["Kurukshetra Yodhas", "Hari Govind N"], ["Jaguars Of Jhansi", "Hari T R"], ["Knights Of Kanchi", "Haridas CMP"],
    ["Kombans Of Pataleeputhra", "Ivish Kumar"], ["Kaaliyanz Of Dwaraka", "Jithin Narayanan"], ["Madhura Mavericks", "Krishnadas M N"], ["Panchaala Panthers", "Midhun Panthavoor"],
    ["Gandhara Giants", "Nikhil S"], ["Vamos Vrindavan", "Praveen Kumar M"], ["Guardians Of Kamboja", "Sunil Narayanan"], ["Varahas Of Vijayanagara", "Umesh Krishna"]
  ].map((t, i) => ({ no: i + 1, name: t[0], owner: t[1], logo: "assets/teams/t" + String(i + 1).padStart(2, "0") + ".png" }));
  const TARGET = 50000;

  const $ = s => document.querySelector(s);
  const inr = n => "₹" + Math.round(n).toLocaleString("en-IN");
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const base = location.origin + location.pathname.replace(/index\.html$/, "");
  let team = null;
  const data = {};   // key -> items[]

  function toast(m) { const t = $("#toast"); t.textContent = m; t.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("show"), 3000); }
  const tq = () => team ? "?team=" + team.no : "";

  /* ---------- team ---------- */
  function setTeam(t, push) {
    team = t;
    $("#teamSel").value = t ? t.no : "";
    $("#tpLogo").src = t ? t.logo : "assets/knpl-logo.png";
    $("#teamBox").hidden = !t;
    if (push) history.replaceState(null, "", t ? "?team=" + t.no : location.pathname);
    if (t) {
      $("#tbLogo").src = t.logo; $("#tbName").textContent = t.name; $("#tbOwner").textContent = "Franchise owner: " + t.owner;
      const link = base + "?team=" + t.no;
      $("#tbLink").textContent = link;
      $("#tbWa").href = "https://wa.me/?text=" + encodeURIComponent(`Support ${t.name} at KNPL Season 7 (11–14 Feb 2027, Angamaly). Choose any sponsorship in five categories, from ₹32 upwards, and download your receipt online: ${link}`);
      document.title = t.name + " · KNPL-7 Sponsorship";
    } else document.title = "KNPL-7 Sponsorship · All categories";
    renderCats(); renderTeamBox(); renderTeams();
    if (t && push) $("#teamBox").scrollIntoView({ behavior: "smooth" });
  }

  /* ---------- live data ---------- */
  function tally(items, teamName) {
    let conf = 0, pend = 0;
    (items || []).forEach(it => (it.sponsors || []).forEach(s => {
      if (teamName && s.team !== teamName) return;
      const v = (s.qty || 1) * it.rate;
      if (s.confirmed) conf += v; else pend += v;
    }));
    return { conf, pend };
  }
  async function load() {
    const jobs = CATS.filter(c => c.api).map(c => fetch(c.api + "?action=status&t=" + Date.now()).then(r => r.json()).then(d => { if (d.ok) data[c.key] = d.items; }).catch(() => {}));
    jobs.push(fetch(MULTI + "?action=all&t=" + Date.now()).then(r => r.json()).then(d => { if (d.ok) Object.keys(d.cats).forEach(k => data[k] = d.cats[k].items); }).catch(() => {}));
    await Promise.all(jobs);
    const n = Object.keys(data).length;
    $("#liveLine").textContent = n ? "All five categories are open · live status " + new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) : "All five categories are open.";
    renderCats(); renderTeamBox(); renderTeams();
  }

  /* ---------- render ---------- */
  function renderCats() {
    $("#cats").innerHTML = CATS.map(c => {
      const items = data[c.key];
      let meter = "", stat = "";
      if (items) {
        const slots = items.reduce((a, i) => a + i.slots, 0), taken = items.reduce((a, i) => a + Math.min(i.taken, i.slots), 0);
        const open = items.filter(i => i.taken < i.slots && !i.closed).length;
        meter = `<div class="meter"><i style="width:${slots ? (taken / slots) * 100 : 0}%"></i></div>`;
        stat = `<div class="stat"><span>${taken} of ${slots} slots taken</span><span>${open} of ${items.length} items open</span></div>`;
      }
      return `<article class="cat" style="--c:${c.c}">
        <span class="badge">Open</span>
        <span class="kick">${esc(c.name)}</span>
        <h3>${esc(c.title)}</h3><div class="tag">${esc(c.tag)}</div>
        <div class="band">${esc(c.band)}</div><div class="what">${esc(c.what)}</div>
        ${meter}${stat}
        <div class="acts">
          <a class="btn go" href="${c.dir}${tq()}">Sponsor ${esc(c.name.replace(/^The /, ""))} →</a>
          <a class="btn ghost small" href="${c.dir}status.html${tq()}">Live status</a>
          <a class="btn ghost small" href="brochures/${c.pdf}" download>⬇ Brochure</a>
          ${c.one ? `<a class="btn ghost small" href="brochures/${c.one}" download>⬇ One page</a>` : ""}
        </div></article>`;
    }).join("");
  }
  function renderTeamBox() {
    if (!team) return;
    let conf = 0, pend = 0;
    $("#tbCats").innerHTML = CATS.map(c => {
      const t = tally(data[c.key], team.name); conf += t.conf; pend += t.pend;
      return `<div style="--c:${c.c}"><b>${inr(t.conf + t.pend)}</b>${esc(c.name)}${t.pend ? ` <small class="muted">(${inr(t.pend)} under approval)</small>` : ""}</div>`;
    }).join("");
    $("#tbConf").textContent = inr(conf); $("#tbPend").textContent = inr(pend);
    $("#tbBarC").style.width = Math.min(100, conf / TARGET * 100) + "%";
    $("#tbBarP").style.width = Math.max(0, Math.min(100 - conf / TARGET * 100, pend / TARGET * 100)) + "%";
    $("#tbNote").textContent = (conf >= TARGET ? "Target reached, thank you! " : inr(Math.max(0, TARGET - conf - pend)) + " to go. ") +
      "Every sponsorship in any of the five categories that names this team counts towards its KNPL-7 goal.";
  }
  function renderTeams() {
    $("#teams").innerHTML = TEAMS.map(t => {
      let v = 0; CATS.forEach(c => { const x = tally(data[c.key], t.name); v += x.conf + x.pend; });
      return `<a class="team" href="?team=${t.no}" data-team="${t.no}" style="${team && team.no === t.no ? "border-color:#e9b949" : ""}">
        <img src="${t.logo}" alt=""><b>${esc(t.name)}</b><small>${esc(t.owner)}</small>${Object.keys(data).length ? `<span class="amt">${inr(v)} raised</span>` : ""}</a>`;
    }).join("");
  }
  function renderDocs() {
    $("#docs").innerHTML = CATS.map(c => `<div class="doc" style="--c:${c.c}"><b>${esc(c.name)}</b>
      <div class="row"><a class="btn ghost small" href="brochures/${c.pdf}" download>⬇ Detailed brochure</a>${c.one ? `<a class="btn ghost small" href="brochures/${c.one}" download>⬇ One page</a>` : ""}</div></div>`).join("") +
      `<div class="doc" style="--c:#e9b949"><b>KNPL-7 Sponsorship Guide</b><span class="muted small">Every item and price on four pages</span>
      <div class="row"><a class="btn gold small" href="brochures/KNPL-7_Sponsorship_Guide_All_Categories.pdf" download>⬇ Download guide</a></div></div>`;
  }

  /* ---------- events ---------- */
  const sel = $("#teamSel");
  TEAMS.forEach(t => sel.insertAdjacentHTML("beforeend", `<option value="${t.no}">${esc(t.name)} — ${esc(t.owner)}</option>`));
  sel.addEventListener("change", () => setTeam(TEAMS[+sel.value - 1] || null, true));
  $("#tbClear").addEventListener("click", () => setTeam(null, true));
  $("#teams").addEventListener("click", e => { const a = e.target.closest("[data-team]"); if (!a) return; e.preventDefault(); setTeam(TEAMS[+a.dataset.team - 1], true); });
  $("#tbCopy").addEventListener("click", () => { const l = $("#tbLink").textContent; navigator.clipboard && navigator.clipboard.writeText(l); toast("Link copied: " + l); });
  $("#lkForm").addEventListener("submit", e => {
    e.preventDefault();
    const v = $("#lkNo").value.trim().toUpperCase(), m = (v.match(/^KNPL7-([A-Z]{2})-\d+$/) || [])[1];
    if (!m || !PREFIX_DIR[m]) { $("#lkErr").textContent = "Enter the request number exactly as on your confirmation, e.g. KNPL7-CD-0004."; return; }
    location.href = PREFIX_DIR[m] + "?receipt=" + encodeURIComponent(v);
  });

  const q = qs.get("team");
  const t0 = q ? (/^\d+$/.test(q) ? TEAMS[+q - 1] : TEAMS.find(x => x.name.toLowerCase() === q.toLowerCase())) : null;
  renderDocs();
  setTeam(t0 || null, false);
  load();
  setInterval(load, 120000);
})();
