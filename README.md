# KNPL-7 Sponsorship Portals

Live: **https://knplseason7.github.io/knpl7-cover-drive/** (common page for all categories)

| Category | Portal folder | Backend |
|---|---|---|
| Cover Drive | `cover-drive/` | `apps-script/Code.gs` (own sheet) |
| Flick | `flick/` | `flick/apps-script/Code.gs` (own sheet) |
| Straight Drive | `straight-drive/` | `multi-backend/Code.gs` (tab "Straight Drive") |
| The KNPL Poster Boy | `poster-boy/` | `multi-backend/Code.gs` (tab "Poster Boy") |
| Annadanam Mithra | `annadanam-mithra/` | `multi-backend/Code.gs` (tab "Annadanam Mithra") |

- Team pages: `?team=1` … `?team=16` on the common page (team pre-filled on every category, team progress, brochures).
- Old links still work: `/?receipt=KNPL7-XX-0001` and `/?pick=…` are forwarded to the right category; `/status.html` goes to the Cover Drive status page.
- Brochures for download: `brochures/`.
- Straight Drive, Poster Boy and Annadanam Mithra portals are generated: edit `tools/make_portals.py`, then run `python3 tools/make_portals.py`.

---

# KNPL-7 "Cover Drive" Sponsorship Portal

A sponsorship collection website for **KNPL Season 7** (11–14 February 2027, FISAT & Boundary Cricket Grounds, Angamaly).

Sponsors can:
1. **Choose** one or more "Cover Drive" sponsorships (live slot status — taken slots show the sponsor and the promoting team)
2. **Enter details** — promoter team, sponsor name, name to advertise, contact, logo & leaflet uploads
3. **Pay** — UPI QR with the exact amount pre-filled, "Pay with UPI app" button on phones, or bank transfer details
4. **Download** an auto-generated **PDF receipt** (with thank-you & welcome note) and a **sponsor poster** (1080×1350 PNG, Instagram/WhatsApp ready)

Everything is saved to a **Google Sheet** (one row per sponsorship) and uploaded files go to a **Google Drive folder**.

```
index.html            ← the website
css/style.css
js/config.js          ← THE ONLY FILE YOU NEED TO EDIT (API URL, tariff, teams, bank details)
js/app.js             ← form logic
js/poster.js          ← poster generator
js/receipt.js         ← PDF receipt generator
js/vendor/            ← pdf-lib + QR library (bundled, no CDN needed)
assets/               ← KNPL, ONE, Sahayog, Farmrise, team logos, trophy, UPI QR
apps-script/Code.gs   ← Google Apps Script backend (paste into the Sheet)
```

---

## Part A — Google Sheet + Apps Script (15 minutes)

1. Open **Google Sheets** with the KNPL account → create a blank sheet, name it **KNPL-7 Cover Drive Sponsorships**.
2. Menu **Extensions ▸ Apps Script**. Delete the sample code, paste the entire contents of `apps-script/Code.gs`, click **Save**.
3. (Optional) At the top of the script, set `ADMIN_EMAILS: 'you@gmail.com,core2@gmail.com'` to get an e-mail for every new sponsorship.
4. In the function dropdown choose **setup** → **Run**. Approve the permissions (Advanced ▸ Go to project ▸ Allow).
   This creates the **Sponsorships** sheet, a **Summary** sheet with live totals, and a Drive folder **KNPL-7 Cover Drive Sponsor Uploads**.
5. **Deploy ▸ New deployment** → type **Web app**
   - Execute as: **Me**
   - Who has access: **Anyone**
   - Click **Deploy** and copy the **Web app URL** (ends with `/exec`).
6. Test it: open the URL in a browser — you should see `{"ok":true,"items":[…]}`.

> **Changing the script later:** Deploy ▸ Manage deployments ▸ ✏️ Edit ▸ Version: **New version** ▸ Deploy. This keeps the same URL.

## Part B — Connect the website

Open `js/config.js` and paste the URL:

```js
API_URL: "https://script.google.com/macros/s/AKfy...../exec",
```

Until this is filled, the site runs in **demo mode** (a yellow banner says so; entries stay in that browser only).

## Part C — Publish on GitHub Pages (10 minutes)

1. Sign in at **github.com** → **New repository** → name `knpl7-cover-drive` → **Public** → Create.
2. Click **uploading an existing file**, drag in **everything inside this folder** (index.html, css, js, assets, apps-script, .nojekyll, README.md) → **Commit changes**.
3. Repository **Settings ▸ Pages** → Source: **Deploy from a branch** → Branch: **main** / **(root)** → Save.
4. After about a minute the site is live at `https://YOUR-USERNAME.github.io/knpl7-cover-drive/`

## Promoter links (one per franchise)

Each franchise owner can share a personal link — the promoter team is pre-selected and a "You were invited by …" banner is shown:

| # | Team | Owner | Link |
|---|------|-------|------|
| 1 | Devils Of Chitrakoot | Balamurali E | `https://YOUR-USERNAME.github.io/knpl7-cover-drive/?team=1` |
| 2 | Ayodhya Warriors | Deepu M | `https://YOUR-USERNAME.github.io/knpl7-cover-drive/?team=2` |
| 3 | Spartans Of Nalanda | Dileep Mampally | `https://YOUR-USERNAME.github.io/knpl7-cover-drive/?team=3` |
| 4 | Mighty Mithilas | Hareesh Govind | `https://YOUR-USERNAME.github.io/knpl7-cover-drive/?team=4` |
| 5 | Kalinga United | Hareesh Kumar G N | `https://YOUR-USERNAME.github.io/knpl7-cover-drive/?team=5` |
| 6 | Kurukshetra Yodhas | Hari Govind N | `https://YOUR-USERNAME.github.io/knpl7-cover-drive/?team=6` |
| 7 | Jaguars Of Jhansi | Hari T R | `https://YOUR-USERNAME.github.io/knpl7-cover-drive/?team=7` |
| 8 | Knights Of Kanchi | Haridas CMP | `https://YOUR-USERNAME.github.io/knpl7-cover-drive/?team=8` |
| 9 | Kombans Of Pataleeputhra | Ivish Kumar | `https://YOUR-USERNAME.github.io/knpl7-cover-drive/?team=9` |
| 10 | Kaaliyanz Of Dwaraka | Jithin Narayanan | `https://YOUR-USERNAME.github.io/knpl7-cover-drive/?team=10` |
| 11 | Madhura Mavericks | Krishnadas M N | `https://YOUR-USERNAME.github.io/knpl7-cover-drive/?team=11` |
| 12 | Panchaala Panthers | Midhun Panthavoor | `https://YOUR-USERNAME.github.io/knpl7-cover-drive/?team=12` |
| 13 | Gandhara Giants | Nikhil S | `https://YOUR-USERNAME.github.io/knpl7-cover-drive/?team=13` |
| 14 | Vamos Vrindavan | Praveen Kumar M | `https://YOUR-USERNAME.github.io/knpl7-cover-drive/?team=14` |
| 15 | Guardians Of Kamboja | Sunil Narayanan | `https://YOUR-USERNAME.github.io/knpl7-cover-drive/?team=15` |
| 16 | Varahas Of Vijayanagara | Umesh Krishna | `https://YOUR-USERNAME.github.io/knpl7-cover-drive/?team=16` |

## Live status page (share with franchises & players)

`https://knplseason7.github.io/knpl7-cover-drive/status.html` shows, live from the Google Sheet:
- slots sponsored / available, number of sponsors, overall progress
- every sponsorship with its sponsors, promoter team and "Only N left" / "Fully sponsored" badges; the jersey grid shows which team jerseys are taken
- a **team-wise summary**: each franchise's sponsorships, slots and value (total and payment-confirmed), ranked; tap a team to see its sponsors
- a **Sponsor this →** button on every open item that opens the form with that sponsorship pre-selected

Add `?team=11` (etc.) to the status link and the promoter team is carried through to the form.

## Running the drive (admin) — approval flow

1. A sponsor submits the form → a **request** (e.g. `KNPL7-CD-0007`) is saved with Status **Pending Verification**.
   The slot is reserved and shown everywhere as **"Sponsorship attempted · Request under approval"**.
   The sponsor sees an "under approval" page — **no receipt or poster yet**.
2. Check the bank / UPI statement against the **Transaction Ref / UTR** column.
3. In the Google Sheet, click any cell of the request row → menu **KNPL Admin ▸ ✅ Approve selected request(s)**.
   - Status becomes **Confirmed**, the sponsor gets a confirmation e-mail (if given), and a **Send WhatsApp** link
     appears in the last column with a ready message.
   - The sponsor can now download the receipt and poster (portal ▸ *Check approval / download* or the link in the message).
4. Payment never arrived? **KNPL Admin ▸ ❌ Reject selected request(s)** — the slot opens again.
5. **KNPL Admin ▸ ⏳ Release requests pending more than 48 h** rejects all unpaid requests in one go.

The KNPL Admin menu appears when the Sheet is opened (reload the Sheet once after updating the script).

### Removing test / dummy entries
- **Some entries:** select the rows → **KNPL Admin ▸ 🗑 Delete selected entries**.
- **Everything:** **KNPL Admin ▸ ♻ Reset ALL entries** → type `RESET`. All rows are deleted and numbering restarts at `KNPL7-CD-0001`.
- The website and status page pick up the change within a minute.

## Editing

- **Prices / slots:** change both `js/config.js` (ITEMS) and `apps-script/Code.gs` (ITEMS), then redeploy the script (new version). The server's numbers always win, so nobody can change a price in the browser.
- **UPI:** `dynamicUpi: true` pre-fills the amount in the QR. Please do a ₹1 test payment from GPay/PhonePe/Paytm before launch. If a UPI app rejects it, set `dynamicUpi: false` to use the official brochure QR.
- **Sponsor e-mail:** `SEND_SPONSOR_EMAIL` in Code.gs (Gmail allows ~100 mails/day on a free account).

## Notes

- Payment is not auto-verified (that needs a payment gateway account such as Razorpay with KYC). The receipt is marked *"Received – subject to verification"* until you confirm.
- Uploads: logo ≤ 5 MB, leaflet ≤ 8 MB, payment screenshot ≤ 5 MB.
- Third-party code: pdf-lib (MIT), QRCode for JavaScript © Kazuhiko Arase (MIT).
