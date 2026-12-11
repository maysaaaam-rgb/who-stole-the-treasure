/* Lantern Floor Tournament — Google Sheet Sync Config
   Private Google Sheet in teacher's Drive: https://docs.google.com/spreadsheets/d/178ihqMKy3N2OcpJM5ESkwKrNCJvXu68VUZMxbTyKSnY/edit
   Once you deploy the 25-line Apps Script on that sheet (Extensions -> Apps Script -> Deploy -> Web app),
   paste the Web App URL into webAppUrl below (or paste it right in the Lantern Floor Setup screen — it saves automatically!). */
(function (root) {
  'use strict';
  var savedUrl = '';
  try { savedUrl = localStorage.getItem('eaa_floor_sheet_webapp_url') || ''; } catch (e) {}
  root.FLOOR_SHEET_CONFIG = {
    spreadsheetId: '178ihqMKy3N2OcpJM5ESkwKrNCJvXu68VUZMxbTyKSnY',
    sheetUrl: 'https://docs.google.com/spreadsheets/d/178ihqMKy3N2OcpJM5ESkwKrNCJvXu68VUZMxbTyKSnY/edit',
    webAppUrl: savedUrl || 'https://script.google.com/macros/s/AKfycbzin1G_2-XlfEMsAdu5ejBGcLU7d6xch_qqSFNixB9uSdVwLKvTR4fn-B13ug6oOUSs/exec',
    token: 'eaa-floor-s2-2026'
  };
})(window);
