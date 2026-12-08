"""Builds the Straight Drive, Poster Boy and Annadanam Mithra portals from the Flick portal
(app logic) and the Cover Drive portal (navy palette), with each category's own accent colour.
Run from the repo root:  python3 tools/make_portals.py"""
import json, os, re, shutil

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
API = open('tools/multi_api_url.txt').read().strip() if os.path.exists('tools/multi_api_url.txt') else ''

CATS = {
  'SD': dict(dir='straight-drive', name='Straight Drive', title='The “Straight Drive” Category', short='Straight Drive',
             sub='Every-Match Honours · Straight to the Heart of the Game', acc='#35c4b5', acc2='#8fe3da', dk='#1f8f83', ink='#04211e', cream='#eefaf8',
             top='Awards in every match', rest='Season honour & match essentials', brochure='KNPL-7_Sponsorship_Brochure_3_STRAIGHT_DRIVE.pdf',
             items=[
               dict(code='SD01', name='KNPL-7 Star of the Match Award', slots=47, rate=750, flagship=True, desc='1 per match · all 47 matches'),
               dict(code='SD02', name='KNPL-7 Game Changer Award', slots=47, rate=600, flagship=True, desc='1 per match · all 47 matches'),
               dict(code='SD03', name='KNPL-7 Salute Memento', slots=47, rate=500, flagship=True, desc='1 per match · all 47 matches'),
               dict(code='SD04', name='KNPL-7 Russet Cap (MVP XI)', slots=11, rate=750, desc='11 caps for the season’s top XI'),
               dict(code='SD05', name='KNPL-7 Tournament Balls', slots=25, rate=500, desc='One lot of match balls'),
               dict(code='SD06', name='KNPL-7 Match Officials Sponsor', slots=40, rate=500, desc='Umpires & scorers of one league match')]),
  'PB': dict(dir='poster-boy', name='The KNPL Poster Boy', title='The KNPL Poster Boy', short='Poster Boy',
             sub='Brand Promotion on Every Screen KNPL-7 Is Watching', acc='#a98bff', acc2='#d2c3ff', dk='#7556d6', ink='#140b2e', cream='#f4f0ff',
             top='Mega Auction · 12 December 2026', rest='Tournament platforms & live telecast · 11–14 Feb 2027', brochure='KNPL-7_Sponsorship_Brochure_4_THE_KNPL_POSTER_BOY.pdf',
             items=[
               dict(code='PB01', name='KNPL-7 Auction Sponsor', slots=1, rate=25000, flagship=True, desc='Book by 10 Dec 2026'),
               dict(code='PB02', name='KNPL-7 Legion Board Sponsor', slots=1, rate=25000, flagship=True, desc='Book by 10 Dec 2026'),
               dict(code='PB03', name='KNPL-7 Auction Live Sponsor (TENVOX BIDCAST)', slots=1, rate=10000, flagship=True, desc='Book by 10 Dec 2026'),
               dict(code='PB04', name='KNPL Legion 14 (auction squad contest)', slots=1, rate=10000, flagship=True, desc='Book by 10 Dec 2026, 8:30 PM'),
               dict(code='PB05', name='Bid Prophet & Pavilion Pick (live auction games)', slots=1, rate=10000, flagship=True, desc='Book by 10 Dec 2026, 8:30 PM'),
               dict(code='PB06', name='KNPL Dream XI (fantasy contest)', slots=1, rate=25000, desc='Book by 5 Feb 2027'),
               dict(code='PB07', name='KNPL FlexCard (award posters)', slots=1, rate=15000, desc='Book by 5 Feb 2027'),
               dict(code='PB08', name='Thuppan - KNPL Smart Assistant', slots=1, rate=10000, desc='Book by 5 Feb 2027'),
               dict(code='PB09', name='The Fame Frame (selfie wall) - per ground', slots=2, rate=10000, desc='One ground, all 4 days'),
               dict(code='PB10', name='Whole-Day Telecast Partner - per day per ground', slots=8, rate=25000, desc='Premium · all day on screen'),
               dict(code='PB11', name='Match Telecast Sponsor - per match', slots=47, rate=2000, desc='Intro, innings break & end slates'),
               dict(code='PB12', name='Match Telecast Co-Sponsor - per match', slots=47, rate=1000, desc='Logo in rotation during the match')]),
  'AM': dict(dir='annadanam-mithra', name='Annadanam Mithra', title='The “Annadanam Mithra” Category', short='Annadanam Mithra',
             sub='Feed the Game · Provisions for Breakfast, Lunch & Tea · അന്നദാനം മഹാദാനം', acc='#7fc96b', acc2='#b8e6a8', dk='#4f9a3c', ink='#0b2108', cream='#f1faee',
             top='For breakfast & tea', rest='For lunch & every meal', brochure='KNPL-7_Sponsorship_Brochure_5_ANNADANAM_MITHRA.pdf', direct=True,
             items=[
               dict(code='AM03', name='Idli Rice - Ponni (kg)', ml='ഇഡലി പൊന്നി', slots=45, rate=70, flagship=True, desc='per kg'),
               dict(code='AM04', name='Urad Dal (kg)', ml='ഉഴുന്ന് പരിപ്പ്', slots=25, rate=175, flagship=True, desc='per kg'),
               dict(code='AM09', name='Milk (packet)', ml='പാൽ', slots=100, rate=32, flagship=True, desc='per packet'),
               dict(code='AM05', name='Sugar (kg)', ml='പഞ്ചസാര', slots=25, rate=55, flagship=True, desc='per kg'),
               dict(code='AM01', name='Rice (kg)', ml='അരി', slots=85, rate=55, desc='per kg'),
               dict(code='AM02', name='Dal - Parippu (kg)', ml='പരിപ്പ്', slots=35, rate=150, desc='per kg'),
               dict(code='AM07', name='Pappadam (kg)', ml='പപ്പടം', slots=25, rate=220, desc='per kg'),
               dict(code='AM10', name='Curd (packet)', ml='തൈര്', slots=100, rate=45, desc='per packet'),
               dict(code='AM06', name='Coconut Oil (kg)', ml='വെളിച്ചെണ്ണ', slots=25, rate=300, desc='per kg'),
               dict(code='AM08', name='Coconut (nos.)', ml='നാളികേരം', slots=180, rate=45, desc='per coconut')]),
}


def rgb(h):
    h = h.lstrip('#'); return ','.join(str(int(h[i:i + 2], 16)) for i in (0, 2, 4))


def recolor(s, c):
    """Cover Drive gold -> category accent; Flick green/orange -> Cover Drive navy + accent."""
    pairs = [('#e9b949', c['acc']), ('#f3cf73', c['acc2']), ('#b0861e', c['dk']), ('#1b1405', c['ink']), ('#fdf8ea', c['cream']),
             ('rgba(233,185,73', 'rgba(' + rgb(c['acc'])),
             ('#e8875a', c['acc']), ('#f6b48d', c['acc2']), ('#b85a2e', c['dk']), ('#c96b3f', c['dk']), ('#2a1206', c['ink']), ('#fdf3ec', c['cream']),
             ('rgba(232,135,90', 'rgba(' + rgb(c['acc'])),
             ('#04221c', '#0a1630'), ('#021612', '#060e20'), ('#0e3b31', '#1a2c50'), ('#082e26', '#11213f'), ('#0c3529', '#172a4c'),
             ('#072a22', '#0d1a36'), ('#05211b', '#0a1630'), ('#0b3a2f', '#14254a'), ('#17503f', '#263b63'),
             ('rgba(2,22,18', 'rgba(6,14,32'), ('rgba(4,34,28', 'rgba(10,22,48'), ('rgba(8,46,38', 'rgba(17,33,63'), ('rgba(14,59,49', 'rgba(26,44,80'),
             ('rgba(23,120,95', 'rgba(40,70,130'),
             ('#cfe5dc', '#cdd6ea'), ('#c6ddd3', '#c9d2e6'), ('#dceee6', '#dfe6f4'), ('#e4f2ec', '#e6ebf6'), ('#9fbdb1', '#a9b4ca'),
             ('#d8ebe3', '#d8deec'), ('#c3dccf', '#c8d2e6'), ('#f6fbf8', '#f8f9fc'), ('#0f4a3a', '#1b3260')]
    for a, b in pairs:
        s = s.replace(a, b).replace(a.upper(), b)
    return s


EXTRA_CSS = r"""
/* ===== shared portal additions (Straight Drive / Poster Boy / Annadanam Mithra) ===== */
.item-ml{display:block;font-family:"Noto Sans Malayalam","Manjari",var(--sans);font-size:20px;font-weight:600;color:var(--gold-2);line-height:1.3}
.qty input.qn{width:64px;text-align:center;background:transparent;border:0;color:var(--text);font:600 15px var(--sans);-moz-appearance:textfield}
.qty input.qn::-webkit-outer-spin-button,.qty input.qn::-webkit-inner-spin-button{-webkit-appearance:none;margin:0}
.badge.closed{background:rgba(255,255,255,.06);color:var(--muted);border:1px dashed rgba(255,255,255,.25)}
.item.full.closed{opacity:.6}
.topnav{display:flex;align-items:center;gap:10px;justify-content:space-between;max-width:1080px;margin:0 auto;padding:10px 16px;font-size:13px}
.topnav a{color:var(--text);text-decoration:none;opacity:.85}.topnav a:hover{opacity:1;color:var(--gold)}
.topnav .tn-docs{display:flex;gap:8px;flex-wrap:wrap}
.topnav .tn-docs a{border:1px solid var(--line);border-radius:999px;padding:4px 12px;color:var(--gold)}
"""

NAV = ('<nav class="topnav"><a href="../" class="tn-home">← All KNPL-7 sponsorship categories</a>'
       '<span class="tn-docs"><a href="../brochures/{b}" download>⬇ Brochure (PDF)</a></span></nav>\n')


def config_js(k, c):
    items = []
    for it in c['items']:
        d = {x: it[x] for x in ('code', 'name', 'slots', 'rate') }
        for x in ('flagship', 'desc', 'ml'):
            if x in it: d[x] = it[x]
        items.append('    ' + json.dumps(d, ensure_ascii=False))
    flick = open('flick/js/config.js').read()
    teams = flick[flick.index('  TEAMS: ['):flick.index('  /* 6. Upload limits')]
    return f'''/* =====================================================================
   KNPL-7 "{c['name']}" Sponsorship Portal - CONFIGURATION
   Generated by tools/make_portals.py. Prices must match multi-backend/Code.gs.
   ===================================================================== */
window.KNPL_CONFIG = {{
  /* Combined backend for Straight Drive, Poster Boy and Annadanam Mithra (cat = {k}) */
  API_URL: "{API}",
  CAT: "{k}",
  ALLOW_DIRECT: {json.dumps(bool(c.get('direct')))},
  UNIT: {json.dumps("unit" if c.get("direct") else "slot")},
  DIRECT_TEAM: "Direct - KNPL Sponsorship Desk",
  GROUP_TOP: {json.dumps(c['top'], ensure_ascii=False)},
  GROUP_REST: {json.dumps(c['rest'], ensure_ascii=False)},

  EVENT: {{
    league: "Kerala Namboodiris Premier League",
    short: "KNPL",
    season: "Season 7",
    tag: "KNPL-7",
    dates: "11 · 12 · 13 · 14 February 2027",
    datesShort: "11–14 Feb 2027",
    venue: "FISAT & Boundary Cricket Grounds, Angamaly",
    category: {json.dumps(c['short'])},
    organiser: "ONE (Organization For Namboodiris Evolution)",
    regNo: "238/IV/24",
    tagline: "Making the impossible a reality."
  }},

  PAYMENT: {{
    bank: "Canara Bank",
    accountName: "ONE (Organization For Namboodiris Evolution)",
    accountNo: "120040460298",
    ifsc: "CNRB0007457",
    branch: "PATTIKKAD",
    upiId: "339980003460298@cnrb",
    upiName: "ONE ORGANIZATION FOR NAMBOODIRIS EVOLUT",
    merchantCode: "8398",
    dynamicUpi: true
  }},

  ITEMS: [
{(','+chr(10)).join(items)}
  ],

{teams}  MAX_LOGO_MB: 5,
  MAX_LEAFLET_MB: 8,
  MAX_PROOF_MB: 5
}};
'''


def patch_app(s, k, c):
    def rep(a, b):
        nonlocal s
        assert a in s, (k, a[:70]); s = s.replace(a, b)
    rep('/* KNPL-7 Flick Sponsorship Portal — main app */', f'/* KNPL-7 {c["name"]} Sponsorship Portal — main app (generated by tools/make_portals.py) */')
    rep('const DEMO_KEY = "knpl7_cd_demo_rows";', f'const DEMO_KEY = "knpl7_{k.lower()}_demo_rows";')
    rep('C.API_URL + "?action=status&t="', 'C.API_URL + "?action=status&cat=" + C.CAT + "&t="')
    rep('`${C.API_URL}?action=lookup&receipt=', '`${C.API_URL}?action=lookup&cat=${C.CAT}&receipt=')
    rep('      action: "submit",\n', '      action: "submit",\n      cat: C.CAT,\n')
    rep('"DEMO-FL-"', f'"DEMO-{k}-"')
    rep('toast("THE FLICK opens on "', 'toast("Opens on "')
    # closed items behave like full ones, with their own badge
    rep('    const full = left === 0;\n    const sel = state.cart[it.code] || 0;',
        '    const full = left === 0 || !!it.closed;\n    const sel = state.cart[it.code] || 0;')
    rep('    else if (full) pick = fullBadge(it);', '    else if (it.closed && left > 0) pick = `<span class="badge closed">Booking closed</span>`;\n    else if (full) pick = fullBadge(it);')
    rep('${full ? "full" : ""}', '${full ? "full" : ""} ${it.closed ? "closed" : ""}')
    rep('    if (!it || it.taken >= it.slots) return;\n    if (it.perTeam)', '    if (!it || it.taken >= it.slots || it.closed) return;\n    if (it.perTeam)')
    rep('        if (left <= 0) delete state.cart[code];', '        if (left <= 0 || (it && it.closed)) delete state.cart[code];')
    # Malayalam name + typed quantity
    rep('<h4>${esc(it.name)}</h4>', '${it.ml ? `<span class="item-ml">${esc(it.ml)}</span>` : ""}<h4>${esc(it.name)}</h4>')
    rep('<span>${sel}</span><button type="button" data-d="1"', '<input class="qn" type="number" inputmode="numeric" min="0" max="${left}" value="${sel}" data-qn="${it.code}" aria-label="Quantity"><button type="button" data-d="1"')
    rep('      const q = e.target.closest(".qty button");',
        '      if (e.target.closest("input.qn")) { e.stopPropagation(); return; }\n      const q = e.target.closest(".qty button");')
    rep('    document.addEventListener("keydown", e => {',
        '''    document.addEventListener("change", e => {
      const inp = e.target.closest("input.qn"); if (!inp) return;
      const it = state.items.find(i => i.code === inp.dataset.qn); if (!it) return;
      const n = Math.max(0, Math.min(Math.floor(+inp.value || 0), it.slots - it.taken));
      if (n) state.cart[it.code] = n; else delete state.cart[it.code];
      render();
    });
    document.addEventListener("keydown", e => {
      if (e.target.matches && e.target.matches("input.qn")) { if (e.key === "Enter") e.target.blur(); return; }''')
    # direct (no franchise) option
    rep('''    C.TEAMS.forEach(t => sel.insertAdjacentHTML("beforeend", `<option value="${esc(t.name)}">${esc(t.name)} — ${esc(t.owner)}</option>`));''',
        '''    C.TEAMS.forEach(t => sel.insertAdjacentHTML("beforeend", `<option value="${esc(t.name)}">${esc(t.name)} — ${esc(t.owner)}</option>`));
    if (C.ALLOW_DIRECT) sel.insertAdjacentHTML("beforeend", `<option value="${esc(C.DIRECT_TEAM)}">No franchise — directly to the KNPL Sponsorship Desk</option>`);''')
    rep('> / slot</small>', '> / ${C.UNIT || "slot"}</small>')
    return s


def patch_index(s, k, c):
    s = re.sub(r'<nav class="topnav">.*?</nav>\n', '', s)
    def rep(a, b):
        nonlocal s
        assert a in s, (k, a[:70]); s = s.replace(a, b)
    rep('<title>KNPL-7 Flick Sponsorship</title>', f'<title>KNPL-7 {c["short"]} Sponsorship</title>')
    rep("Sponsor KNPL Season 7 — 'Flick' category.", f"Sponsor KNPL Season 7 — '{c['short']}' category.")
    rep('KNPL Season 7 · Flick Sponsorship', f'KNPL Season 7 · {c["short"]} Sponsorship')
    rep('<strong>The “Flick” Category</strong>', f'<strong>{c["title"]}</strong>')
    rep('<span class="sub">Strategic &amp; High-Volume Engagement Opportunities · Finds the gap. Finds the audience.</span>', f'<span class="sub">{c["sub"].replace("&", "&amp;")}</span>')
    rep('<h2>THE FLICK opens on', '<h2>Opens on')
    rep('<h3 class="group-title">Own a match · every stage</h3>', f'<h3 class="group-title">{c["top"].replace("&", "&amp;")}</h3>')
    rep('<h3 class="group-title">Breakfast &amp; special season awards</h3>', f'<h3 class="group-title">{c["rest"].replace("&", "&amp;")}</h3>')
    rep('placeholder="KNPL7-FL-0001"', f'placeholder="KNPL7-{k}-0001"')
    rep('<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;0,800;1,600&family=Poppins:wght@400;500;600;700&display=swap" rel="stylesheet">',
        '<link href="https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,600;0,700;1,600&family=Poppins:wght@400;500;600;700&family=Noto+Sans+Malayalam:wght@500;600&display=swap" rel="stylesheet">')
    rep('<body>\n', '<body>\n' + NAV.format(b=c['brochure']))
    rep('Questions? Contact your Team Coordinator / KNPL Core Group.', 'Questions? Krishnadas M N · 99862 18725, or your Team Coordinator.')
    s = s.replace('?v=3', '?v=5').replace('?v=4', '?v=5')
    if k == 'AM':
        rep('<p class="muted">These details appear on your receipt, poster and KNPL social media.</p>',
            '<p class="muted">These details appear on your receipt and on the Annadanam Mithra Wall.</p>')
        rep('<span>Which franchise invited you to sponsor? <i>*</i></span>', '<span>Which franchise invited you? <i>*</i> <em>(choose “No franchise” if none)</em></span>')
        rep('<span>Name to be advertised on social media <i>*</i></span>', '<span>Name for the Annadanam Mithra Wall <i>*</i></span>')
        rep('placeholder="e.g. Sreedhar Constructions Pvt Ltd"', 'placeholder="Your name, family or company"')
        rep('<legend>Brand material <em>(optional)</em></legend>', '<legend>Photo or logo <em>(optional)</em></legend>')
        rep('<h3 class="group-title">', '<p class="muted" style="margin:-4px 0 14px">Give any quantity of any provision: type the number or use − / +. Every gift reaches the plate. <b>അന്നദാനം മഹാദാനം</b></p>\n    <h3 class="group-title">')
    return s


def patch_status(s, k, c):
    s = re.sub(r'<nav class="topnav">.*?</nav>\n', '', s)
    def rep(a, b):
        nonlocal s
        assert a in s, (k, a[:70]); s = s.replace(a, b)
    s = s.replace("'Flick' sponsorships", f"'{c['short']}' sponsorships").replace('Flick sponsorships', f'{c["short"]} sponsorships')
    rep('<p class="st-sub">“Flick” Sponsorship · Live Status</p>', f'<p class="st-sub">{c["title"]} · Live Status</p>')
    rep('KNPL Season 7 · "Flick" sponsorships', f'KNPL Season 7 · "{c["short"]}" sponsorships')
    rep('C.API_URL + "?action=status&t="', 'C.API_URL + "?action=status&cat=" + C.CAT + "&t="')
    rep('${full ? "" : `<a class="btn gold small" href="${formUrl(it.code)}">Sponsor this →</a>`}',
        '${full || it.closed ? (it.closed && !full ? \'<span class="muted small">Booking closed</span>\' : "") : `<a class="btn gold small" href="${formUrl(it.code)}">Sponsor this →</a>`}')
    s = s.replace('family=Playfair+Display:ital,wght@0,600;0,700;0,800;1,600', 'family=Lora:ital,wght@0,600;0,700;1,600')
    s = s.replace('<body>\n', '<body>\n' + NAV.format(b=c['brochure']), 1)
    s = s.replace('?v=3', '?v=4')
    assert 'Flick' not in s and 'FLICK' not in s, [l for l in s.splitlines() if 'lick' in l and 'click' not in l]
    return s


for k, c in CATS.items():
    d = c['dir']
    if os.path.exists(d): shutil.rmtree(d)
    os.makedirs(d + '/js/vendor'); os.makedirs(d + '/css'); os.makedirs(d + '/assets')
    shutil.copytree('flick/assets/teams', d + '/assets/teams')
    for f in ('knpl-logo.png', 'one-logo.png', 'upi-qr.png', 'bg.jpg'):
        shutil.copy('assets/' + f, d + '/assets/' + f)
    for f in ('pdf-lib.min.js', 'qr.js'):
        shutil.copy('flick/js/vendor/' + f, d + '/js/vendor/' + f)
    open(d + '/js/config.js', 'w').write(config_js(k, c))
    open(d + '/js/app.js', 'w').write(patch_app(open('flick/js/app.js').read(), k, c))
    open(d + '/js/poster.js', 'w').write(recolor(open('cover-drive/js/poster.js').read(), c).replace('"Team Jersey Sponsor × "', '"Per-team Sponsor × "'))
    open(d + '/js/receipt.js', 'w').write(recolor(open('cover-drive/js/receipt.js').read(), c))
    open(d + '/css/style.css', 'w').write(recolor(open('cover-drive/css/style.css').read(), c) + EXTRA_CSS)
    open(d + '/index.html', 'w').write(recolor(patch_index(open('flick/index.html').read(), k, c), c))
    open(d + '/status.html', 'w').write(recolor(patch_status(open('flick/status.html').read(), k, c), c))
    left = [f for f in os.listdir(d + '/js') if f.endswith('.js')]
    for f in ['index.html', 'status.html', 'js/app.js', 'js/poster.js', 'js/receipt.js', 'css/style.css']:
        t = open(d + '/' + f).read()
        bad = re.findall(r'Flick|FLICK|#e8875a|#04221c|rgba\(232,135,90', t)
        assert not bad, (d, f, bad[:5])
    print('built', d)
