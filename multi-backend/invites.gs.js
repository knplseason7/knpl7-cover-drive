
/* ============================ SPONSOR INVITES (Team Desk follow-up) ============================
   A franchise creates an invite on the Team Desk (its team code is checked with the Team Desk server).
   The sponsorship page reports what the sponsor does with the link: opened, choosing, form, submitted.
   The Team Desk lists its own invites with the live approval status of each request. */
const TEAMDESK_API = 'https://script.google.com/macros/s/AKfycbxX7MQ9VkfZo7USkdxQzldaOVKIkE8hFiwe-xZsJl_ynAKcGBu8wRX6OmwMBTb22ARg/exec';
const OTHER_APIS = {
  CD: 'https://script.google.com/macros/s/AKfycbzhb0N02RyK_lLfsMxQCooY_BRN1MtGhnVCVc7Wn4w6RtdVdPc30k3QaJs4gzgSkEOF/exec',
  FL: 'https://script.google.com/macros/s/AKfycby1VzRbBVcU8t_I7YYQqL1E8Hskmt9ZgBZDSpMDOAwudSc0bIzQBlsmZ592Xzc_iSkgyQ/exec'
};
const INV_SHEET = 'Invites';
const INV_HEAD = ['Invite ID', 'Created At', 'Team No', 'Team', 'Sponsor (label)', 'From (Rs)', 'To (Rs)', 'Opened At', 'Opens', 'Last Seen',
  'Choosing At', 'Category', 'Form At', 'Submitted At', 'Receipt No', 'Amount (Rs)', 'Mobile', 'Stage'];
const IC = {}; INV_HEAD.forEach((h, i) => IC[h] = i);
const STAGES = ['sent', 'opened', 'choosing', 'form', 'submitted'];

function invSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(INV_SHEET);
  if (!sh) {
    sh = ss.insertSheet(INV_SHEET);
    sh.getRange(1, 1, 1, INV_HEAD.length).setValues([INV_HEAD]).setFontWeight('bold').setBackground('#0d1b33').setFontColor('#e9b949');
    sh.setFrozenRows(1);
  }
  return sh;
}
const norm_ = s => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');

/* The Team Desk code decides which team is asking (cached 6 h). */
function teamOfCode_(code) {
  code = String(code || '').trim();
  if (code.length < 4) throw new Error('Please log in to the Team Desk again.');
  const cache = CacheService.getScriptCache(), key = 'tc_' + Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, code)).slice(0, 40);
  const hit = cache.get(key); if (hit) return JSON.parse(hit);
  const res = UrlFetchApp.fetch(TEAMDESK_API, { method: 'post', contentType: 'text/plain;charset=utf-8', payload: JSON.stringify({ fn: 'teamDeskLogin', args: [code] }), muteHttpExceptions: true, followRedirects: true });
  let j; try { j = JSON.parse(res.getContentText()); } catch (e) { j = {}; }
  if (!j.ok || !j.result || !j.result.team) throw new Error('Your Team Desk code could not be checked. Please log in again.');
  const i = TEAMS.map(norm_).indexOf(norm_(j.result.team));
  if (i < 0) throw new Error('Team not recognised: ' + j.result.team);
  const t = { no: i + 1, name: TEAMS[i] };
  cache.put(key, JSON.stringify(t), 21600);
  return t;
}

function inviteCreate_(b) {
  const t = teamOfCode_(b.code), sh = invSheet_();
  const id = Utilities.getUuid().replace(/-/g, '').slice(0, 10).toUpperCase();
  const from = Math.max(0, Math.round(Number(b.from) || 0)), to = Math.max(0, Math.round(Number(b.to) || 0));
  const row = new Array(INV_HEAD.length).fill('');
  row[IC['Invite ID']] = id; row[IC['Created At']] = new Date(); row[IC['Team No']] = t.no; row[IC['Team']] = t.name;
  row[IC['Sponsor (label)']] = clean_(String(b.label || '').slice(0, 80)); row[IC['From (Rs)']] = from || ''; row[IC['To (Rs)']] = to || '';
  row[IC['Opens']] = 0; row[IC['Stage']] = 'sent';
  sh.appendRow(row);
  return { ok: true, id: id, team: t };
}

function track_(b) {
  const id = String(b.inv || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (!id) return { ok: false };
  const sh = invSheet_(), n = sh.getLastRow() - 1; if (n < 1) return { ok: false };
  const ids = sh.getRange(2, 1, n, 1).getValues().map(r => String(r[0]));
  const i = ids.indexOf(id); if (i < 0) return { ok: false };
  const r = i + 2, rng = sh.getRange(r, 1, 1, INV_HEAD.length), v = rng.getValues()[0], now = new Date();
  const ev = String(b.ev || ''), cur = STAGES.indexOf(String(v[IC['Stage']]));
  const up = s => { if (STAGES.indexOf(s) > cur) v[IC['Stage']] = s; };
  v[IC['Last Seen']] = now;
  if (ev === 'open') { v[IC['Opens']] = (Number(v[IC['Opens']]) || 0) + 1; if (!v[IC['Opened At']]) v[IC['Opened At']] = now; up('opened'); }
  if (ev === 'choose') { if (!v[IC['Choosing At']]) v[IC['Choosing At']] = now; v[IC['Category']] = clean_(String(b.cat || '').slice(0, 4)); up('choosing'); }
  if (ev === 'form') { if (!v[IC['Form At']]) v[IC['Form At']] = now; up('form'); }
  if (ev === 'submit' && b.receipt) {
    v[IC['Submitted At']] = now; v[IC['Category']] = clean_(String(b.cat || '').slice(0, 4));
    const prev = String(v[IC['Receipt No']] || '');
    const rec = String(b.receipt).toUpperCase().replace(/[^A-Z0-9-]/g, '');
    v[IC['Receipt No']] = prev && prev.indexOf(rec) < 0 ? prev + ',' + rec : rec;
    v[IC['Amount (Rs)']] = (prev && prev.indexOf(rec) < 0 ? Number(v[IC['Amount (Rs)']]) || 0 : 0) + (Number(b.amount) || 0);
    v[IC['Mobile']] = "'" + String(b.mobile || '').replace(/[^0-9+]/g, '').slice(0, 16);
    v[IC['Stage']] = 'submitted';
  }
  rng.setValues([v]);
  return { ok: true };
}

/* Request status: Confirmed / Rejected / Pending Verification, from the right register */
function receiptStatus_(rec, mobile) {
  const cache = CacheService.getScriptCache(), k = 'rs_' + rec, hit = cache.get(k); if (hit) return hit;
  const code = (rec.match(/^KNPL7-([A-Z]{2})-/) || [])[1];
  let st = '';
  if (CATS[code]) {
    use_(code);
    const rows = rows_().filter(r => String(r[COL['Receipt No']]) === rec);
    st = !rows.length ? 'Missing' : rows.some(r => r[COL['Status']] === 'Rejected') ? 'Rejected' : rows.every(r => r[COL['Status']] === 'Confirmed') ? 'Confirmed' : 'Pending Verification';
  } else if (OTHER_APIS[code]) {
    try {
      const res = UrlFetchApp.fetch(OTHER_APIS[code] + '?action=lookup&receipt=' + encodeURIComponent(rec) + '&mobile=' + encodeURIComponent(mobile), { muteHttpExceptions: true, followRedirects: true });
      const j = JSON.parse(res.getContentText()); st = j.ok ? j.status : 'Missing';
    } catch (e) { st = ''; }
  }
  if (st) cache.put(k, st, 300);
  return st;
}

function invites_(b) {
  const t = teamOfCode_(b.code), sh = invSheet_(), n = sh.getLastRow() - 1;
  if (n < 1) return { ok: true, team: t, invites: [] };
  const iso = d => d instanceof Date ? d.toISOString() : '';
  const list = sh.getRange(2, 1, n, INV_HEAD.length).getValues().filter(v => Number(v[IC['Team No']]) === t.no).map(v => {
    const recs = String(v[IC['Receipt No']] || '').split(',').filter(String), mob = String(v[IC['Mobile']] || '').replace(/^'/, '');
    const sts = recs.map(r => ({ no: r, status: receiptStatus_(r, mob) }));
    let stage = String(v[IC['Stage']] || 'sent');
    if (sts.length) stage = sts.every(s => s.status === 'Confirmed') ? 'approved' : sts.some(s => s.status === 'Rejected') && !sts.some(s => s.status !== 'Rejected') ? 'rejected' : 'submitted';
    return { id: v[IC['Invite ID']], created: iso(v[IC['Created At']]), label: v[IC['Sponsor (label)']], from: v[IC['From (Rs)']], to: v[IC['To (Rs)']],
      opened: iso(v[IC['Opened At']]), opens: Number(v[IC['Opens']]) || 0, lastSeen: iso(v[IC['Last Seen']]), choosing: iso(v[IC['Choosing At']]),
      form: iso(v[IC['Form At']]), submitted: iso(v[IC['Submitted At']]), cat: v[IC['Category']], amount: Number(v[IC['Amount (Rs)']]) || 0,
      receipts: sts, mobile: mob, stage: stage };
  }).reverse();
  return { ok: true, team: t, invites: list };
}

function inviteDelete_(b) {
  const t = teamOfCode_(b.code), sh = invSheet_(), n = sh.getLastRow() - 1; if (n < 1) return { ok: true };
  const vals = sh.getRange(2, 1, n, INV_HEAD.length).getValues();
  for (let i = vals.length - 1; i >= 0; i--) if (String(vals[i][0]) === String(b.id) && Number(vals[i][IC['Team No']]) === t.no && !vals[i][IC['Receipt No']]) sh.deleteRow(i + 2);
  return { ok: true };
}

/* Run once from the editor after updating: grants the "connect to an external service" permission and creates the Invites tab. */
function authorize() {
  invSheet_();
  UrlFetchApp.fetch(TEAMDESK_API, { method: 'post', contentType: 'text/plain;charset=utf-8', payload: JSON.stringify({ fn: 'teamDeskStatus', args: [] }), muteHttpExceptions: true });
  CacheService.getScriptCache().put('auth_ok', '1', 60);
  Logger.log('Permissions OK. Invites tab ready.');
}
