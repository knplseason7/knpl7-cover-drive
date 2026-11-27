/* =====================================================================
   KNPL-7 "Flick" Sponsorship Portal — CONFIGURATION
   Edit this file only. Everything else reads from here.
   ===================================================================== */
window.KNPL_CONFIG = {

  /* 1. Paste your Google Apps Script Web App URL here after deployment
        (ends with /exec). Leave empty to run the portal in DEMO mode —
        demo entries are stored only in your own browser. */
  API_URL: "https://script.google.com/macros/s/AKfycby1VzRbBVcU8t_I7YYQqL1E8Hskmt9ZgBZDSpMDOAwudSc0bIzQBlsmZ592Xzc_iSkgyQ/exec",

  /* Launch: selections and submissions open at this moment (India time).
     Before it, the page shows the catalogue with a countdown. Committee members can
     test early with ?preview=<PREVIEW_KEY> (the key is a Script property of the backend). */
  LAUNCH_AT: "2026-12-01T08:00:00+05:30",
  LAUNCH_LABEL: "Tuesday, 1 December 2026 · 8:00 AM",

  /* 2. Event details (printed on receipts and posters) */
  EVENT: {
    league: "Kerala Namboodiris Premier League",
    short: "KNPL",
    season: "Season 7",
    tag: "KNPL-7",
    dates: "11 · 12 · 13 · 14 February 2027",
    datesShort: "11–14 Feb 2027",
    venue: "FISAT & Boundary Cricket Grounds, Angamaly",
    category: "Flick",
    organiser: "ONE (Organization For Namboodiris Evolution)",
    regNo: "238/IV/24",
    tagline: "Making the impossible a reality."
  },

  /* 3. Payment details (from the brochure) */
  PAYMENT: {
    bank: "Canara Bank",
    accountName: "ONE (Organization For Namboodiris Evolution)",
    accountNo: "120040460298",
    ifsc: "CNRB0007457",
    branch: "PATTIKKAD",
    upiId: "339980003460298@cnrb",
    upiName: "ONE ORGANIZATION FOR NAMBOODIRIS EVOLUT",
    merchantCode: "8398",
    /* true  = show a QR / "Pay by UPI app" link with the exact amount pre-filled
       false = show only the official static QR from the brochure            */
    dynamicUpi: true
  },

  /* 4. Sponsorship tariff — must match ITEMS in apps-script/Code.gs.
        (When the backend is connected, the server's list is used.) */
  ITEMS: [
    { code: "FL01", name: "KNPL-7 Match Sponsor - Grand Final", slots: 1, rate: 3000, flagship: true },
    { code: "FL02", name: "KNPL-7 Breakfast Sponsor", slots: 20, rate: 2500 },
    { code: "FL03", name: "KNPL-7 Match Telecast Sponsor", slots: 47, rate: 2000, desc: "One slot per match" },
    { code: "FL04", name: "KNPL-7 Match Sponsor - Semi-Final-1", slots: 1, rate: 2000, flagship: true },
    { code: "FL05", name: "KNPL-7 Match Sponsor - Semi-Final-2", slots: 1, rate: 2000, flagship: true },
    { code: "FL06", name: "KNPL-7 Unsung Hero", slots: 1, rate: 2000 },
    { code: "FL07", name: "KNPL-7 Fastest Fifty of the League Sponsor", slots: 1, rate: 1500 },
    { code: "FL08", name: "KNPL-7 Best Economy Bowler Award Sponsor", slots: 1, rate: 1500 },
    { code: "FL09", name: "KNPL-7 Four Square Award Sponsor", slots: 1, rate: 1500 },
    { code: "FL10", name: "KNPL-7 Smashing Sixer Award Sponsor", slots: 1, rate: 1500 },
    { code: "FL11", name: "KNPL-7 Kayika Sreshta", slots: 1, rate: 1000 },
    { code: "FL12", name: "KNPL-7 Match Sponsor - Quarter Final", slots: 4, rate: 1000, flagship: true, desc: "4 matches" },
    { code: "FL13", name: "KNPL-7 Match Telecast Co-Sponsor", slots: 47, rate: 1000, desc: "One slot per match" },
    { code: "FL14", name: "KNPL-7 Match Officials Sponsor", slots: 40, rate: 1000, desc: "League matches" }
  ],

  /* 5. Promoter teams (franchises) — logo files are in assets/teams/ */
  TEAMS: [
    { name: "Devils Of Chitrakoot",       owner: "Balamurali E",       logo: "assets/teams/t01.png" },
    { name: "Ayodhya Warriors",           owner: "Deepu M",            logo: "assets/teams/t02.png" },
    { name: "Spartans Of Nalanda",        owner: "Dileep Mampally",    logo: "assets/teams/t03.png" },
    { name: "Mighty Mithilas",            owner: "Hareesh Govind",     logo: "assets/teams/t04.png" },
    { name: "Kalinga United",             owner: "Hareesh Kumar G N",  logo: "assets/teams/t05.png" },
    { name: "Kurukshetra Yodhas",         owner: "Hari Govind N",      logo: "assets/teams/t06.png" },
    { name: "Jaguars Of Jhansi",          owner: "Hari T R",           logo: "assets/teams/t07.png" },
    { name: "Knights Of Kanchi",          owner: "Haridas CMP",        logo: "assets/teams/t08.png" },
    { name: "Kombans Of Pataleeputhra",   owner: "Ivish Kumar",        logo: "assets/teams/t09.png" },
    { name: "Kaaliyanz Of Dwaraka",       owner: "Jithin Narayanan",   logo: "assets/teams/t10.png" },
    { name: "Madhura Mavericks",          owner: "Krishnadas M N",     logo: "assets/teams/t11.png" },
    { name: "Panchaala Panthers",         owner: "Midhun Panthavoor",  logo: "assets/teams/t12.png" },
    { name: "Gandhara Giants",            owner: "Nikhil S",           logo: "assets/teams/t13.png" },
    { name: "Vamos Vrindavan",            owner: "Praveen Kumar M",    logo: "assets/teams/t14.png" },
    { name: "Guardians Of Kamboja",       owner: "Sunil Narayanan",    logo: "assets/teams/t15.png" },
    { name: "Varahas Of Vijayanagara",    owner: "Umesh Krishna",      logo: "assets/teams/t16.png" }
  ],

  /* 6. Upload limits (Apps Script handles up to ~10 MB comfortably) */
  MAX_LOGO_MB: 5,
  MAX_LEAFLET_MB: 8,
  MAX_PROOF_MB: 5
};
