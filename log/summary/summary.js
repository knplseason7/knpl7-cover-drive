/* KNPL-7 Sponsorship Summary – one-image summary for the owners' group (same data and rules as the Sponsorship Log). */
(function () {
  const MULTI = "https://script.google.com/macros/s/AKfycbzIXS5l4ne_7SlZZnJcRdCENAayBASFSYH6sMzr0hBCto30iGjs1qUxXb6ykdfC1Ds/exec";
  const CD = "https://script.google.com/macros/s/AKfycbzhb0N02RyK_lLfsMxQCooY_BRN1MtGhnVCVc7Wn4w6RtdVdPc30k3QaJs4gzgSkEOF/exec";
  const FL = "https://script.google.com/macros/s/AKfycby1VzRbBVcU8t_I7YYQqL1E8Hskmt9ZgBZDSpMDOAwudSc0bIzQBlsmZ592Xzc_iSkgyQ/exec";
  const TDAPI = "https://script.google.com/macros/s/AKfycbxX7MQ9VkfZo7USkdxQzldaOVKIkE8hFiwe-xZsJl_ynAKcGBu8wRX6OmwMBTb22ARg/exec";   // Team Desk (deposit instalments + receipts)
  const JAPI = "https://knpl7-finance-api.sobhapremierleague2020.workers.dev/jerseyprop";
  const TARGET = 50000, DEPOSIT = 15000, RATE = 0.2, JERSEY_FEE = 4900;
  const CATS = { AM: ["Annadanam Mithra", "#7fc96b"], SD: ["Straight Drive", "#35c4b5"], FL: ["The Flick", "#f08a3c"], PB: ["Poster Boy", "#a98bff"], OT: ["Others", "#9aa5b1"], CD: ["Cover Drive", "#e9b949"] };
  const TEAMS = [["Devils Of Chitrakoot", "Balamurali E"], ["Ayodhya Warriors", "Deepu M"], ["Spartans Of Nalanda", "Dileep Mampally"], ["Mighty Mithilas", "Hareesh Govind"],
    ["Kalinga United", "Hareesh Kumar G N"], ["Kurukshetra Yodhas", "Hari Govind N"], ["Jaguars Of Jhansi", "Hari T R"], ["Knights Of Kanchi", "Haridas CMP"],
    ["Kombans Of Pataleeputhra", "Ivish Kumar"], ["Kaaliyanz Of Dwaraka", "Jithin Narayanan"], ["Madhura Mavericks", "Krishnadas M N"], ["Panchaala Panthers", "Midhun Panthavoor"],
    ["Gandhara Giants", "Nikhil S"], ["Vamos Vrindavan", "Praveen Kumar M"], ["Guardians Of Kamboja", "Sunil Narayanan"], ["Varahas Of Vijayanagara", "Umesh Krishna"]]
    .map((t, i) => ({ no: i + 1, name: t[0], owner: t[1], logo: "../../assets/teams/t" + String(i + 1).padStart(2, "0") + ".png" }));

  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const inr = n => "₹" + Math.round(n).toLocaleString("en-IN");
  const norm = s => String(s || "").toUpperCase().replace(/[^A-Z]/g, "").replace(/H/g, "").replace(/D/g, "T");
  const ls = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} } };
  const getQ = u => fetch(u + (u.includes("?") ? "&" : "?") + "t=" + Date.now()).then(r => r.json());
  async function fetchRaw() {
    const [m, cd, fl, sp, jx] = await Promise.all([getQ(MULTI + "?action=all"), getQ(CD + "?action=status"), getQ(FL + "?action=status"),
      getQ(MULTI + "?action=splits").catch(() => ({ splits: [] })),
      fetch(JAPI, { method: "POST", quiet: true, headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ fn: "pubList" }) }).then(r => r.json()).catch(() => ({}))]);
    if (!m.ok || !cd.ok || !fl.ok) throw new Error("Could not read all categories.");
    const raw = { m, cd, fl, sp, jx, at: Date.now() };
    return raw;
  }
  function build(raw) {
    const { m, cd, fl, sp, jx } = raw;
    if (!m.ok || !cd.ok || !fl.ok) throw new Error("Could not read all categories.");
    const byCat = { AM: (m.cats.AM || {}).items || [], SD: (m.cats.SD || {}).items || [], FL: fl.items, PB: (m.cats.PB || {}).items || [], OT: (m.cats.OT || {}).items || [], CD: cd.items };
    const H = {}; TEAMS.forEach(t => H[norm(t.name)] = { t, conf: 0, wait: 0, list: [] });
    H.COMMITTEE = { t: { name: "KNPL Committee", owner: "Committee head", logo: "../../assets/knpl-logo.png", committee: true }, conf: 0, wait: 0, list: [] };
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

  const LOG = "https://knplseason7.github.io/knpl7-cover-drive/log/";
  const ORDER = ["CD", "SD", "FL", "PB", "AM", "OT"];
  const $ = s => document.querySelector(s);
  const k = n => n >= 100000 ? "₹" + (n / 100000).toFixed(n % 100000 ? 2 : 0) + " L" : inr(n);
  function split(h) {
    const c = { JY: 0, MV: 0 }; ORDER.forEach(x => c[x] = 0);
    h.list.forEach(e => { if (/^Team Jersey Sponsor/.test(e.what)) c.JY += e.v; else if (!e.cat) c.MV += e.v; else c[e.cat] = (c[e.cat] || 0) + e.v; });
    return c;
  }
  function draw(D) {
    const rows = D.ranked.map(h => ({ h, c: split(h), g: h.conf + h.wait }));
    const cm = D.H.COMMITTEE, cmc = split(cm), cmg = cm.conf + cm.wait;
    const teamsTotal = rows.reduce((s, r) => s + r.g, 0), all = teamsTotal + cmg + D.direct, goal = TARGET * TEAMS.length;
    const wins = rows.filter(r => r.g >= TARGET).length, gapAll = rows.reduce((s, r) => s + Math.min(TARGET, Math.max(0, TARGET - r.g)), 0);
    const catTot = {}; ORDER.concat(["JY"]).forEach(x => catTot[x] = rows.reduce((s, r) => s + r.c[x], 0) + cmc[x]);
    const hasMV = rows.some(r => r.c.MV) || cmc.MV;
    const COLS = [["CD", "Cover<br>Drive", CATS.CD[1]], ["JY", "Jersey", "#ff6b8b"], ["SD", "Straight<br>Drive", CATS.SD[1]], ["FL", "Flick", CATS.FL[1]], ["PB", "Poster Boy", CATS.PB[1]], ["AM", "Annadanam", CATS.AM[1]], ["OT", "Others", CATS.OT[1]]].concat(hasMV ? [["MV", "Credit<br>moves", "#6aa8ff"]] : []);
    const money = v => (v < 0 ? "−" : "") + inr(Math.abs(v));
    const cell = v => v ? `<td${v < 0 ? ' style="color:#ff9b9b"' : ''}>${money(v)}</td>` : `<td class="z">–</td>`;
    const pg = g => { const p = Math.max(0, Math.min(100, g / TARGET * 100)), win = g >= TARGET, col = win ? "linear-gradient(90deg,#e9b949,#ffd97a)" : p >= 50 ? "linear-gradient(90deg,#35c4b5,#7fe0ae)" : p > 0 ? "linear-gradient(90deg,#6aa8ff,#9cc4ff)" : "transparent";
      return `<td class="pg"><div class="pb"><i style="width:${p}%;background:${col}"></i></div><span style="color:${win ? "#f6d37a" : "#cdd7ea"}">${win ? "🏆 Target achieved" + (g > TARGET ? " · +" + inr(g - TARGET) : "") : Math.floor(p) + "% · gap " + inr(TARGET - Math.max(0, g))}</span></td>`; };
    const at = D.at, when = at.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) + ", " + at.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
    $("#poster").innerHTML = `
      <div class="hd"><img src="../../assets/knpl-logo.png" alt="KNPL"><div class="tt"><small>Kerala Namboodiris Premier League · Season 7</small>
        <h1>Sponsorship <span>Summary</span></h1><p>Team-wise sponsorship against the ₹50,000 target · category by category</p></div>
        <div class="asof">Status as on<b>${when}</b></div></div>
      <div class="kpis">
        <div class="kpi gold"><small>Raised so far · all teams${cmg ? " + Committee" : ""}</small><b>${inr(all)}</b><div class="kbar"><i style="width:${Math.min(100, teamsTotal / goal * 100)}%"></i></div></div>
        <div class="kpi"><small>Teams' target</small><b>${k(goal)} <i>· ${Math.floor(teamsTotal / goal * 100)}% done</i></b></div>
        <div class="kpi"><small>Teams at target</small><b>${wins} <i>of ${TEAMS.length}</i></b></div>
        <div class="kpi"><small>Gap to close</small><b>${inr(gapAll)}</b></div>
      </div>
      <div class="cats">${COLS.filter(c => c[0] !== "MV").map(c => `<div class="cat"><i style="background:${c[2]}"></i><span>${c[1].replace("<br>", " ")}</span><b>${catTot[c[0]] ? inr(catTot[c[0]]) : "–"}</b></div>`).join("")}</div>
      <table><thead><tr><th class="l">#</th><th class="l">Team</th>${COLS.map(c => `<th><span class="dot" style="background:${c[2]}"></span>${c[1]}</th>`).join("")}<th>Total</th><th class="l">Progress · gap<br>to ₹50,000</th></tr></thead><tbody>
      ${rows.map((r, i) => `<tr class="${r.g >= TARGET ? "win" : ""}"><td class="rk">${r.g > 0 ? i + 1 : "–"}</td>
        <td class="tm"><div><img src="${r.h.t.logo}" alt=""><span><b>${esc(r.h.t.name)}</b><small>${esc(r.h.t.owner)}</small></span></div></td>
        ${COLS.map(c => cell(r.c[c[0]])).join("")}<td class="tot">${r.g ? money(r.g) : "–"}</td>${pg(r.g)}</tr>`).join("")}
      ${cmg ? `<tr class="cm"><td class="rk">★</td><td class="tm"><div><img src="../../assets/knpl-logo.png" alt=""><span><b>KNPL Committee</b><small>Allowance above ₹15,000 → SAHAYOG</small></span></div></td>
        ${COLS.map(c => cell(cmc[c[0]])).join("")}<td class="tot">${inr(cmg)}</td><td class="pg"><span style="color:#9cc4ff">Committee head · no target</span></td></tr>` : ""}
      </tbody></table>
      <div class="ft"><div class="qr">${window.KNPLQR ? KNPLQR.svg(LOG, "M") : ""}</div>
        <div class="tx"><h3>See your team’s live position</h3><p>Open the <b>Sponsorship Log</b> → tap your team → enter the <b>last 4 digits</b> of your WhatsApp number. Owners can pay the caution deposit there; every player gets the team link and the open sponsorships to share.</p><span class="ln">knplseason7.github.io/knpl7-cover-drive/log</span></div>
        <div class="mot">Every rupee brings us closer – together.<small>Dream big, achieve big · Making the Impossible a Reality</small></div></div>
      <p class="note">Amounts include confirmed and awaiting-confirmation sponsorships. Jersey sponsorship is counted after the ₹4,900 jersey cost.${hasMV ? " Credit moves are sponsorship credit shifted between heads by agreement." : ""}${D.direct ? " Sponsorships not linked to any team (" + inr(D.direct) + ") are included in the total raised." : ""}</p>`;
    fit();
  }
  function fit() { const p = $("#poster"), w = document.querySelector(".stage").clientWidth - 40, s = Math.min(1, w / 1800); p.style.transform = "scale(" + s + ")"; p.parentElement.style.height = (p.offsetHeight * s + 40) + "px"; }
  window.addEventListener("resize", fit);
  async function load() {
    $("#st").textContent = "Loading the latest figures…"; $("#dl").disabled = true;
    try { draw(build(await fetchRaw())); $("#st").textContent = "Live figures loaded ✓"; $("#dl").disabled = false; }
    catch (e) { $("#st").textContent = "Could not load: " + (e.message || e) + " – tap Refresh."; }
  }
  $("#re").onclick = load;
  $("#dl").onclick = async () => {
    const b = $("#dl"), p = $("#poster"); b.disabled = true; b.textContent = "Preparing…";
    const t = p.style.transform; p.style.transform = "none";
    try { await document.fonts.ready;
      const c = await html2canvas(p, { scale: 2, backgroundColor: "#071226", useCORS: true, logging: false });
      const a = document.createElement("a"), d = new Date();
      a.download = "KNPL-7_Sponsorship_Summary_" + d.getDate() + "-" + (d.getMonth() + 1) + "-" + d.getFullYear() + ".png";
      a.href = c.toDataURL("image/png"); a.click();
    } catch (e) { alert("Could not make the image: " + (e.message || e)); }
    p.style.transform = t; fit(); b.disabled = false; b.textContent = "⬇ Download PNG";
  };
  load();
})();
