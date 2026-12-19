/**
 * KNPL-7 Sponsorship Portals - combined Google Apps Script backend for
 *   SD  THE "STRAIGHT DRIVE" CATEGORY
 *   PB  THE KNPL POSTER BOY
 *   AM  THE "ANNADANAM MITHRA" CATEGORY
 * -------------------------------------------------------------------
 * One Google Sheet, one tab per category (same columns as the Cover Drive and Flick registers,
 * so the Finance Desk reads them the same way). Run setup() once, then
 * Deploy > New deployment > Web app (Execute as: Me, Access: Anyone).
 * Every web call carries ?cat=SD|PB|AM (GET) or "cat" in the JSON body (POST).
 */

/* ============================ SETTINGS ============================ */
const SETTINGS = {
  SHEET_NAME: 'Sponsorships',
  SUMMARY_SHEET: 'Summary',
  UPLOAD_FOLDER_NAME: 'KNPL-7 Sponsor Uploads (Straight Drive, Poster Boy, Annadanam Mithra)',
  RECEIPT_PREFIX: 'KNPL7-FL-',

  // Status given to every new entry. Change the Status cell in the sheet to
  // "Confirmed" after you see the money in the bank, or "Rejected" to free the slot.
  DEFAULT_STATUS: 'Pending Verification',
  STATUSES: ['Pending Verification', 'Confirmed', 'Rejected'],
  FREE_SLOT_STATUSES: ['Rejected'],          // these rows do NOT block a slot

  // E-mails
  SEND_SPONSOR_EMAIL: true,                  // acknowledgement mail to the sponsor
  ADMIN_EMAILS: '',                          // e.g. 'core1@gmail.com,core2@gmail.com'
  EVENT_LINE: 'KNPL Season 7 · 11–14 February 2027 · FISAT & Boundary Cricket Grounds, Angamaly',

  MAX_FILE_BYTES: 10 * 1024 * 1024,

  // Sponsorship portal address (used in the approval e-mail / WhatsApp message)
  PORTAL_URL: '',
  // "KNPL Admin ▸ Release requests pending too long" rejects requests older than this
  PENDING_HOLD_HOURS: 48,
  CAT_LABEL: ''
};

const BASE = 'https://knplseason7.github.io/knpl7-cover-drive/';
const DIRECT = 'Direct - KNPL Sponsorship Desk';

/* Tariff per category - keep in sync with each portal's js/config.js and the brochures.
   closesAt (India time): last moment the item can be booked. */
const CATS = {
  SD: { label: '"Straight Drive" Category', sheet: 'Straight Drive', prefix: 'KNPL7-SD-', portal: BASE + 'straight-drive/', items: [
    { code: 'SD01', name: 'KNPL-7 Star of the Match Award', slots: 47, rate: 750 },
    { code: 'SD02', name: 'KNPL-7 Game Changer Award', slots: 47, rate: 600 },
    { code: 'SD03', name: 'KNPL-7 Salute Memento', slots: 47, rate: 500 },
    { code: 'SD04', name: 'KNPL-7 Russet Cap (MVP XI)', slots: 11, rate: 750 },
    { code: 'SD05', name: 'KNPL-7 Tournament Balls', slots: 25, rate: 500 },
    { code: 'SD06', name: 'KNPL-7 Match Officials Sponsor', slots: 40, rate: 500 }
  ] },
  PB: { label: 'The KNPL Poster Boy', sheet: 'Poster Boy', prefix: 'KNPL7-PB-', portal: BASE + 'poster-boy/', items: [
    { code: 'PB01', name: 'KNPL-7 Auction Sponsor', slots: 1, rate: 25000, closesAt: '2026-12-10T23:59:59+05:30' },
    { code: 'PB02', name: 'KNPL-7 Legion Board Sponsor', slots: 1, rate: 25000, closesAt: '2026-12-10T23:59:59+05:30' },
    { code: 'PB03', name: 'KNPL-7 Auction Live Sponsor (TENVOX BIDCAST)', slots: 1, rate: 10000, closesAt: '2026-12-10T23:59:59+05:30' },
    { code: 'PB04', name: 'KNPL Legion 14 (auction squad contest)', slots: 1, rate: 10000, closesAt: '2026-12-10T20:30:00+05:30' },
    { code: 'PB05', name: 'Bid Prophet & Pavilion Pick (live auction games)', slots: 1, rate: 10000, closesAt: '2026-12-10T20:30:00+05:30' },
    { code: 'PB06', name: 'KNPL Dream XI (fantasy contest)', slots: 1, rate: 25000, closesAt: '2027-02-05T23:59:59+05:30' },
    { code: 'PB07', name: 'KNPL FlexCard (award posters)', slots: 1, rate: 15000, closesAt: '2027-02-05T23:59:59+05:30' },
    { code: 'PB08', name: 'Thuppan - KNPL Smart Assistant', slots: 1, rate: 10000, closesAt: '2027-02-05T23:59:59+05:30' },
    { code: 'PB09', name: 'The Fame Frame (selfie wall) - per ground', slots: 2, rate: 10000, closesAt: '2027-02-05T23:59:59+05:30' },
    { code: 'PB10', name: 'Whole-Day Telecast Partner - per day per ground', slots: 8, rate: 25000, closesAt: '2027-02-05T23:59:59+05:30' },
    { code: 'PB11', name: 'Match Telecast Sponsor - per match', slots: 47, rate: 2000, closesAt: '2027-02-05T23:59:59+05:30' },
    { code: 'PB12', name: 'Match Telecast Co-Sponsor - per match', slots: 47, rate: 1000, closesAt: '2027-02-05T23:59:59+05:30' }
  ] },
  AM: { label: '"Annadanam Mithra" Category', sheet: 'Annadanam Mithra', prefix: 'KNPL7-AM-', portal: BASE + 'annadanam-mithra/', allowDirect: true, items: [
    { code: 'AM01', name: 'Rice (kg)', slots: 85, rate: 55 },
    { code: 'AM02', name: 'Dal - Parippu (kg)', slots: 35, rate: 150 },
    { code: 'AM03', name: 'Idli Rice - Ponni (kg)', slots: 45, rate: 70 },
    { code: 'AM04', name: 'Urad Dal (kg)', slots: 25, rate: 175 },
    { code: 'AM05', name: 'Sugar (kg)', slots: 25, rate: 55 },
    { code: 'AM06', name: 'Coconut Oil (kg)', slots: 25, rate: 300 },
    { code: 'AM07', name: 'Pappadam (kg)', slots: 25, rate: 220 },
    { code: 'AM08', name: 'Coconut (nos.)', slots: 180, rate: 45 },
    { code: 'AM09', name: 'Milk (packet)', slots: 100, rate: 32 },
    { code: 'AM10', name: 'Curd (packet)', slots: 100, rate: 45 }
  ] },
  /* OT = Others: one open item, the sponsor types any amount (Rs 1 to Rs 5,00,000). Booked under the Finance Desk head Others. */
  OT: { label: 'Others - General Sponsorship', sheet: 'Others', prefix: 'KNPL7-OT-', portal: BASE + 'hub/', allowDirect: true, autoCreate: true, items: [
    { code: 'OT01', name: 'General Sponsorship (any amount)', slots: 100000, rate: 1, openAmount: true, minAmount: 1, maxAmount: 500000 }
  ] }
};
let ITEMS = [];
let CUR = '';

/* Switch every setting to one category (each web call / menu action works on one category) */
function use_(code) {
  const k = String(code || '').toUpperCase();
  const c = CATS[k];
  if (!c) throw new Error('Unknown category');
  CUR = k;
  SETTINGS.SHEET_NAME = c.sheet;
  SETTINGS.RECEIPT_PREFIX = c.prefix;
  SETTINGS.PORTAL_URL = c.portal;
  SETTINGS.CAT_LABEL = c.label;
  ITEMS = c.items;
  return c;
}
function useActiveSheet_() {
  const name = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet().getName();
  const code = Object.keys(CATS).filter(k => CATS[k].sheet === name)[0];
  if (!code) throw new Error('Open one of the category tabs (' + Object.keys(CATS).map(k => CATS[k].sheet).join(', ') + ') and select the request row(s) first.');
  return use_(code);
}
function isClosed_(it) { return !!(it.closesAt && Date.now() > new Date(it.closesAt).getTime()); }

const TEAMS = [
  'Devils Of Chitrakoot', 'Ayodhya Warriors', 'Spartans Of Nalanda', 'Mighty Mithilas',
  'Kalinga United', 'Kurukshetra Yodhas', 'Jaguars Of Jhansi', 'Knights Of Kanchi',
  'Kombans Of Pataleeputhra', 'Kaaliyanz Of Dwaraka', 'Madhura Mavericks', 'Panchaala Panthers',
  'Gandhara Giants', 'Vamos Vrindavan', 'Guardians Of Kamboja', 'Varahas Of Vijayanagara'
];

const HEADERS = [
  'Timestamp', 'Receipt No', 'Status', 'Item Code', 'Sponsorship', 'Qty', 'Rate (Rs)', 'Amount (Rs)',
  'Receipt Total (Rs)', 'Sponsor / Company Name', 'Name to Advertise', 'Contact Person', 'Mobile',
  'Email', 'City / Address', 'Social Media Handles', 'Promoter Team', 'Payment Mode',
  'Transaction Ref / UTR', 'Payment Date', 'Logo URL', 'Leaflet URL', 'Payment Proof URL',
  'Message / Notes', 'Logo File ID', 'Jersey Team', 'Approved / Rejected At', 'Approved / Rejected By',
  'Notify Sponsor (WhatsApp)'
];
const COL = {}; HEADERS.forEach((h, i) => COL[h] = i);

/* ============================ ONE-TIME SETUP ============================ */
function setup() {
  Object.keys(CATS).forEach(k => { use_(k); setupCat_(); });
  const ss0 = SpreadsheetApp.getActiveSpreadsheet();
  ['Sheet1'].forEach(n => { const s = ss0.getSheetByName(n); if (s && s.getLastRow() < 1) ss0.deleteSheet(s); });
  setupCommon_();
}

function setupCat_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SETTINGS.SHEET_NAME);
  if (!sh) sh = ss.insertSheet(SETTINGS.SHEET_NAME, 0);
  sh.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS])
    .setFontWeight('bold').setBackground('#04221c').setFontColor('#e8875a');
  sh.setFrozenRows(1);
  sh.setColumnWidths(1, HEADERS.length, 150);
  const rule = SpreadsheetApp.newDataValidation().requireValueInList(SETTINGS.STATUSES, true).build();
  sh.getRange(2, COL['Status'] + 1, 2000, 1).setDataValidation(rule);
  sh.setTabColor({ SD: '#35c4b5', PB: '#a98bff', AM: '#7fc96b', OT: '#9aa5b1' }[CUR]);

  // Conditional colours for status
  const statusRange = sh.getRange(2, COL['Status'] + 1, 2000, 1);
  sh.setConditionalFormatRules([
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('Confirmed').setBackground('#d9f2d9').setRanges([statusRange]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('Pending Verification').setBackground('#fff2cc').setRanges([statusRange]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('Rejected').setBackground('#f4cccc').setRanges([statusRange]).build()
  ]);

  // Summary sheet with live formulas
  const smName = 'Summary - ' + SETTINGS.SHEET_NAME;
  let sm = ss.getSheetByName(smName);
  if (!sm) sm = ss.insertSheet(smName);
  sm.clear();
  sm.getRange(1, 1, 1, 8).setValues([[
    'Code', 'Sponsorship', 'Slots', 'Rate (Rs)', 'Booked (incl. pending)', 'Confirmed', 'Available', 'Confirmed Amount (Rs)'
  ]]).setFontWeight('bold').setBackground('#04221c').setFontColor('#e8875a');
  const S = "'" + SETTINGS.SHEET_NAME + "'!";
  const codeCol = S + colLetter_(COL['Item Code'] + 1) + ':' + colLetter_(COL['Item Code'] + 1);
  const qtyCol = S + colLetter_(COL['Qty'] + 1) + ':' + colLetter_(COL['Qty'] + 1);
  const stCol = S + colLetter_(COL['Status'] + 1) + ':' + colLetter_(COL['Status'] + 1);
  const amtCol = S + colLetter_(COL['Amount (Rs)'] + 1) + ':' + colLetter_(COL['Amount (Rs)'] + 1);
  ITEMS.forEach((it, i) => {
    const r = i + 2;
    sm.getRange(r, 1, 1, 8).setValues([[
      it.code, it.name, it.slots, it.rate,
      `=SUMIFS(${qtyCol},${codeCol},A${r},${stCol},"<>Rejected")`,
      `=SUMIFS(${qtyCol},${codeCol},A${r},${stCol},"Confirmed")`,
      `=C${r}-E${r}`,
      `=SUMIFS(${amtCol},${codeCol},A${r},${stCol},"Confirmed")`
    ]]);
  });
  const last = ITEMS.length + 2;
  sm.getRange(last, 2).setValue('TOTAL').setFontWeight('bold');
  sm.getRange(last, 3).setFormula(`=SUM(C2:C${last - 1})`);
  sm.getRange(last, 5, 1, 4).setFormulas([[
    `=SUM(E2:E${last - 1})`, `=SUM(F2:F${last - 1})`, `=SUM(G2:G${last - 1})`, `=SUM(H2:H${last - 1})`
  ]]);
  sm.setColumnWidth(2, 300);

}

function setupCommon_() {
  // Upload folder
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('FOLDER_ID')) {
    const folder = DriveApp.createFolder(SETTINGS.UPLOAD_FOLDER_NAME);
    props.setProperty('FOLDER_ID', folder.getId());
  }
  Object.keys(CATS).forEach(k => { if (!props.getProperty('RECEIPT_SEQ_' + k)) props.setProperty('RECEIPT_SEQ_' + k, '0'); });
  Logger.log('Setup complete. Upload folder: ' + DriveApp.getFolderById(props.getProperty('FOLDER_ID')).getUrl());
}

/* Upload folder that heals itself: if the saved folder was deleted, moved to bin or is not reachable by
   this script's account, a new one is created and remembered, so a sponsor's form never fails for this. */
function uploadFolder_() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty('FOLDER_ID');
  if (id) { try { const f = DriveApp.getFolderById(id); if (!f.isTrashed()) return f; } catch (e) { console.error('Upload folder not usable: ' + e); } }
  try {
    const f = DriveApp.createFolder(SETTINGS.UPLOAD_FOLDER_NAME);
    props.setProperty('FOLDER_ID', f.getId());
    return f;
  } catch (e) { console.error('Could not create upload folder: ' + e); return null; }
}

/* ============================ WEB ENDPOINTS ============================ */
function doGet(e) {
  const p = (e && e.parameter) || {};
  try {
    if (p.action === 'illams') return json_(illams_());
    if (p.action === 'splits') return json_(splits_());
    if (p.action === 'all') {
      const out = {};
      Object.keys(CATS).forEach(k => { use_(k); out[k] = status_(); });
      return json_({ ok: true, cats: out, updated: new Date().toISOString() });
    }
    use_(p.cat || 'SD');
    if (p.action === 'lookup') return json_(lookup_(p.receipt, p.mobile));
    return json_(status_());
  } catch (err) {
    return json_({ ok: false, error: String(err.message || err) });
  }
}

/* Plain-language errors for sponsors (technical details stay in the log). */
function friendly_(err) {
  const m = String((err && err.message) || err || '');
  if (/lock/i.test(m) && /(timeout|obtain|time out)/i.test(m)) return 'Many sponsors are submitting right now. Please tap Submit once more in a few seconds.';
  return m;
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const body = JSON.parse(e.postData.contents);
    if (body.action === 'track') { lock.waitLock(20000); return json_(track_(body)); }
    if (body.action === 'who') return json_(who_(body));
    if (body.action === 'inviteCreate') { lock.waitLock(20000); return json_(inviteCreate_(body)); }
    if (body.action === 'invites') return json_(invites_(body));
    if (body.action === 'inviteDelete') { lock.waitLock(20000); return json_(inviteDelete_(body)); }
    if (body.action !== 'submit') throw new Error('Unknown action');
    use_(body.cat);
    lock.waitLock(30000);
    return json_(submit_(body));
  } catch (err) {
    console.error('doPost: ' + (err && err.stack || err));
    return json_({ ok: false, error: friendly_(err) });
  } finally {
    try { lock.releaseLock(); } catch (_) {}
  }
}

/* ============================ CORE LOGIC ============================ */
function sheet_() {
  let sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SETTINGS.SHEET_NAME);
  if (!sh && CATS[CUR] && CATS[CUR].autoCreate) { setupCat_(); sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SETTINGS.SHEET_NAME); }
  if (!sh) throw new Error('Run setup() first.');
  return sh;
}

function rows_() {
  const sh = sheet_();
  const n = sh.getLastRow() - 1;
  if (n < 1) return [];
  return sh.getRange(2, 1, n, HEADERS.length).getValues();
}

function isActive_(row) {
  return SETTINGS.FREE_SLOT_STATUSES.indexOf(String(row[COL['Status']])) === -1;
}

function status_() {
  const rows = rows_();
  const items = ITEMS.map(it => {
    const sponsors = [];
    let taken = 0;
    rows.forEach(r => {
      if (r[COL['Item Code']] !== it.code || !isActive_(r)) return;
      const q = Number(r[COL['Qty']]) || 1;
      taken += q;
      sponsors.push({
        name: String(r[COL['Name to Advertise']] || r[COL['Sponsor / Company Name']]),
        team: String(r[COL['Promoter Team']]),
        jerseyTeam: String(r[COL['Jersey Team']] || ''),
        qty: q,
        amount: Number(r[COL['Amount (Rs)']]) || 0,
        confirmed: r[COL['Status']] === 'Confirmed'
      });
    });
    return Object.assign({}, it, { taken: taken, sponsors: sponsors, closed: isClosed_(it) });
  });
  return { ok: true, cat: CUR, label: SETTINGS.CAT_LABEL, items: items, updated: new Date().toISOString() };
}

function submit_(body) {
  const d = body.data || {};
  const isCash = /^cash/i.test(String(d.paymentMode || ''));   // cash to the team coordinator: no transaction ID needed
  if (isCash && !String(d.txnRef || '').trim()) d.txnRef = 'CASH';
  const req = ['sponsorName', 'displayName', 'contactPerson', 'mobile', 'team', 'paymentMode', 'txnRef'];
  req.forEach(k => { if (!String(d[k] || '').trim()) throw new Error('Please fill in all the required details (' + k + ') and try again.'); });
  if (TEAMS.indexOf(d.team) === -1 && !(CATS[CUR].allowDirect && d.team === DIRECT)) throw new Error('Invalid promoter team');
  if (!/^[+0-9 \-]{8,16}$/.test(String(d.mobile))) throw new Error('Invalid mobile number');
  if (!Array.isArray(d.items) || !d.items.length) throw new Error('No sponsorship selected');

  // Availability check (under lock) + duplicate UTR check
  const rows = rows_();
  const nr_ = v => String(v || '').replace(/^'/, '').toUpperCase().replace(/[^A-Z0-9]/g, ''); // same reference whatever the case, spaces or dashes
  const ref = isCash ? '' : nr_(d.txnRef);   // cash has no bank reference, so it is never checked for duplicates
  const mob10_ = s => String(s || '').replace(/\D/g, '').slice(-10);
  let again = null;
  rows.forEach(r => {
    if (ref && isActive_(r) && nr_(r[COL['Transaction Ref / UTR']]) === ref) {
      // the same sponsor sending the same payment again (slow connection, tapped twice): hand the receipt back, never fail
      if (mob10_(r[COL['Mobile']]) === mob10_(d.mobile)) { if (!again) again = String(r[COL['Receipt No']]); return; }
      throw new Error('Thank you for your support! This payment reference is already recorded under request No. ' + r[COL['Receipt No']] + '. If it is your own payment you do not need to submit again; if not, please check the reference number or WhatsApp us.');
    }
  });
  if (again) return { ok: false, duplicate: true, receiptNo: again, error: 'Thank you so much for your support! \u2764\ufe0f We already have this payment recorded under request No. ' + again + ', so there is no need to submit it again. Your sponsorship request is already with us and our team will confirm it shortly.' };

  let total = 0;
  const lines = [];
  d.items.forEach(sel => {
    const it = ITEMS.filter(x => x.code === sel.code)[0];
    if (!it) throw new Error('Unknown sponsorship ' + sel.code);
    if (isClosed_(it)) throw new Error('Sorry, booking for "' + it.name + '" has closed.');
    const active = rows.filter(r => r[COL['Item Code']] === it.code && isActive_(r));
    if (it.perTeam) {
      const teams = Array.isArray(sel.teams) ? sel.teams.filter((t, i, a) => a.indexOf(t) === i) : [];
      if (!teams.length) throw new Error('Please choose the team(s) for "' + it.name + '".');
      const takenTeams = active.map(r => String(r[COL['Jersey Team']]));
      teams.forEach(t => {
        if (TEAMS.indexOf(t) === -1) throw new Error('Invalid team: ' + t);
        if (takenTeams.indexOf(t) !== -1) throw new Error('Sorry, ' + t + ' was just taken by another sponsor for this item. Please refresh and choose again.');
      });
      teams.forEach(t => { total += it.rate; lines.push({ it: it, qty: 1, amount: it.rate, jerseyTeam: t }); });
      return;
    }
    if (it.openAmount) {
      const amt = Math.round(Number(sel.amount) || 0);
      if (!(amt >= (it.minAmount || 1))) throw new Error('Please type the amount you would like to give.');
      if (amt > (it.maxAmount || 500000)) throw new Error('For an amount above ' + inr_(it.maxAmount || 500000) + ', please WhatsApp the KNPL Sponsorship Desk.');
      total += amt;
      const pref = clean_(sel.pref).slice(0, 80);
      lines.push({ it: it, qty: 1, amount: amt, rate: amt, jerseyTeam: '', label: it.name + (pref ? ' - prefers ' + pref : '') });
      return;
    }
    const qty = Math.max(1, Math.floor(Number(sel.qty) || 1));
    const taken = active.reduce((a, r) => a + (Number(r[COL['Qty']]) || 1), 0);
    if (taken + qty > it.slots) {
      throw new Error('Sorry, "' + it.name + '" was just taken' +
        (it.slots - taken > 0 ? ' — only ' + (it.slots - taken) + ' slot(s) left.' : '.') +
        ' Please refresh and choose again.');
    }
    total += qty * it.rate;
    lines.push({ it: it, qty: qty, amount: qty * it.rate, jerseyTeam: '' });
  });

  // Files
  const folder = uploadFolder_();
  const props = PropertiesService.getScriptProperties();
  const seq = Number(props.getProperty('RECEIPT_SEQ_' + CUR) || 0) + 1;
  props.setProperty('RECEIPT_SEQ_' + CUR, String(seq));
  const receiptNo = SETTINGS.RECEIPT_PREFIX + ('0000' + seq).slice(-4);
  const files = body.files || {};
  const safe = String(d.sponsorName).replace(/[^\w\- ]+/g, '').slice(0, 40);
  const logo = saveFile_(folder, files.logo, receiptNo + ' - ' + safe + ' - LOGO');
  const leaflet = saveFile_(folder, files.leaflet, receiptNo + ' - ' + safe + ' - LEAFLET');
  const proof = saveFile_(folder, files.proof, receiptNo + ' - ' + safe + ' - PAYMENT');

  const now = new Date();
  const out = lines.map(l => {
    const row = new Array(HEADERS.length).fill('');
    row[COL['Timestamp']] = now;
    row[COL['Receipt No']] = receiptNo;
    row[COL['Status']] = SETTINGS.DEFAULT_STATUS;
    row[COL['Item Code']] = l.it.code;
    row[COL['Sponsorship']] = l.label || l.it.name;
    row[COL['Qty']] = l.qty;
    row[COL['Rate (Rs)']] = l.rate || l.it.rate;
    row[COL['Amount (Rs)']] = l.amount;
    row[COL['Receipt Total (Rs)']] = total;
    row[COL['Sponsor / Company Name']] = clean_(d.sponsorName);
    row[COL['Name to Advertise']] = clean_(d.displayName);
    row[COL['Contact Person']] = clean_(d.contactPerson);
    row[COL['Mobile']] = "'" + clean_(d.mobile);
    row[COL['Email']] = clean_(d.email);
    row[COL['City / Address']] = clean_(d.city);
    row[COL['Social Media Handles']] = clean_(d.social);
    row[COL['Promoter Team']] = d.team;
    row[COL['Payment Mode']] = clean_(d.paymentMode);
    row[COL['Transaction Ref / UTR']] = "'" + clean_(d.txnRef);
    row[COL['Payment Date']] = clean_(d.paymentDate);
    row[COL['Logo URL']] = logo ? logo.getUrl() : '';
    row[COL['Leaflet URL']] = leaflet ? leaflet.getUrl() : '';
    row[COL['Payment Proof URL']] = proof ? proof.getUrl() : '';
    row[COL['Message / Notes']] = clean_(d.notes);
    row[COL['Logo File ID']] = logo ? logo.getId() : '';
    row[COL['Jersey Team']] = l.jerseyTeam;
    return row;
  });
  const sh = sheet_();
  sh.getRange(sh.getLastRow() + 1, 1, out.length, HEADERS.length).setValues(out);
  SpreadsheetApp.flush();

  const result = {
    ok: true,
    receiptNo: receiptNo,
    timestamp: now.toISOString(),
    status: SETTINGS.DEFAULT_STATUS,
    total: total,
    items: lines.map(l => ({ code: l.it.code, name: l.label || l.it.name, qty: l.qty, rate: l.rate || l.it.rate, amount: l.amount, jerseyTeam: l.jerseyTeam }))
  };
  try { sendMails_(d, result); } catch (err) { Logger.log('Mail failed: ' + err); }
  return result;
}

function lookup_(receipt, mobile) {
  receipt = String(receipt || '').trim().toUpperCase();
  const digits = s => String(s || '').replace(/\D/g, '').slice(-10);
  const rows = rows_().filter(r => String(r[COL['Receipt No']]).toUpperCase() === receipt);
  if (!rows.length || digits(rows[0][COL['Mobile']]) !== digits(mobile))
    return { ok: false, error: 'No sponsorship found for that receipt number and mobile number.' };
  const r0 = rows[0];
  const status = rows.some(r => r[COL['Status']] === 'Rejected') ? 'Rejected'
    : rows.every(r => r[COL['Status']] === 'Confirmed') ? 'Confirmed' : 'Pending Verification';
  let logoData = '';
  const fid = r0[COL['Logo File ID']];
  if (fid && status === 'Confirmed') {
    try {
      const blob = DriveApp.getFileById(fid).getBlob();
      if (blob.getBytes().length < 4 * 1024 * 1024)
        logoData = 'data:' + blob.getContentType() + ';base64,' + Utilities.base64Encode(blob.getBytes());
    } catch (_) {}
  }
  return {
    ok: true,
    receiptNo: r0[COL['Receipt No']],
    timestamp: new Date(r0[COL['Timestamp']]).toISOString(),
    status: status,
    total: Number(r0[COL['Receipt Total (Rs)']]),
    items: rows.map(r => ({
      code: r[COL['Item Code']], name: r[COL['Sponsorship']], qty: Number(r[COL['Qty']]),
      rate: Number(r[COL['Rate (Rs)']]), amount: Number(r[COL['Amount (Rs)']]),
      jerseyTeam: String(r[COL['Jersey Team']] || '')
    })),
    data: {
      sponsorName: r0[COL['Sponsor / Company Name']], displayName: r0[COL['Name to Advertise']],
      contactPerson: r0[COL['Contact Person']], mobile: String(r0[COL['Mobile']]),
      email: r0[COL['Email']], city: r0[COL['City / Address']], team: r0[COL['Promoter Team']],
      paymentMode: r0[COL['Payment Mode']], txnRef: String(r0[COL['Transaction Ref / UTR']]),
      paymentDate: r0[COL['Payment Date']]
    },
    logoData: logoData
  };
}

/* ============================ HELPERS ============================ */
function saveFile_(folder, f, name) {
  if (!f || !f.data) return null;
  const bytes = Utilities.base64Decode(String(f.data).split(',').pop());
  if (bytes.length > SETTINGS.MAX_FILE_BYTES) throw new Error('The file "' + f.name + '" is too large (maximum ' + Math.round(SETTINGS.MAX_FILE_BYTES / 1048576) + ' MB). Please choose a smaller file.');
  const ext = (String(f.name || '').match(/\.[a-z0-9]+$/i) || [''])[0];
  try {
    const target = folder || uploadFolder_();
    if (!target) throw new Error('no upload folder');
    return target.createFile(Utilities.newBlob(bytes, f.type || 'application/octet-stream', name + ext));
  } catch (e) {
    // never lose a sponsor's submission because a file could not be stored: note it in the sheet instead
    console.error('File not saved (' + name + '): ' + e);
    return { getUrl: function () { return 'UPLOAD FAILED - collect from sponsor'; }, getId: function () { return ''; } };
  }
}

function clean_(v) {
  v = String(v == null ? '' : v).trim().slice(0, 500);
  return /^[=+\-@]/.test(v) ? "'" + v : v;   // stop formula injection
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function colLetter_(n) {
  let s = '';
  while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); }
  return s;
}

function inr_(n) { return 'Rs. ' + Number(n).toLocaleString('en-IN'); }

function itemsTable_(items, total) {
  const list = items.map(i => `<tr><td style="padding:6px 10px;border-bottom:1px solid #eee">${i.name}${i.jerseyTeam ? ' — ' + i.jerseyTeam : ''}${i.qty > 1 ? ' × ' + i.qty : ''}</td>` +
    `<td style="padding:6px 10px;border-bottom:1px solid #eee;text-align:right">${inr_(i.amount)}</td></tr>`).join('');
  return `<table style="border-collapse:collapse;width:100%">${list}
    <tr><td style="padding:8px 10px"><b>Total</b></td><td style="padding:8px 10px;text-align:right"><b>${inr_(total)}</b></td></tr></table>`;
}

function sendMails_(d, res) {
  const html =
    `<div style="font-family:Arial,sans-serif;max-width:560px;color:#1a2238">
      <h2 style="color:#04221c;margin-bottom:4px">Thank you for your interest in sponsoring KNPL Season 7!</h2>
      <p style="margin-top:0;color:#8a6d1d"><b>${SETTINGS.CAT_LABEL} · Request No. ${res.receiptNo}</b></p>
      <p>Dear ${d.contactPerson},</p>
      <p>We have received the sponsorship request of <b>${d.displayName}</b>, promoted by <b>${d.team}</b>.
      The slot(s) below are reserved for you while the KNPL Core Group verifies your payment (ref. ${d.txnRef}).</p>
      ${itemsTable_(res.items, res.total)}
      <p><b>What happens next:</b> once the payment is verified, you will receive a confirmation and can download your
      official receipt and personalised sponsor poster from the portal using your request number and mobile number.</p>
      <p>If you have not completed the payment yet, please do so to the ONE (Organization For Namboodiris Evolution)
      account shown on the portal.</p>
      <p>With gratitude,<br>KNPL Core Group<br>ONE (Organization For Namboodiris Evolution) · Reg. No. 238/IV/24</p>
    </div>`;
  if (SETTINGS.SEND_SPONSOR_EMAIL && d.email && /@/.test(d.email)) {
    MailApp.sendEmail({ to: d.email, subject: 'KNPL-7 Sponsorship Request Received · ' + res.receiptNo, htmlBody: html, name: 'KNPL Season 7' });
  }
  if (SETTINGS.ADMIN_EMAILS) {
    MailApp.sendEmail({
      to: SETTINGS.ADMIN_EMAILS,
      subject: `New KNPL-7 sponsorship request ${res.receiptNo}: ${d.displayName} (${inr_(res.total)}) via ${d.team} — approval needed`,
      htmlBody: html + `<p>Mobile: ${d.mobile}<br>Payment: ${d.paymentMode} / ${d.txnRef}<br>` +
        `<a href="${SpreadsheetApp.getActiveSpreadsheet().getUrl()}">Open the register</a> and use <b>KNPL Admin ▸ Approve selected</b> after checking the payment.</p>`,
      name: 'KNPL-7 Sponsorship Portal'
    });
  }
}

/* ============================ ADMIN MENU (in the Google Sheet) ============================ */
function onOpen() {
  SpreadsheetApp.getUi().createMenu('KNPL Admin')
    .addItem('✅ Approve selected request(s)', 'approveSelected')
    .addItem('❌ Reject selected request(s)', 'rejectSelected')
    .addSeparator()
    .addItem('⏳ Release requests pending more than ' + SETTINGS.PENDING_HOLD_HOURS + ' h (this tab)', 'releaseStale')
    .addSeparator()
    .addItem('🗑 Delete selected entries (test / dummy)', 'deleteSelected')
    .addItem('♻ Reset ALL entries of this tab (start fresh)', 'resetAll')
    .addToUi();
}

// Receipt numbers of the rows the admin has selected (any cell in the row is enough)
function selectedReceipts_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getActiveSheet();
  useActiveSheet_();
  const set = {};
  const ranges = sh.getActiveRangeList() ? sh.getActiveRangeList().getRanges() : [sh.getActiveRange()];
  ranges.forEach(rg => {
    for (let r = rg.getRow(); r < rg.getRow() + rg.getNumRows(); r++) {
      if (r < 2) continue;
      const no = String(sh.getRange(r, COL['Receipt No'] + 1).getValue()).trim();
      if (no) set[no] = true;
    }
  });
  const list = Object.keys(set);
  if (!list.length) throw new Error('Select at least one request row (click any cell in the row).');
  return list;
}

function approveSelected() { decide_('Confirmed'); }
function rejectSelected() { decide_('Rejected'); }

function decide_(newStatus) {
  const ui = SpreadsheetApp.getUi();
  let receipts;
  try { receipts = selectedReceipts_(); } catch (e) { ui.alert(e.message); return; }
  const verb = newStatus === 'Confirmed' ? 'APPROVE' : 'REJECT';
  const extra = newStatus === 'Confirmed'
    ? '\n\nOnly approve after you have seen the money in the bank / UPI statement. The sponsor can then download the receipt and poster.'
    : '\n\nThe reserved slot(s) will be released and shown as available again.';
  if (ui.alert(verb + ' ' + receipts.length + ' request(s)?\n\n' + receipts.join(', ') + extra, ui.ButtonSet.YES_NO) !== ui.Button.YES) return;

  const lock = LockService.getScriptLock(); lock.waitLock(30000);
  const done = [];
  try {
    const sh = sheet_();
    const data = rows_();
    const who = Session.getActiveUser().getEmail() || 'admin';
    const now = new Date();
    receipts.forEach(no => {
      const idx = [];
      data.forEach((r, i) => { if (String(r[COL['Receipt No']]) === no) idx.push(i); });
      if (!idx.length) return;
      if (newStatus === 'Confirmed' && idx.some(i => data[i][COL['Status']] === 'Rejected')) {
        // a rejected slot may have been re-booked by someone else — make sure it is still free
        const clash = idx.filter(i => data[i][COL['Status']] === 'Rejected').some(i => slotClash_(data, i));
        if (clash) { ui.alert(no + ' was rejected earlier and its slot has since been taken by another sponsor. It was not approved.'); return; }
      }
      const r0 = data[idx[0]];
      const wa = newStatus === 'Confirmed' ? waLink_(r0, no) : '';
      idx.forEach(i => {
        const row = i + 2;
        sh.getRange(row, COL['Status'] + 1).setValue(newStatus);
        sh.getRange(row, COL['Approved / Rejected At'] + 1).setValue(now);
        sh.getRange(row, COL['Approved / Rejected By'] + 1).setValue(who);
        const cell = sh.getRange(row, COL['Notify Sponsor (WhatsApp)'] + 1);
        if (wa) cell.setFormula('=HYPERLINK("' + wa + '","Send WhatsApp")'); else cell.clearContent();
      });
      if (newStatus === 'Confirmed') {
        try { sendApprovalMail_(idx.map(i => data[i]), no); } catch (e) { Logger.log('Approval mail failed: ' + e); }
      }
      done.push(no);
    });
    SpreadsheetApp.flush();
  } finally { lock.releaseLock(); }
  if (done.length) ui.alert((newStatus === 'Confirmed' ? 'Approved: ' : 'Rejected: ') + done.join(', ') +
    (newStatus === 'Confirmed' ? '\n\nA confirmation e-mail was sent where an e-mail address was given. Use the "Send WhatsApp" link in the last column to message the sponsor.' : ''));
}

function slotClash_(data, i) {
  const r = data[i], code = r[COL['Item Code']], it = ITEMS.filter(x => x.code === code)[0];
  if (!it) return false;
  const others = data.filter((x, j) => j !== i && x[COL['Item Code']] === code && isActive_(x));
  if (it.perTeam) return others.some(x => String(x[COL['Jersey Team']]) === String(r[COL['Jersey Team']]));
  const taken = others.reduce((a, x) => a + (Number(x[COL['Qty']]) || 1), 0);
  return taken + (Number(r[COL['Qty']]) || 1) > it.slots;
}

function waLink_(r, no) {
  let m = String(r[COL['Mobile']]).replace(/\D/g, '');
  if (m.length === 10) m = '91' + m;
  const msg = `Dear ${r[COL['Contact Person']]}, thank you! Your KNPL Season 7 ${SETTINGS.CAT_LABEL} sponsorship (${no}) ` +
    `for ${r[COL['Name to Advertise']]} is confirmed. Download your receipt and sponsor poster here: ` +
    `${SETTINGS.PORTAL_URL}?receipt=${no} (use your request number and mobile number). ` +
    `We warmly welcome you to KNPL-7, 11–14 Feb 2027, Angamaly. — KNPL Core Group`;
  return 'https://wa.me/' + m + '?text=' + encodeURIComponent(msg).replace(/"/g, '%22');
}

function sendApprovalMail_(rows, no) {
  const r0 = rows[0];
  const email = String(r0[COL['Email']] || '');
  if (!SETTINGS.SEND_SPONSOR_EMAIL || !/@/.test(email)) return;
  const items = rows.map(r => ({ name: r[COL['Sponsorship']], qty: Number(r[COL['Qty']]), amount: Number(r[COL['Amount (Rs)']]), jerseyTeam: String(r[COL['Jersey Team']] || '') }));
  const link = SETTINGS.PORTAL_URL + '?receipt=' + encodeURIComponent(no);
  MailApp.sendEmail({
    to: email, name: 'KNPL Season 7',
    subject: 'Confirmed: your KNPL-7 sponsorship · ' + no,
    htmlBody: `<div style="font-family:Arial,sans-serif;max-width:560px;color:#1a2238">
      <h2 style="color:#04221c;margin-bottom:4px">Your sponsorship is confirmed — thank you!</h2>
      <p style="margin-top:0;color:#8a6d1d"><b>${SETTINGS.CAT_LABEL} · Receipt No. ${no}</b></p>
      <p>Dear ${r0[COL['Contact Person']]},</p>
      <p>The KNPL Core Group has verified your payment. Thank you for supporting KNPL Season 7 on behalf of
      <b>${r0[COL['Name to Advertise']]}</b>, promoted by <b>${r0[COL['Promoter Team']]}</b>.</p>
      ${itemsTable_(items, Number(r0[COL['Receipt Total (Rs)']]))}
      <p style="margin:22px 0"><a href="${link}" style="background:#e8875a;color:#2a1206;padding:12px 20px;border-radius:999px;text-decoration:none;font-weight:bold">Download receipt &amp; sponsor poster</a></p>
      <p>Enter your mobile number when asked. We warmly welcome you to the event:<br><b>${SETTINGS.EVENT_LINE}</b></p>
      <p>With gratitude,<br>KNPL Core Group<br>ONE (Organization For Namboodiris Evolution) · Reg. No. 238/IV/24</p>
    </div>`
  });
}

function releaseStale() {
  const ui = SpreadsheetApp.getUi();
  try { useActiveSheet_(); } catch (e) { ui.alert(e.message); return; }
  const cutoff = Date.now() - SETTINGS.PENDING_HOLD_HOURS * 3600 * 1000;
  const sh = sheet_(), data = rows_();
  const stale = {};
  data.forEach((r, i) => {
    if (r[COL['Status']] === 'Pending Verification' && new Date(r[COL['Timestamp']]).getTime() < cutoff) stale[r[COL['Receipt No']]] = true;
  });
  const list = Object.keys(stale);
  if (!list.length) { ui.alert('No requests have been pending for more than ' + SETTINGS.PENDING_HOLD_HOURS + ' hours.'); return; }
  if (ui.alert('Reject ' + list.length + ' request(s) pending more than ' + SETTINGS.PENDING_HOLD_HOURS + ' h?\n\n' + list.join(', ') +
    '\n\nTheir slots will become available again.', ui.ButtonSet.YES_NO) !== ui.Button.YES) return;
  const now = new Date(), who = Session.getActiveUser().getEmail() || 'admin';
  data.forEach((r, i) => {
    if (stale[r[COL['Receipt No']]] && r[COL['Status']] === 'Pending Verification') {
      sh.getRange(i + 2, COL['Status'] + 1).setValue('Rejected');
      sh.getRange(i + 2, COL['Approved / Rejected At'] + 1).setValue(now);
      sh.getRange(i + 2, COL['Approved / Rejected By'] + 1).setValue(who + ' (auto: not paid in time)');
    }
  });
  ui.alert('Released: ' + list.join(', '));
}

function deleteSelected() {
  const ui = SpreadsheetApp.getUi();
  let receipts;
  try { receipts = selectedReceipts_(); } catch (e) { ui.alert(e.message); return; }
  if (ui.alert('Permanently DELETE ' + receipts.length + ' request(s) and all their rows?\n\n' + receipts.join(', ') +
    '\n\nUse this only for test / dummy entries. This cannot be undone.', ui.ButtonSet.YES_NO) !== ui.Button.YES) return;
  const sh = sheet_(), data = rows_();
  for (let i = data.length - 1; i >= 0; i--) {
    if (receipts.indexOf(String(data[i][COL['Receipt No']])) !== -1) sh.deleteRow(i + 2);
  }
  ui.alert('Deleted: ' + receipts.join(', ') + '\nThe portal and status page update within a minute.');
}

function resetAll() {
  const ui = SpreadsheetApp.getUi();
  try { useActiveSheet_(); } catch (e) { ui.alert(e.message); return; }
  const res = ui.prompt('Reset ALL sponsorship entries',
    'This deletes EVERY row in the "' + SETTINGS.SHEET_NAME + '" tab and restarts request numbers from ' +
    SETTINGS.RECEIPT_PREFIX + '0001.\nUploaded files in Google Drive are kept.\n\nType RESET to confirm:', ui.ButtonSet.OK_CANCEL);
  if (res.getSelectedButton() !== ui.Button.OK || res.getResponseText().trim().toUpperCase() !== 'RESET') { ui.alert('Nothing was changed.'); return; }
  const sh = sheet_();
  const n = sh.getLastRow() - 1;
  if (n > 0) sh.deleteRows(2, n);
  PropertiesService.getScriptProperties().setProperty('RECEIPT_SEQ_' + CUR, '0');
  ui.alert('All entries cleared. Every slot is available again and the next request will be ' + SETTINGS.RECEIPT_PREFIX + '0001.');
}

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

/* ============================ PLAYERS (who is sharing / who invited the sponsor) ============================
   Reads the KNPL-7 registration sheet (same Google account). Mobile numbers never leave the server:
   'who' only answers which Reg IDs have a WhatsApp number ending in the 4 digits typed.
   'illams' gives Reg ID -> Illam / House name for the player search on the sponsorship page. */
const REG_SHEET_ID = '1yLTJPg-2sh2xjuF8jVH6imyHxF99tVRmd8RvdStvZpw';
function regRows_() {
  const cache = CacheService.getScriptCache(), hit = cache.get('reg_v1');
  if (hit) return JSON.parse(hit);
  const sh = SpreadsheetApp.openById(REG_SHEET_ID).getSheetByName('Registrations');
  const v = sh.getDataRange().getDisplayValues(), h = v[0];
  const ci = n => h.indexOf(n), iId = ci('Reg ID'), iPh = ci('WhatsApp'), iIl = ci('Illam / House Name');
  if (iId < 0 || iPh < 0 || iIl < 0) throw new Error('Registration sheet columns not found.');
  const out = {};
  for (let r = 1; r < v.length; r++) {
    const id = String(v[r][iId]).trim(); if (!/^KNPL7-\d+$/.test(id)) continue;
    const ph = String(v[r][iPh]).replace(/\D/g, '');
    out[id] = [ph.slice(-4), String(v[r][iIl]).trim()];
  }
  try { cache.put('reg_v1', JSON.stringify(out), 21600); } catch (e) {}
  return out;
}
function who_(body) {
  const d = String(body.last4 || '').replace(/\D/g, '');
  if (d.length !== 4) throw new Error('Type the last 4 digits of your WhatsApp number.');
  const cache = CacheService.getScriptCache(), k = 'who_n', n = +(cache.get(k) || 0);
  if (n > 600) throw new Error('Too many tries just now. Please try again in a few minutes.');
  cache.put(k, String(n + 1), 300);
  const m = regRows_(), ids = Object.keys(m).filter(id => m[id][0] === d);
  return { ok: true, ids: ids };
}
function illams_() {
  const m = regRows_(), out = {};
  Object.keys(m).forEach(id => { if (m[id][1]) out[id] = m[id][1]; });
  return { ok: true, illams: out };
}
/* Sponsorship credit moved between teams (Finance Desk ▸ Team accounts, kept in the registration sheet).
   Public, read-only: used by the Sponsorship Log and the team cards on the sponsorship page. */
function splits_() {
  const cache = CacheService.getScriptCache(), hit = cache.get('splits_v1');
  if (hit) return JSON.parse(hit);
  const sh = SpreadsheetApp.openById(REG_SHEET_ID).getSheetByName('Sponsorship Credit Split');
  const out = { ok: true, splits: [] };
  if (sh && sh.getLastRow() > 1) {
    sh.getRange(2, 1, sh.getLastRow() - 1, 4).getDisplayValues().forEach(r => {
      const amt = Number(String(r[3]).replace(/[^\d.]/g, '')) || 0;
      if (r[1] && r[2] && amt > 0) out.splits.push({ item: String(r[0]), from: String(r[1]).trim(), to: String(r[2]).trim(), amount: amt });
    });
  }
  try { cache.put('splits_v1', JSON.stringify(out), 300); } catch (e) {}
  return out;
}
