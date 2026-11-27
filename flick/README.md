# KNPL-7 "THE FLICK" Sponsorship Portal

Live: https://knplseason7.github.io/knpl7-cover-drive/flick/  ·  Status: .../flick/status.html

Same features as Cover Drive (quantity, per-team picker, UPI/bank pay, uploads, approval flow,
receipt + poster after approval, live status page with team-wise summary, promoter links ?team=N,
?pick=FL01, ?receipt=KNPL7-FL-0001), with its own Google Sheet and Drive upload folder.

## Backend setup (Google account: sobhapremierleague2020@gmail.com)
1. Signed in as sobhapremierleague2020@gmail.com, open https://sheets.new and name it
   "KNPL-7 The Flick Sponsorships".
2. Extensions ▸ Apps Script ▸ delete the sample code ▸ paste apps-script/Code.gs ▸ Save.
3. Select function `setup` ▸ Run ▸ allow permissions. This creates the Sponsorships and Summary
   tabs and the Drive folder "KNPL-7 The Flick Sponsor Uploads".
4. Deploy ▸ New deployment ▸ Web app ▸ Execute as: Me ▸ Who has access: Anyone ▸ Deploy.
5. Copy the Web app URL (ends with /exec) and send it to update js/config.js (API_URL).

Until API_URL is set, the portal runs in demo mode (entries stay in the visitor's browser).
The tariff list must be the same in js/config.js (ITEMS) and apps-script/Code.gs (ITEMS).
