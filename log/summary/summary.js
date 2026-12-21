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
  const SQUAD = 14, JRATE = 350;                     // jersey manufacturing cost = 14 × ₹350 = ₹4,900 (JERSEY_FEE)
  const ORDER = ["CD", "SD", "FL", "PB", "AM", "OT"];
  const $ = s => document.querySelector(s);
  const money = v => v ? (v < 0 ? "−" : "") + inr(Math.abs(v)) : "–";
  let DEP = null;                                     // team name (normalised) -> { paid, wait }
  async function loadDeposits(pin) {
    const r = await fetch(TDAPI, { method: "POST", body: JSON.stringify({ fn: "teamDeskAdmin", args: [pin] }), redirect: "follow" }).then(x => x.json());
    const d = r && (r.result || r.data || r); if (!r || r.ok === false || !d || !d.payments) throw new Error((r && (r.error || r.message)) || "Wrong PIN or the Team Desk did not answer.");
    const out = {}; TEAMS.forEach(t => out[norm(t.name)] = { paid: 0, wait: 0 });
    d.payments.filter(p => /^CD\d/.test(p.type)).forEach(p => { const o = out[norm(p.team)]; if (!o) return; if (p.status === "APPROVED") o.paid += Number(p.amount) || 0; else if (p.status === "PENDING") o.wait += Number(p.amount) || 0; });
    return out;
  }
  function split(h) {
    const c = { JY: 0, MV: 0 }; ORDER.forEach(x => c[x] = 0);
    h.list.forEach(e => { if (/^Team Jersey Sponsor/.test(e.what)) c.JY += e.v; else if (!e.cat) c.MV += e.v; else c[e.cat] = (c[e.cat] || 0) + e.v; });
    return c;
  }
  function acct(h, S) {                               // owner account for one team
    const jSp = !!h.jersey, jDue = jSp ? 0 : JERSEY_FEE;
    const tba = Math.round(Math.max(0, S - DEPOSIT) * RATE);
    const net = Math.max(0, tba - jDue), pay = Math.max(0, jDue - tba);
    const refund = Math.min(DEPOSIT, Math.max(0, S));
    const dep = DEP ? DEP[norm(h.t.name)] : null;
    return { jSp, jDue, tba, net, pay, refund, dep };
  }
  function drawFull(D) {
    const rows = D.ranked.map(h => { const g = h.conf + h.wait; return { h, c: split(h), g, a: acct(h, g) }; });
    const cm = D.H.COMMITTEE, cmc = split(cm), cmg = cm.conf + cm.wait;
    const teamsTotal = rows.reduce((s, r) => s + r.g, 0), all = teamsTotal + cmg + D.direct, goal = TARGET * TEAMS.length;
    const wins = rows.filter(r => r.g >= TARGET).length, gapAll = rows.reduce((s, r) => s + Math.min(TARGET, Math.max(0, TARGET - r.g)), 0);
    const jOpen = rows.filter(r => !r.a.jSp).length;
    const hasMV = rows.some(r => r.c.MV) || cmc.MV;
    const COLS = [["CD", "Cover Drive", CATS.CD[1]], ["JY", "Jersey<br><i>net of ₹4,900</i>", "#ff6b8b"], ["SD", "Straight Drive", CATS.SD[1]], ["FL", "Flick", CATS.FL[1]], ["PB", "Poster Boy", CATS.PB[1]], ["AM", "Annadanam", CATS.AM[1]], ["OT", "Others", CATS.OT[1]]].concat(hasMV ? [["MV", "Credit moves", "#6aa8ff"]] : []);
    const sumC = x => rows.reduce((s, r) => s + r.c[x], 0);
    const sumA = f => rows.reduce((s, r) => s + f(r), 0);
    const num = (v, cls) => `<td class="n${v ? "" : " z"}${v < 0 ? " neg" : ""}${cls ? " " + cls : ""}">${money(v)}</td>`;
    const prog = g => { const p = Math.max(0, Math.min(100, g / TARGET * 100)), win = g >= TARGET, col = win ? "#e9b949" : p >= 50 ? "#35c4b5" : "#6aa8ff";
      return `<td class="pg"><div class="pb"><i style="width:${p}%;background:${col}"></i></div><span class="${win ? "ok" : ""}">${win ? "🏆 Achieved" : Math.floor(p) + "%"}</span></td>`; };
    const gapTd = g => g >= TARGET ? `<td class="n ok">${g > TARGET ? "+" + inr(g - TARGET) : "Done"}</td>` : `<td class="n gap">${inr(TARGET - Math.max(0, g))}</td>`;
    const depTd = a => !DEP ? `<td class="n z">–</td>` : `<td class="n${a.dep.paid >= DEPOSIT ? " ok" : ""}">${money(a.dep.paid)}${a.dep.wait ? `<small>+${inr(a.dep.wait)} awaiting</small>` : ""}</td>`;
    const jTd = a => a.jSp ? `<td class="c ok">✓ Sponsor</td>` : `<td class="n warn">${inr(a.jDue)}</td>`;
    const at = D.at, when = at.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) + ", " + at.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
    $("#poster").innerHTML = `
      <div class="hd"><img src="../../assets/knpl-logo.png" alt="KNPL"><div class="tt"><small>Kerala Namboodiris Premier League · Season 7</small>
        <h1>Sponsorship <span>Summary</span></h1><p>Every team against the ₹50,000 target · category-wise · caution deposit, jersey cost and Team Building Allowance</p></div>
        <div class="asof">Status as on<b>${when}</b></div></div>
      <div class="kpis">
        <div class="kpi gold"><small>Raised so far</small><b>${inr(all)}</b><em>${Math.floor(teamsTotal / goal * 100)}% of the teams' ₹8 lakh target</em><div class="kbar"><i style="width:${Math.min(100, teamsTotal / goal * 100)}%"></i></div></div>
        <div class="kpi"><small>Teams at ₹50,000</small><b>${wins} <i>of ${TEAMS.length}</i></b><em>${TEAMS.length - wins} teams still to reach</em></div>
        <div class="kpi"><small>Gap to close</small><b>${inr(gapAll)}</b><em>across all teams</em></div>
        <div class="kpi"><small>Jersey sponsors</small><b>${TEAMS.length - jOpen} <i>of ${TEAMS.length}</i></b><em>${jOpen} teams pay ₹4,900 jersey cost</em></div>
        <div class="kpi"><small>Team Building Allowance</small><b>${inr(sumA(r => r.a.net))}</b><em>due to teams after jersey cost</em></div>
      </div>
      <div class="sheet"><table>
        <colgroup><col class="c-rk"><col class="c-tm">${COLS.map(() => '<col class="c-n">').join("")}<col class="c-tot"><col class="c-pg"><col class="c-n"><col class="c-n2"><col class="c-n"><col class="c-n"><col class="c-n"><col class="c-n"></colgroup>
        <thead>
          <tr class="grp"><th colspan="2"></th><th colspan="${COLS.length}" class="g1">Sponsorship brought · by category</th><th colspan="3" class="g2">Against the ₹50,000 target</th><th colspan="6" class="g3">Team account</th></tr>
          <tr><th>#</th><th class="l">Team · Owner</th>${COLS.map(c => `<th><span class="dot" style="background:${c[2]}"></span>${c[1]}</th>`).join("")}
            <th class="tot">Total</th><th class="l">Progress</th><th>Gap to<br>₹50,000</th>
            <th>Caution deposit<br>paid <i>(of ₹15,000)</i></th><th>Deposit<br>refund earned</th><th>Jersey cost<br><i>14 × ₹350</i></th><th>TBA<br><i>20% above ₹15,000</i></th><th class="net">TBA to team<br><i>after jersey cost</i></th><th>Jersey cost<br>still to pay</th></tr>
        </thead><tbody>
        ${rows.map((r, i) => `<tr class="${r.g >= TARGET ? "win" : ""}"><td class="rk">${r.g > 0 ? i + 1 : "–"}</td>
          <td class="tm"><div><img src="${r.h.t.logo}" alt=""><span><b>${esc(r.h.t.name)}</b><small>${esc(r.h.t.owner)}</small></span></div></td>
          ${COLS.map(c => num(r.c[c[0]])).join("")}${num(r.g, "tot")}${prog(r.g)}${gapTd(r.g)}
          ${depTd(r.a)}${num(r.a.refund)}${jTd(r.a)}${num(r.a.tba)}${num(r.a.net, "net")}${r.a.pay ? `<td class="n warn">${inr(r.a.pay)}</td>` : `<td class="n z">–</td>`}</tr>`).join("")}
        ${cmg ? `<tr class="cm"><td class="rk">★</td><td class="tm"><div><img src="../../assets/knpl-logo.png" alt=""><span><b>KNPL Committee</b><small>Its allowance above ₹15,000 → SAHAYOG</small></span></div></td>
          ${COLS.map(c => num(cmc[c[0]])).join("")}${num(cmg, "tot")}<td class="pg" colspan="2"><span>Committee head · no target</span></td>
          <td class="n z">–</td><td class="n z">–</td><td class="n z">–</td>${num(Math.round(Math.max(0, cmg - DEPOSIT) * RATE))}<td class="c" colspan="2">→ SAHAYOG fund</td></tr>` : ""}
        </tbody><tfoot><tr><td></td><td class="l">All teams${cmg ? " + Committee" : ""}</td>
          ${COLS.map(c => num(sumC(c[0]) + cmc[c[0]])).join("")}${num(teamsTotal + cmg, "tot")}<td class="pg"><span>${Math.floor(teamsTotal / goal * 100)}% of ₹8 L</span></td><td class="n gap">${inr(gapAll)}</td>
          <td class="n">${DEP ? money(sumA(r => r.a.dep.paid)) : "–"}</td>${num(sumA(r => r.a.refund))}<td class="n warn">${inr(jOpen * JERSEY_FEE)}</td>${num(sumA(r => r.a.tba))}${num(sumA(r => r.a.net), "net")}${num(sumA(r => r.a.pay))}</tr></tfoot>
      </table></div>
      <div class="ft"><div class="qr">${window.KNPLQR ? KNPLQR.svg(LOG, "M") : ""}</div>
        <div class="rules"><h3>How to read this</h3><ul>
          <li><b>Total</b> = all sponsorship credited to the team (confirmed + awaiting confirmation). Team jersey sponsorship counts after the ₹4,900 jersey cost.</li>
          <li><b>Caution deposit</b> ₹15,000 is refunded up to the sponsorship the team brings (<b>Deposit refund earned</b>).</li>
          <li><b>TBA</b> (Team Building Allowance) is 20% of sponsorship above ₹15,000 – zero until a team crosses ₹15,000.</li>
          <li>A team without a <b>jersey sponsor</b> pays the jersey cost (14 × ₹350 = ₹4,900); it is taken from the TBA first, and any balance is paid by the team.</li></ul></div>
        <div class="go"><h3>Your team’s live position</h3><p>Scan or open the <b>Sponsorship Log</b> → tap your team → last 4 digits of your WhatsApp number.</p><span class="ln">knplseason7.github.io/knpl7-cover-drive/log</span><p class="mot">Every rupee brings us closer – together 🙏</p></div></div>
      ${DEP ? "" : `<p class="note">Caution deposit column: open this page with the Team Desk committee PIN to fill it.</p>`}`;
    fit();
  }


  const CNAME = { CD: "Cover Drive", JY: "Jersey", SD: "Straight Drive", FL: "Flick", PB: "Poster Boy", AM: "Annadanam", OT: "Others", MV: "Moved" };
  const CCOL = { CD: CATS.CD[1], JY: "#ff6b8b", SD: CATS.SD[1], FL: CATS.FL[1], PB: CATS.PB[1], AM: CATS.AM[1], OT: CATS.OT[1], MV: "#6aa8ff" };
  const ring = (p, col, size) => { const r = 44, c = 2 * Math.PI * r, d = c * Math.max(0, Math.min(1, p));
    return `<svg viewBox="0 0 100 100" width="${size}" height="${size}"><circle cx="50" cy="50" r="${r}" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="10"/><circle cx="50" cy="50" r="${r}" fill="none" stroke="${col}" stroke-width="10" stroke-linecap="round" stroke-dasharray="${d} ${c}"${d < 0.5 ? ' opacity="0"' : ""} transform="rotate(-90 50 50)"/></svg>`; };
  const chips = c => Object.keys(CNAME).filter(k => c[k]).map(k => `<span class="chip" style="--k:${CCOL[k]}"><i></i>${CNAME[k]} <b>${money(c[k])}</b></span>`).join("") || `<span class="chip none">No sponsorship yet – let’s begin!</span>`;
  function drawCards(D) {
    const rows = D.ranked.map(h => ({ h, c: split(h), g: h.conf + h.wait }));
    const cm = D.H.COMMITTEE, cmg = cm.conf + cm.wait, teamsTotal = rows.reduce((s, r) => s + r.g, 0), all = teamsTotal + cmg + D.direct;
    const wins = rows.filter(r => r.g >= TARGET).length;
    const at = D.at, when = at.toLocaleDateString("en-IN", { day: "numeric", month: "short" }) + ", " + at.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
    const card = (r, i) => { const p = r.g / TARGET, win = r.g >= TARGET, col = win ? "#e9b949" : p >= .5 ? "#35c4b5" : "#6aa8ff";
      return `<div class="tc${win ? " win" : ""}"><div class="tc-top"><span class="rk">${r.g > 0 ? "#" + (i + 1) : ""}</span><img src="${r.h.t.logo}" alt=""><b>${esc(r.h.t.name)}</b></div>
        <div class="tc-mid"><div class="ring">${ring(p, col, 132)}<span>${win ? "🏆" : Math.max(0, Math.floor(p * 100)) + "%"}</span></div>
          <div class="nums"><small>Raised <em class="ml">ലഭിച്ചത്</em></small><b>${r.g ? money(r.g) : "₹0"}</b>
          ${win ? `<p class="done">Target achieved!<em class="ml">ലക്ഷ്യം നേടി!</em></p>` : `<small>Still needed <em class="ml">ഇനി വേണ്ടത്</em></small><b class="gap">${inr(TARGET - Math.max(0, r.g))}</b>`}</div></div>
        <div class="tc-ch">${chips(r.c)}</div></div>`; };
    $("#poster").innerHTML = `
      <div class="s-hd"><img src="../../assets/knpl-logo.png" alt="KNPL"><div><h1>KNPL-7 Sponsorship <span>Team Status</span></h1>
        <p>Target <b>₹50,000</b> per team <span class="ml">· ഓരോ team-നും ലക്ഷ്യം ₹50,000</span> · <b>${inr(all)}</b> raised · <b>${wins} of ${TEAMS.length}</b> teams at target</p></div><div class="s-at">${when}</div></div>
      <div class="cards">${rows.map(card).join("")}</div>
      <div class="s-ft"><div class="qr">${window.KNPLQR ? KNPLQR.svg(LOG, "M") : ""}</div><p><b>See your team & get your team link:</b> Sponsorship Log → tap your team → last 4 digits of WhatsApp number<br><span class="ml">Sponsorship Log തുറന്ന് team-ൽ tap ചെയ്യുക, WhatsApp നമ്പറിന്റെ അവസാന 4 അക്കം നൽകുക.</span><br><span class="lnk">knplseason7.github.io/knpl7-cover-drive/log</span></p><em>Every rupee brings us closer – together 🙏</em></div>`;
    fit();
  }
  function drawOne(D) {
    const no = Number($("#teamsel").value) || 1, h = D.H[norm(TEAMS[no - 1].name)], c = split(h), g = h.conf + h.wait;
    const rank = D.ranked.indexOf(h) + 1, p = g / TARGET, win = g >= TARGET, col = win ? "#e9b949" : p >= .5 ? "#35c4b5" : "#6aa8ff";
    const at = D.at, when = at.toLocaleDateString("en-IN", { day: "numeric", month: "short" }) + ", " + at.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
    const list = Object.keys(CNAME).filter(k => c[k]);
    $("#poster").innerHTML = `
      <div class="one">
        <div class="o-hd"><img src="../../assets/knpl-logo.png" alt="KNPL"><span>KNPL-7 Sponsorship · ${when}</span></div>
        <div class="o-team"><img src="${h.t.logo}" alt=""><div><h1>${esc(h.t.name)}</h1><p>Owner: ${esc(h.t.owner)}${g > 0 ? ` · Rank <b>#${rank}</b> of ${TEAMS.length}` : ""}</p></div></div>
        <div class="o-mid"><div class="ring big">${ring(p, col, 330)}<span>${win ? "🏆" : Math.max(0, Math.floor(p * 100)) + "%"}<small>of ₹50,000</small></span></div>
          <div class="o-nums"><div><small>Raised so far <em class="ml">ഇതുവരെ ലഭിച്ചത്</em></small><b>${money(g) === "–" ? "₹0" : money(g)}</b></div>
            ${win ? `<div class="done"><b>Target achieved! 🎉</b><em class="ml">ലക്ഷ്യം നേടി – അഭിനന്ദനങ്ങൾ!</em></div>` : `<div><small>Still needed <em class="ml">ഇനി വേണ്ടത്</em></small><b class="gap">${inr(TARGET - Math.max(0, g))}</b></div>`}</div></div>
        <div class="o-list"><h3>Sponsorship by category <em class="ml">· category തിരിച്ച്</em></h3>
          ${list.length ? list.map(k => `<div class="o-row"><span><i style="background:${CCOL[k]}"></i>${CNAME[k]}</span><b class="${c[k] < 0 ? "neg" : ""}">${money(c[k])}</b></div>`).join("") : `<div class="o-row"><span>No sponsorship yet – one sponsor from each player and we are there!</span></div>`}</div>
        <div class="o-ft"><div class="qr">${window.KNPLQR ? KNPLQR.svg(LOG, "M") : ""}</div><p>${win ? "Thank you, team! Every extra rupee strengthens KNPL-7." : "If each of our 14 players brings just <b>" + inr(Math.ceil((TARGET - Math.max(0, g)) / 14 / 100) * 100) + "</b>, we reach the target! 💪"}<br><span class="ml">${win ? "നന്ദി! ഓരോ രൂപയും KNPL-7-നെ കൂടുതൽ ശക്തമാക്കുന്നു." : "നമ്മുടെ 14 കളിക്കാരും ഓരോരുത്തരും " + inr(Math.ceil((TARGET - Math.max(0, g)) / 14 / 100) * 100) + " കൊണ്ടുവന്നാൽ ലക്ഷ്യം നേടാം!"}</span><br><span class="lnk">Sponsorship Log → tap your team → last 4 digits</span></p></div>
      </div>`;
    fit();
  }
  let MODE = "cards", LAST = null;
  function draw(D) { LAST = D; document.body.dataset.mode = MODE; ({ cards: drawCards, one: drawOne, simple: drawSimple, full: drawFull }[MODE])(D); }
  function drawSimple(D) {
    const rows = D.ranked.map(h => ({ h, c: split(h), g: h.conf + h.wait }));
    const cm = D.H.COMMITTEE, cmc = split(cm), cmg = cm.conf + cm.wait;
    const teamsTotal = rows.reduce((s, r) => s + r.g, 0), all = teamsTotal + cmg + D.direct;
    const wins = rows.filter(r => r.g >= TARGET).length;
    const hasMV = rows.some(r => r.c.MV) || cmc.MV;
    const COLS = [["CD", "Cover Drive", CATS.CD[1]], ["JY", "Jersey", "#ff6b8b"], ["SD", "Straight Drive", CATS.SD[1]], ["FL", "Flick", CATS.FL[1]], ["PB", "Poster Boy", CATS.PB[1]], ["AM", "Annadanam", CATS.AM[1]], ["OT", "Others", CATS.OT[1]]].concat(hasMV ? [["MV", "Moved", "#6aa8ff"]] : []);
    const v = x => x ? `<td class="n${x < 0 ? " neg" : ""}">${money(x)}</td>` : `<td class="n z">–</td>`;
    const st = g => g >= TARGET ? `<td class="st win">🏆 Target done</td>` : `<td class="st"><div class="pb"><i style="width:${Math.max(0, Math.min(100, g / TARGET * 100))}%"></i></div><b>${inr(TARGET - Math.max(0, g))}</b> to go</td>`;
    const at = D.at, when = at.toLocaleDateString("en-IN", { day: "numeric", month: "short" }) + ", " + at.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
    const sum = x => rows.reduce((s, r) => s + r.c[x], 0) + cmc[x];
    $("#poster").innerHTML = `
      <div class="s-hd"><img src="../../assets/knpl-logo.png" alt="KNPL"><div><h1>KNPL-7 Sponsorship <span>Summary</span></h1>
        <p>Target ₹50,000 per team · <b>${inr(all)}</b> raised · <b>${wins} of ${TEAMS.length}</b> teams at target</p></div><div class="s-at">${when}</div></div>
      <table class="s-tb"><thead><tr><th class="l">Team</th>${COLS.map(c => `<th><span class="dot" style="background:${c[2]}"></span>${c[1]}</th>`).join("")}<th class="tot">Total</th><th class="l">Gap to ₹50,000</th></tr></thead><tbody>
      ${rows.map(r => `<tr class="${r.g >= TARGET ? "win" : ""}"><td class="tm"><div><img src="${r.h.t.logo}" alt=""><b>${esc(r.h.t.name)}</b></div></td>${COLS.map(c => v(r.c[c[0]])).join("")}<td class="n tot">${r.g ? money(r.g) : "–"}</td>${st(r.g)}</tr>`).join("")}
      ${cmg ? `<tr class="cm"><td class="tm"><div><img src="../../assets/knpl-logo.png" alt=""><b>KNPL Committee</b></div></td>${COLS.map(c => v(cmc[c[0]])).join("")}<td class="n tot">${money(cmg)}</td><td class="st">→ SAHAYOG</td></tr>` : ""}
      </tbody><tfoot><tr><td>Total</td>${COLS.map(c => v(sum(c[0]))).join("")}<td class="n tot">${inr(teamsTotal + cmg)}</td><td></td></tr></tfoot></table>
      <div class="s-ft"><div class="qr">${window.KNPLQR ? KNPLQR.svg(LOG, "M") : ""}</div><p><b>Your team’s live position:</b> Sponsorship Log → tap your team → last 4 digits of WhatsApp number<br><span>knplseason7.github.io/knpl7-cover-drive/log</span></p><em>Every rupee brings us closer – together 🙏</em></div>`;
    fit();
  }
  const WIDTH = 2400;
  function fit() { const p = $("#poster"), w = document.querySelector(".stage").clientWidth - 40, s = Math.min(1, w / WIDTH); p.style.transform = "scale(" + s + ")"; p.parentElement.style.height = (p.offsetHeight * s + 40) + "px"; }
  window.addEventListener("resize", fit);
  let RAW = null;
  async function load() {
    $("#st").textContent = "Loading the latest figures…"; $("#dl").disabled = true;
    try {
      const pin = (() => { try { return sessionStorage.getItem("knpl_sum_pin"); } catch (e) { return null; } })();
      const [raw] = await Promise.all([fetchRaw(), pin ? loadDeposits(pin).then(d => DEP = d).catch(e => { DEP = null; $("#pinmsg").textContent = e.message; }) : null]);
      RAW = raw; draw(build(raw)); $("#st").textContent = "Live figures loaded ✓" + (DEP ? " · deposits included" : " · add the committee PIN for deposits"); $("#dl").disabled = false;
    } catch (e) { $("#st").textContent = "Could not load: " + (e.message || e) + " – tap Refresh."; }
  }
  $("#re").onclick = load;
  $("#teamsel").innerHTML = TEAMS.map(t => `<option value="${t.no}">${esc(t.name)}</option>`).join("");
  $("#teamsel").onchange = () => { if (LAST && MODE === "one") draw(LAST); };
  document.querySelectorAll(".mode [data-mode]").forEach(b => b.onclick = () => { MODE = b.dataset.mode; document.querySelectorAll(".mode [data-mode]").forEach(x => x.classList.toggle("on", x === b)); if (LAST) draw(LAST); });
  $("#pingo").onclick = async () => {
    const v = $("#pin").value.trim(); if (!v) return; $("#pinmsg").textContent = "Checking…";
    try { DEP = await loadDeposits(v); try { sessionStorage.setItem("knpl_sum_pin", v); } catch (e) {} $("#pinmsg").textContent = "Deposits loaded ✓"; if (RAW) draw(build(RAW)); }
    catch (e) { $("#pinmsg").textContent = e.message; }
  };
  $("#dl").onclick = async () => {
    const b = $("#dl"), p = $("#poster"); b.disabled = true; b.textContent = "Preparing…";
    const t = p.style.transform, st = p.parentElement; p.style.transform = "none"; st.style.height = "auto"; st.style.overflow = "visible";
    try { await document.fonts.ready;
      const c = await html2canvas(p, { scale: MODE === "full" ? 1.5 : 2, backgroundColor: "#071226", useCORS: true, logging: false });
      const a = document.createElement("a"), d = new Date();
      a.download = (MODE === "one" ? "KNPL-7_" + TEAMS[(Number($("#teamsel").value) || 1) - 1].name.replace(/\s+/g, "_") + "_Sponsorship_" : "KNPL-7_Sponsorship_Summary_") + d.getDate() + "-" + (d.getMonth() + 1) + "-" + d.getFullYear() + ".png";
      a.href = c.toDataURL("image/png"); a.click();
    } catch (e) { alert("Could not make the image (" + (e.message || e) + "). Please take a screenshot of the page instead."); }
    p.style.transform = t; st.style.overflow = ""; fit(); b.disabled = false; b.textContent = "⬇ Download PNG";
  };
  load();
})();
