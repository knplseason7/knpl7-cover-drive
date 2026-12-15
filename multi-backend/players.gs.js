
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
