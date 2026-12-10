/**
 * The reply card writes each RSVP as a new row of the guest sheet.
 *
 * Set up once, on a computer, signed in as the sheet's owner (if the browser is signed in to more
 * than one Google account, use a private/incognito window with only that account, or Apps Script
 * answers "Sorry, unable to open the file at present"):
 *   1. Either open the sheet and choose Extensions → Apps Script, or go to script.google.com and
 *      click New project. Replace everything in Code.gs with this file. Save.
 *   2. Deploy → New deployment → type "Web app".
 *        Execute as: Me    Who has access: Anyone
 *      Deploy, allow the permissions it asks for, and copy the Web app URL (ends in /exec).
 *   3. Put that URL in the site's .env as VITE_RSVP_SHEET_URL and rebuild / redeploy the site.
 * After editing this script later: Deploy → Manage deployments → edit → Version: New version.
 *
 * Row 1 holds the headings: Received | Name | Guests | Fri 26 Feb | Sat 27 Feb | Food | Note | Guest names | ID proofs
 * The guests' ID proofs are saved to a private Drive folder ("Wedding RSVP IDs", the sheet owner's only);
 * the last column links to each reply's files. Re-deploy as a new version after updating this file.
 * A guest who can't come is written with 0 guests, No for both days and "Not coming" as the food.
 */
const SHEET = 'Sheet1';
// the guest sheet, by its ID (from its address), so the script also works as its own project
// at script.google.com, not only when opened from the sheet's Extensions menu
const SHEET_ID = '1Uvhj1N4xUaDSDrVjiw2vdsUldguCsmPLV4LGDxk2CaU';
const FOODS = ['vegetarian', 'non-veg', 'Jain'];
const FOLDER = 'Wedding RSVP IDs';
const TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'application/pdf'];

function doPost(e) {
  try {
    const r = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const name = String(r.name || '').trim();
    const guests = parseInt(r.guests, 10);
    const coming = r.coming !== false;
    const day1 = coming && r.day1 === true, day2 = coming && r.day2 === true;
    const food = coming ? String(r.food || '') : 'Not coming';
    const note = String(r.note || '').trim();
    const names = (Array.isArray(r.names) ? r.names : [name]).map((n) => String(n || '').trim()).filter(Boolean).slice(0, 10);
    const ids = coming && Array.isArray(r.ids) ? r.ids.slice(0, 12) : [];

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
      const sh = (SpreadsheetApp.getActiveSpreadsheet() || SpreadsheetApp.openById(SHEET_ID)).getSheetByName(SHEET);
      const links = saveIds(name, ids);
      sh.appendRow([new Date(), safe(name), coming ? guests : 0, day1 ? 'Yes' : 'No', day2 ? 'Yes' : 'No', food, safe(note), safe(names.join(', ')), links.join('\n')]);
    } finally {
      lock.releaseLock();
    }
    return reply({ ok: true });
  } catch (x) {
    return reply({ ok: false, error: 'server' });
  }
}

// each ID into the private folder, named after the guest who replied; returns the files' links
function saveIds(name, ids) {
  if (!ids.length) return [];
  const it = DriveApp.getFoldersByName(FOLDER);
  const folder = it.hasNext() ? it.next() : DriveApp.createFolder(FOLDER);
  const stamp = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyyy-MM-dd HHmm');
  return ids.filter((f) => f && TYPES.indexOf(f.type) >= 0 && typeof f.data === 'string').map((f, n) => {
    const blob = Utilities.newBlob(Utilities.base64Decode(f.data), f.type, `${name} ${stamp} ${n + 1} ${String(f.name || '').slice(0, 60)}`);
    return folder.createFile(blob).getUrl();
  });
}

// so a guest's text is never read as a formula
function safe(s) { return /^[=+\-@]/.test(s) ? "'" + s : s; }

function reply(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
