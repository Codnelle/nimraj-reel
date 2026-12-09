/**
 * The reply card writes each RSVP as a new row of the guest sheet.
 *
 * Set up once (in the Google Sheet, signed in as its owner):
 *   1. Extensions → Apps Script. Replace everything in Code.gs with this file. Save.
 *   2. Deploy → New deployment → type "Web app".
 *        Execute as: Me    Who has access: Anyone
 *      Deploy, allow the permissions it asks for, and copy the Web app URL (ends in /exec).
 *   3. Put that URL in the site's .env as VITE_RSVP_SHEET_URL and rebuild / redeploy the site.
 * After editing this script later: Deploy → Manage deployments → edit → Version: New version.
 *
 * Row 1 holds the headings: Received | Name | Guests | Fri 26 Feb | Sat 27 Feb | Food | Note
 * A guest who can't come is written with 0 guests, No for both days and "Not coming" as the food.
 */
const SHEET = 'Sheet1';
const FOODS = ['vegetarian', 'non-veg', 'Jain'];

function doPost(e) {
  try {
    const r = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const name = String(r.name || '').trim();
    const guests = parseInt(r.guests, 10);
    const coming = r.coming !== false;
    const day1 = coming && r.day1 === true, day2 = coming && r.day2 === true;
    const food = coming ? String(r.food || '') : 'Not coming';
    const note = String(r.note || '').trim();

    if (!name || name.length > 120) return reply({ ok: false, error: 'name' });
    if (coming) {
      if (!(guests >= 1 && guests <= 10)) return reply({ ok: false, error: 'guests' });
      if (!day1 && !day2) return reply({ ok: false, error: 'days' });
      if (FOODS.indexOf(food) < 0) return reply({ ok: false, error: 'food' });
    }
    if (note.length > 1000) return reply({ ok: false, error: 'note' });

    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET);
      sh.appendRow([new Date(), safe(name), coming ? guests : 0, day1 ? 'Yes' : 'No', day2 ? 'Yes' : 'No', food, safe(note)]);
    } finally {
      lock.releaseLock();
    }
    return reply({ ok: true });
  } catch (x) {
    return reply({ ok: false, error: 'server' });
  }
}

// so a guest's text is never read as a formula
function safe(s) { return /^[=+\-@]/.test(s) ? "'" + s : s; }

function reply(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
