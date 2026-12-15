"""Builds multi-backend/Code.gs (SD, PB, AM) from the proven Flick backend."""
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)) + '/..')
src = open('flick/apps-script/Code.gs').read()


def rep(old, new):
    global src
    assert old in src, old[:90]
    src = src.replace(old, new, 1)


rep(src[:src.index('/* ============================ SETTINGS')], '''/**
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

''')
rep("UPLOAD_FOLDER_NAME: 'KNPL-7 The Flick Sponsor Uploads',", "UPLOAD_FOLDER_NAME: 'KNPL-7 Sponsor Uploads (Straight Drive, Poster Boy, Annadanam Mithra)',")
rep("PORTAL_URL: 'https://knplseason7.github.io/knpl7-cover-drive/flick/',", "PORTAL_URL: '',")
rep('''  PENDING_HOLD_HOURS: 48,

  // Launch of THE FLICK category (India time). Submissions before this are refused,
  // except with the Script property PREVIEW_KEY (committee test entries via ?preview=<key>).
  LAUNCH_AT: '2026-12-01T08:00:00+05:30',
  LAUNCH_LABEL: '1 December 2026, 8:00 AM'
};''', '''  PENDING_HOLD_HOURS: 48,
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
function isClosed_(it) { return !!(it.closesAt && Date.now() > new Date(it.closesAt).getTime()); }''')

i0 = src.index('/* Tariff — keep in sync with js/config.js */')
i1 = src.index('const TEAMS = [')
src = src[:i0] + src[i1:]

i0 = src.index('function setup() {')
i1 = src.index('  // Upload folder')
body = src[i0 + len('function setup() {'):i1]
body = body.replace("  let sm = ss.getSheetByName(SETTINGS.SUMMARY_SHEET);\n  if (!sm) sm = ss.insertSheet(SETTINGS.SUMMARY_SHEET);",
                    "  const smName = 'Summary - ' + SETTINGS.SHEET_NAME;\n  let sm = ss.getSheetByName(smName);\n  if (!sm) sm = ss.insertSheet(smName);")
assert 'smName' in body
new = ('function setup() {\n'
       '  Object.keys(CATS).forEach(k => { use_(k); setupCat_(); });\n'
       '  const ss0 = SpreadsheetApp.getActiveSpreadsheet();\n'
       "  ['Sheet1'].forEach(n => { const s = ss0.getSheetByName(n); if (s && s.getLastRow() < 1) ss0.deleteSheet(s); });\n"
       '  setupCommon_();\n}\n\n'
       'function setupCat_() {' + body + '}\n\nfunction setupCommon_() {\n')
src = src[:i0] + new + src[i1:]
rep("  if (!props.getProperty('RECEIPT_SEQ')) props.setProperty('RECEIPT_SEQ', '0');\n",
    "  Object.keys(CATS).forEach(k => { if (!props.getProperty('RECEIPT_SEQ_' + k)) props.setProperty('RECEIPT_SEQ_' + k, '0'); });\n")
rep("sh.getRange(2, COL['Status'] + 1, 2000, 1).setDataValidation(rule);",
    "sh.getRange(2, COL['Status'] + 1, 2000, 1).setDataValidation(rule);\n  sh.setTabColor({ SD: '#35c4b5', PB: '#a98bff', AM: '#7fc96b' }[CUR]);")

rep('''    if (p.action === 'lookup') return json_(lookup_(p.receipt, p.mobile));
    return json_(Object.assign(status_(), { launchAt: SETTINGS.LAUNCH_AT }));''',
    '''    if (p.action === 'illams') return json_(illams_());
    if (p.action === 'splits') return json_(splits_());
    if (p.action === 'all') {
      const out = {};
      Object.keys(CATS).forEach(k => { use_(k); out[k] = status_(); });
      return json_({ ok: true, cats: out, updated: new Date().toISOString() });
    }
    use_(p.cat || 'SD');
    if (p.action === 'lookup') return json_(lookup_(p.receipt, p.mobile));
    return json_(status_());''')
rep('''    if (body.action !== 'submit') throw new Error('Unknown action');
    if (Date.now() < new Date(SETTINGS.LAUNCH_AT).getTime()) {
      const key = PropertiesService.getScriptProperties().getProperty('PREVIEW_KEY');
      if (!key || String(body.preview || '') !== key)
        throw new Error('THE FLICK sponsorships open on ' + SETTINGS.LAUNCH_LABEL + ' (IST). Please come back then.');
    }''', '''    if (body.action !== 'submit') throw new Error('Unknown action');
    use_(body.cat);''')
rep("    return Object.assign({}, it, { taken: taken, sponsors: sponsors });",
    "    return Object.assign({}, it, { taken: taken, sponsors: sponsors, closed: isClosed_(it) });")
rep("  return { ok: true, items: items, updated: new Date().toISOString() };",
    "  return { ok: true, cat: CUR, label: SETTINGS.CAT_LABEL, items: items, updated: new Date().toISOString() };")
rep("  if (TEAMS.indexOf(d.team) === -1) throw new Error('Invalid promoter team');",
    "  if (TEAMS.indexOf(d.team) === -1 && !(CATS[CUR].allowDirect && d.team === DIRECT)) throw new Error('Invalid promoter team');")
rep("    if (!it) throw new Error('Unknown sponsorship ' + sel.code);",
    "    if (!it) throw new Error('Unknown sponsorship ' + sel.code);\n    if (isClosed_(it)) throw new Error('Sorry, booking for \"' + it.name + '\" has closed.');")
rep("  const seq = Number(props.getProperty('RECEIPT_SEQ') || 0) + 1;\n  props.setProperty('RECEIPT_SEQ', String(seq));",
    "  const seq = Number(props.getProperty('RECEIPT_SEQ_' + CUR) || 0) + 1;\n  props.setProperty('RECEIPT_SEQ_' + CUR, String(seq));")
rep("PropertiesService.getScriptProperties().setProperty('RECEIPT_SEQ', '0');",
    "PropertiesService.getScriptProperties().setProperty('RECEIPT_SEQ_' + CUR, '0');")
rep('<b>"Flick" Category · Request No.', '<b>${SETTINGS.CAT_LABEL} · Request No.')
rep('<b>"Flick" Category · Receipt No.', '<b>${SETTINGS.CAT_LABEL} · Receipt No.')
rep('Your KNPL Season 7 "Flick" sponsorship (${no})', 'Your KNPL Season 7 ${SETTINGS.CAT_LABEL} sponsorship (${no})')
rep("  const sh = ss.getActiveSheet();\n  if (sh.getName() !== SETTINGS.SHEET_NAME) throw new Error('Open the \"' + SETTINGS.SHEET_NAME + '\" tab and select the request row(s) first.');",
    "  const sh = ss.getActiveSheet();\n  useActiveSheet_();")
rep("function releaseStale() {\n  const ui = SpreadsheetApp.getUi();",
    "function releaseStale() {\n  const ui = SpreadsheetApp.getUi();\n  try { useActiveSheet_(); } catch (e) { ui.alert(e.message); return; }")
rep("function resetAll() {\n  const ui = SpreadsheetApp.getUi();",
    "function resetAll() {\n  const ui = SpreadsheetApp.getUi();\n  try { useActiveSheet_(); } catch (e) { ui.alert(e.message); return; }")
rep("'⏳ Release requests pending more than ' + SETTINGS.PENDING_HOLD_HOURS + ' h'", "'⏳ Release requests pending more than ' + SETTINGS.PENDING_HOLD_HOURS + ' h (this tab)'")
rep("'♻ Reset ALL entries (start fresh)'", "'♻ Reset ALL entries of this tab (start fresh)'")
rep('''    if (body.action !== 'submit') throw new Error('Unknown action');
    use_(body.cat);''', '''    if (body.action === 'track') { lock.waitLock(20000); return json_(track_(body)); }
    if (body.action === 'who') return json_(who_(body));
    if (body.action === 'inviteCreate') { lock.waitLock(20000); return json_(inviteCreate_(body)); }
    if (body.action === 'invites') return json_(invites_(body));
    if (body.action === 'inviteDelete') { lock.waitLock(20000); return json_(inviteDelete_(body)); }
    if (body.action !== 'submit') throw new Error('Unknown action');
    use_(body.cat);''')
src += open('multi-backend/invites.gs.js').read()
src += open('multi-backend/players.gs.js').read()
left = [l for l in src.splitlines() if 'registers' not in l and 'Flick' in l or 'FLICK' in l or 'LAUNCH' in l]
assert not left, left
open('multi-backend/Code.gs', 'w').write(src)
print('lines', len(src.splitlines()))
