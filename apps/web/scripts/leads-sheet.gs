// Google Apps Script for the "Altio leads" sheet (Extensions > Apps Script).
// Deploy as a Web app: Execute as "Me", access "Anyone", then put the /exec
// address in src/content/shared/site.json ("leadsUrl"). The website can only add
// rows: nobody can read the sheet through this address.

const EMAIL_ALERT = true; // an email to you for each new lead

const SHEETS = {
  lead: { name: 'Leads', columns: ['status', 'form', 'name', 'phone', 'business', 'need', 'details', 'theirName', 'theirPhone', 'reward', 'page', 'language'] },
  click: { name: 'Clicks', columns: ['channel', 'button', 'page', 'language'] },
};

function doPost(e) {
  let data;
  try {
    const body = e && e.postData ? e.postData.contents : '';
    if (!body || body.length > 20000) return reply('rejected');
    data = JSON.parse(body);
  } catch (error) {
    return reply('rejected');
  }
  const kind = data && Object.prototype.hasOwnProperty.call(SHEETS, data.kind) ? SHEETS[data.kind] : null;
  if (!kind || !/^[A-Za-z0-9-]{8,64}$/.test(String(data.id))) return reply('rejected');

  const lock = LockService.getScriptLock();
  let alert = false;
  try {
    lock.waitLock(20000);
    const sheet = open(kind);
    const rev = Number(data.rev) || 0;
    const values = kind.columns.map(function (key) { return clean(data[key]); });
    // Layout: number, date, the answers, then two hidden columns (code, version).
    const codeColumn = kind.columns.length + 3;
    const rowFor = function (number) {
      return [number, new Date()].concat(values, [String(data.id), rev]);
    };

    // One row per form filled: a retry or a correction updates it, never doubles it.
    const last = sheet.getLastRow();
    const found = last > 1
      ? sheet.getRange(2, codeColumn, last - 1, 1).createTextFinder(String(data.id)).matchEntireCell(true).findNext()
      : null;
    if (!found) {
      sheet.appendRow(rowFor(nextNumber(sheet)));
      alert = data.kind === 'lead';
    } else {
      const range = sheet.getRange(found.getRow(), 1, 1, codeColumn + 1);
      const old = range.getValues()[0];
      if (rev > Number(old[codeColumn])) {
        range.setValues([rowFor(old[0])]);
        alert = data.kind === 'lead' && old[2] !== 'sent' && data.status === 'sent';
      }
    }
  } catch (error) {
    console.error(error);
    return reply('error'); // the website keeps the lead and tries again
  } finally {
    lock.releaseLock();
  }

  if (alert) notify(kind, data); // after saving: a mail problem never loses a lead
  return reply('ok');
}

function open(kind) {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = book.getSheetByName(kind.name) || book.insertSheet(kind.name);
  if (sheet.getLastRow() === 0) {
    const header = ['no', 'date'].concat(kind.columns, ['code', 'version']);
    sheet.appendRow(header);
    sheet.setFrozenRows(1);
    sheet.hideColumns(header.length - 1, 2);
  }
  return sheet;
}

// 1, 2, 3... one more than the highest number there is.
function nextNumber(sheet) {
  const last = sheet.getLastRow();
  if (last < 2) return 1;
  return sheet.getRange(2, 1, last - 1, 1).getValues().reduce(function (top, row) { return Math.max(top, Number(row[0]) || 0); }, 0) + 1;
}

function notify(kind, data) {
  try {
    if (!EMAIL_ALERT || MailApp.getRemainingDailyQuota() < 1) return;
    const lines = kind.columns
      .filter(function (key) { return data[key]; })
      .map(function (key) { return key + ': ' + String(data[key]).slice(0, 1500); });
    MailApp.sendEmail(Session.getEffectiveUser().getEmail(), 'Website lead (' + (data.status === 'sent' ? 'sent' : 'not finished') + ')', lines.join('\n'));
  } catch (error) {
    console.error(error);
  }
}

// Short, and never run as a spreadsheet formula (phone numbers start with "+").
function clean(value) {
  const text = String(value === undefined || value === null ? '' : value).slice(0, 1500);
  return /^\s*[=+\-@]/.test(text) ? "'" + text : text;
}

function reply(text) {
  return ContentService.createTextOutput(text);
}
