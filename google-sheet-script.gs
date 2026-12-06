/**
 * Wedding guest list + website connection (free, runs on your Google account).
 *
 * Tab "Guests" (made automatically):
 *   Name | WhatsApp | Ladies | Gents | Children | Code | Invite link | Send invite |
 *   Answer | Answered on | Note
 * You fill: Name, WhatsApp (with country code, e.g. 254712345678), Ladies, Gents, Children.
 * Menu  Wedding > Make invite links  fills Code, Invite link and a "Send" link that opens
 * WhatsApp with a ready message to that guest.
 * When a guest answers on the website, Answer / Answered on (and Note) fill in by themselves.
 */
var SITE = 'https://anew-story-begins.github.io/Anew-story-begins/';
// Wedding WhatsApp group (guests who turn on Updates & Reminders are invited to join it)
var GROUP_DEFAULT = 'https://chat.whatsapp.com/Bxaf5dKSHY02HZL1HQibKn';
var GROUP = GROUP_DEFAULT;   // replaced by the Zafaf row's WhatsApp group link in the Functions tab when it is filled in
function groupLink() { try { var z = fnDetails('zafaf'); if (z && z.group) GROUP = z.group; } catch (e) {} return GROUP; }
var HEAD = ['Zafaf', 'Barne', 'Mehndi', 'Name', 'WhatsApp', 'Ladies', 'Gents', 'Children', 'Code', 'Invite link', 'Send invite', 'Answer', 'Answered on', 'Note', 'Coming: Ladies', 'Coming: Gents', 'Coming: Children', 'Coming: Total', 'Send reminder', 'Invite sent?', 'Reminder sent?', 'Wants updates', 'Wants reminder', 'Send update'];
var C = { zinv: 1, binv: 2, minv: 3, name: 4, phone: 5, ladies: 6, gents: 7, children: 8, code: 9, link: 10, send: 11, answer: 12, at: 13, note: 14, cl: 15, cg: 16, cc: 17, ct: 18, rem: 19, isent: 20, rsent: 21, wup: 22, wrem: 23, upd: 24 };
// Barne and Mehndi each have their own tab with their own numbers and answers
var FN_HEAD = ['Name', 'Code', 'Ladies', 'Gents', 'Children', 'Answer', 'Answered on', 'Coming: Ladies', 'Coming: Gents', 'Coming: Children', 'Coming: Total', 'Note'];
var F = { name: 1, code: 2, l: 3, g: 4, c: 5, ans: 6, at: 7, cl: 8, cg: 9, cc: 10, ct: 11, note: 12 };
// Reminder wording (change when the real date / venue is known)
var WHEN = 'Tuesday, 10 November 2026 at 4:45 PM (Kenya time)';
var VENUE = '';
var ANSWERS = { yes: 'Joyfully accepts', maybe: 'Maybe', no: 'Regretfully declines' };

// Run this once from the editor (choose "setup", press Run). It creates the Guests tab.
function setup() {
  guests(); summary(); functionsTab(); syncFns(); try { showSendLink(); } catch (e) {}
  SpreadsheetApp.getActive().toast('Guests tab is ready.', 'Wedding');
}

// Adds the "Wedding" menu every time the sheet is opened.
function onOpen() {
  try { SpreadsheetApp.getUi().createMenu('Wedding').addItem('Make invite links', 'makeLinks').addItem('Send invites one by one ➜', 'sendSidebar').addItem('Get my phone sending page link', 'showSendLink').addItem('Make reminder links (yes and maybe)', 'makeReminders').addItem('Send an event update…', 'makeUpdates').addToUi(); } catch (err) {}
}

// "Functions" tab: one row per function (date, time, venue). Barne and Mehndi details are only ever sent to guests ticked for that function.
var FN_COLS = ['Function', 'Date (day/month/year)', 'Time (12-hour, e.g. 7:30 PM)', 'Venue', 'Address', 'Map link', 'WhatsApp group link'];
function functionsTab() {
  var ss = SpreadsheetApp.getActive(), sh = ss.getSheetByName('Functions');
  if (!sh) {
    sh = ss.insertSheet('Functions');
    sh.getRange(1, 1, 4, 7).setValues([FN_COLS, ['Zafaf', '', '', '', '', '', ''], ['Barne', '', '', '', '', '', ''], ['Mehndi', '', '', '', '', '', '']]);
    sh.setFrozenRows(1); sh.setColumnWidth(4, 220); sh.setColumnWidth(5, 280); sh.setColumnWidth(6, 260); sh.setColumnWidth(7, 300);
  }
  var names = sh.getRange(1, 1, Math.max(1, sh.getLastRow()), 1).getValues().map(function (r) { return String(r[0]).trim().toLowerCase(); });
  if (names.indexOf('mehndi') < 0) sh.appendRow(['Mehndi', '', '', '', '', '', '']);
  if (String(sh.getRange(1, 7).getValue()) !== FN_COLS[6] || String(sh.getRange(1, 2).getValue()) !== FN_COLS[1]) {
    sh.getRange(1, 1, 1, 7).setValues([FN_COLS]);
    sh.getRange(2, 2, 50, 1).setNumberFormat('dd/mm/yyyy');   // dates shown as day/month/year
    sh.getRange(2, 3, 50, 1).setNumberFormat('h:mm am/pm');   // times shown in 12-hour
    sh.setColumnWidth(2, 170); sh.setColumnWidth(3, 190); sh.setColumnWidth(7, 300);
  }
  sh.getRange(1, 1, 1, 7).setFontWeight('bold').setBackground('#f4e7cd');
  return sh;
}
function fnDetails(name) {
  var sh = functionsTab(), last = sh.getLastRow(); if (last < 2) return null;
  var raw = sh.getRange(2, 1, last - 1, 7).getValues(), shown = sh.getRange(2, 1, last - 1, 7).getDisplayValues(), tz = 'Africa/Nairobi';
  /* dates and times are understood however the sheet stores them (a real date, 2026-12-20, 20/12/2026, 7:30 PM, 19:30...) */
  function dateOf(v, d) {
    if (v instanceof Date && !isNaN(v)) return Utilities.formatDate(v, tz, 'yyyy-MM-dd');
    d = String(d || v || '').trim(); var m;
    if ((m = d.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/))) return m[1] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[3]).slice(-2);
    if ((m = d.match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})$/))) return m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2);   // day/month/year
    var p = new Date(d); return isNaN(p) ? '' : Utilities.formatDate(p, tz, 'yyyy-MM-dd');
  }
  function timeOf(v, d) {
    if (v instanceof Date && !isNaN(v)) return Utilities.formatDate(v, tz, 'HH:mm');
    d = String(d || v || '').trim().toLowerCase(); var m = d.match(/^(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm)?/); if (!m) return '';
    var h = +m[1], mi = m[2] || '00'; if (m[3] === 'pm' && h < 12) h += 12; if (m[3] === 'am' && h === 12) h = 0;
    return h > 23 ? '' : ('0' + h).slice(-2) + ':' + mi;
  }
  for (var i = 0; i < raw.length; i++) if (String(raw[i][0]).trim().toLowerCase() === name)
    return { date: dateOf(raw[i][1], shown[i][1]), time: timeOf(raw[i][2], shown[i][2]), venue: clean(shown[i][3], 120), address: clean(shown[i][4], 200), map: /^https:\/\//.test(shown[i][5]) ? String(shown[i][5]).slice(0, 500) : '', group: /^https:\/\/chat\.whatsapp\.com\/[A-Za-z0-9]{10,}/.test(String(shown[i][6]).trim()) ? String(shown[i][6]).trim().slice(0, 120) : '' };
  return null;
}
function yes(v) { return v === true || /^(y|yes|true|1|✓|✔)$/i.test(String(v).trim()); }
function zafafInvited(r) { return yes(r[C.zinv - 1]); }

// Tabs "Barne" and "Mehndi": every guest ticked for that function gets a row (matched by Code) to fill in their numbers.
function fnTab(name) {
  var ss = SpreadsheetApp.getActive(), sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.getRange(1, 1, 1, FN_HEAD.length).setValues([FN_HEAD]).setFontWeight('bold').setBackground(name === 'Barne' ? '#dfe8f6' : '#f4e7cd');
    sh.setFrozenRows(1); sh.setColumnWidth(1, 200);
  }
  if (sh.getLastColumn() < FN_HEAD.length) { sh.getRange(1, 1, 1, FN_HEAD.length).setValues([FN_HEAD]).setFontWeight('bold'); sh.setColumnWidth(F.note, 280); }
  return sh;
}
function fnRowOf(tab, code) {
  var last = tab.getLastRow(); if (last < 2 || !code) return 0;
  var codes = tab.getRange(2, F.code, last - 1, 1).getValues();
  for (var i = 0; i < codes.length; i++) if (String(codes[i][0]) === String(code)) return i + 2;
  return 0;
}
var HOLDING = false;   // true while doGet already holds the script lock
function syncFns() {
  var lock = HOLDING ? null : LockService.getScriptLock();   // one update at a time, so a guest is never added twice
  if (lock) { try { lock.waitLock(20000); } catch (e) { return; } }
  try {
    var sh = guests(), last = sh.getLastRow(); if (last < 2) return;
    var rows = sh.getRange(2, 1, last - 1, HEAD.length).getValues();
    [['Barne', C.binv], ['Mehndi', C.minv]].forEach(function (f) {
      var tab = fnTab(f[0]), keep = {};
      rows.forEach(function (r) { if (String(r[C.name - 1]).trim() && r[C.code - 1] && yes(r[f[1] - 1])) keep[String(r[C.code - 1])] = true; });
      /* remove rows of guests no longer ticked, and any repeated rows (keeps the one with numbers or an answer) */
      var tl = tab.getLastRow(), vals = tl >= 2 ? tab.getRange(2, 1, tl - 1, FN_HEAD.length).getValues() : [], best = {}, drop = [];
      vals.forEach(function (v, i) {
        var c = String(v[F.code - 1]).trim();
        if (!c) { if (!String(v[F.name - 1]).trim()) drop.push(i + 2); return; }
        if (!keep[c]) { drop.push(i + 2); return; }
        var score = (v[F.ans - 1] ? 4 : 0) + ((+v[F.l - 1] || 0) + (+v[F.g - 1] || 0) + (+v[F.c - 1] || 0) ? 2 : 0) + (v[F.note - 1] ? 1 : 0);
        if (best[c] == null) best[c] = { row: i + 2, score: score };
        else if (score > best[c].score) { drop.push(best[c].row); best[c] = { row: i + 2, score: score }; }
        else drop.push(i + 2);
      });
      drop.sort(function (a, b) { return b - a; }).forEach(function (r) { tab.deleteRow(r); });
      rows.forEach(function (r) {
        var name = String(r[C.name - 1]).trim(), code = r[C.code - 1];
        if (!name || !code || !yes(r[f[1] - 1])) return;
        var at = fnRowOf(tab, code);
        if (at) { if (String(tab.getRange(at, F.name).getValue()) !== name) tab.getRange(at, F.name).setValue(name); }
        else tab.appendRow([name, code, 0, 0, 0, '', '', '', '', '', '', '']);
      });
    });
  } finally { if (lock) lock.releaseLock(); }
}
// ticking Barne or Mehndi adds the guest to that tab straight away
function onEdit(e) {
  try {
    var r = e && e.range; if (!r || r.getSheet().getName() !== 'Guests') return;
    if (r.getColumn() <= C.name && r.getLastColumn() >= C.zinv && r.getRow() > 1) { makeLinksQuiet(); syncFns(); }
  } catch (err) {}
}
function makeLinksQuiet() { var sh = guests(), last = sh.getLastRow(); if (last < 2) return; var rows = sh.getRange(2, C.name, last - 1, C.code - C.name + 1).getValues(); if (rows.some(function (r) { return String(r[0]).trim() && !r[C.code - C.name]; })) makeLinks(); }

function guests() {
  var ss = SpreadsheetApp.getActive(), sh = ss.getSheetByName('Guests');
  if (!sh) {
    sh = ss.insertSheet('Guests', 0);
    sh.getRange(1, 1, 1, HEAD.length).setValues([HEAD]).setFontWeight('bold').setBackground('#f4e7cd');
    sh.setFrozenRows(1);
    sh.getRange(2, C.zinv, 299, 3).insertCheckboxes();
    sh.getRange(1, C.phone, 300, 1).setNumberFormat('@');
    sh.setColumnWidth(1, 60); sh.setColumnWidth(2, 60); sh.setColumnWidth(3, 66);
    sh.setColumnWidth(C.name, 200); sh.setColumnWidth(C.link, 260); sh.setColumnWidth(C.send, 120); sh.setColumnWidth(C.note, 260);
    return sh;
  }
  // an older sheet starts with "Name" in column A: move it to the new layout (tick boxes in A, B, C); nothing is lost
  if (String(sh.getRange(1, 1).getValue()).trim() === 'Name') {
    var oldTicks = String(sh.getRange(1, 22).getValue()).trim() === 'Zafaf';   // tick boxes from the earlier version (columns V, W, X)
    sh.insertColumnsBefore(1, 3);
    var last = sh.getLastRow();
    if (last >= 2) {
      if (oldTicks) sh.getRange(2, 1, last - 1, 3).setValues(sh.getRange(2, 25, last - 1, 3).getValues());
      else { var nm = sh.getRange(2, C.name, last - 1, 1).getValues(); sh.getRange(2, 1, last - 1, 3).setValues(nm.map(function (r) { return [!!String(r[0]).trim(), false, false]; })); }   // everyone already listed keeps their Zafaf invitation
    }
    if (oldTicks) sh.deleteColumns(25, 3);
    sh.getRange(1, 1, 1, HEAD.length).setValues([HEAD]).setFontWeight('bold').setBackground('#f4e7cd');
    sh.getRange(2, C.zinv, Math.max(sh.getLastRow(), 300) - 1, 3).insertCheckboxes();
    sh.setColumnWidth(1, 60); sh.setColumnWidth(2, 60); sh.setColumnWidth(3, 66);
    var su = ss.getSheetByName('Summary'); if (su) su.getRange(1, 1).setValue('');   // rebuild the summary for the new layout
  }
  if (sh.getLastColumn() < HEAD.length) sh.getRange(1, 1, 1, HEAD.length).setValues([HEAD]).setFontWeight('bold').setBackground('#f4e7cd');
  return sh;
}

function newCode(used) {
  var chars = 'abcdefghjkmnpqrstuvwxyz23456789', c;
  do { c = ''; for (var i = 0; i < 8; i++) c += chars.charAt(Math.floor(Math.random() * chars.length)); } while (used[c]);
  used[c] = true; return c;
}

function counts(l, g, k) {
  var p = [];
  if (l > 0) p.push(l + (l == 1 ? ' Lady' : ' Ladies'));
  if (g > 0) p.push(g + (g == 1 ? ' Gent' : ' Gents'));
  if (k > 0) p.push(k + (k == 1 ? ' Child' : ' Children'));
  return p.join(', ');
}

function makeLinks() {
  var sh = guests(), last = sh.getLastRow();
  if (last < 2) { SpreadsheetApp.getActive().toast('Add guests first (from row 2).', 'Wedding'); return; }
  var rows = sh.getRange(2, 1, last - 1, HEAD.length).getValues(), used = {}, made = 0;
  rows.forEach(function (r) { if (r[C.code - 1]) used[r[C.code - 1]] = true; });
  rows.forEach(function (r, i) {
    var name = String(r[C.name - 1]).trim(); if (!name) return;
    var code = r[C.code - 1] || newCode(used), link = SITE + '?g=' + code;
    var phone = String(r[C.phone - 1]).replace(/\D/g, '');
    var msg = inviteMsg(r, link);
    var row = i + 2;
    sh.getRange(row, C.isent, 1, 2).insertCheckboxes();   // tick these after you send
    if (sh.getRange(row, C.zinv).getDataValidation() === null) sh.getRange(row, C.zinv, 1, 3).insertCheckboxes();
    sh.getRange(row, C.code).setValue(code);
    sh.getRange(row, C.link).setValue(link);
    if (phone.length >= 8) sh.getRange(row, C.send).setFormula('=HYPERLINK("https://wa.me/' + phone + '?text=' + encodeURIComponent(msg) + '","Send ➜")');
    else sh.getRange(row, C.send).setValue('Add WhatsApp number');
    made++;
  });
  summary(); syncFns();
  SpreadsheetApp.getActive().toast(made + ' invite link(s) ready. Click "Send ➜" for each guest.', 'Wedding');
}

// For every guest who answered "Joyfully accepts", puts a "Send reminder ➜" link in the
// Send reminder column. Click it: the guest's WhatsApp chat opens; attach the reminder picture and press send.
function makeReminders() {
  var sh = guests(), last = sh.getLastRow(), made = 0;
  if (last < 2) return;
  for (var row = 2; row <= last; row++) if (reminderCell(sh, row)) made++;
  summary();
  SpreadsheetApp.getActive().toast(made + ' reminder link(s) ready. Click "Send reminder ➜", attach the picture, send.', 'Wedding');
}

// Fills (or clears) the "Send reminder" link of one guest. Called by the menu and live after every RSVP.
function reminderCell(sh, row) {
  var r = sh.getRange(row, 1, 1, HEAD.length).getValues()[0], cell = sh.getRange(row, C.rem), name = String(r[C.name - 1]).trim();
  var ans = r[C.answer - 1];
  if (!name || (ans !== ANSWERS.yes && ans !== ANSWERS.maybe) || r[C.wrem - 1] === 'No') { cell.setValue(''); return false; }   // every yes/maybe guest, unless they switched reminders off
  var phone = String(r[C.phone - 1]).replace(/\D/g, '');
  if (phone.length < 8) { cell.setValue('Add WhatsApp number'); return false; }
  // picture only: the link just opens this guest's WhatsApp chat (no text). Attach the reminder picture and send.
  cell.setFormula('=HYPERLINK("https://wa.me/' + phone + '","Send reminder ➜")');
  return true;
}

// Asks you to type an update (e.g. "The venue is now ..."), then puts a "Send update ➜" WhatsApp link
// on every guest who has not declined (unless they switched updates off).
function makeUpdates() {
  var ui = SpreadsheetApp.getUi(), res = ui.prompt('Event update', 'Type the update to send to guests:', ui.ButtonSet.OK_CANCEL);
  if (res.getSelectedButton() !== ui.Button.OK) return;
  var text = String(res.getResponseText() || '').trim(); if (!text) return;
  var sh = guests(), last = sh.getLastRow(), made = 0;
  if (last < 2) return;
  var rows = sh.getRange(2, 1, last - 1, HEAD.length).getValues();
  rows.forEach(function (r, i) {
    var cell = sh.getRange(i + 2, C.upd), name = String(r[C.name - 1]).trim(), phone = String(r[C.phone - 1]).replace(/\D/g, '');
    if (!name || r[C.answer - 1] === ANSWERS.no || r[C.wup - 1] === 'No') { cell.setValue(''); return; }   // everyone not declined, unless they switched updates off
    if (phone.length < 8) { cell.setValue('Add WhatsApp number'); return; }
    var msg = 'Hi\nWedding update: ' + text + '\nYour invitation: ' + (r[C.link - 1] || SITE);
    cell.setFormula('=HYPERLINK("https://wa.me/' + phone + '?text=' + encodeURIComponent(msg) + '","Send update ➜")');
    made++;
  });
  SpreadsheetApp.getActive().toast(made + ' update link(s) ready in the "Send update" column.', 'Wedding');
}

// "Summary" tab: every number is a live formula, so it updates by itself the moment a guest answers.
function summary() {
  var ss = SpreadsheetApp.getActive(), sh = ss.getSheetByName('Summary');
  if (sh && sh.getRange(1, 1).getValue() === 'ZAFAF') return lists(sh);
  if (!sh) sh = ss.insertSheet('Summary', 1); else sh.clear();
  var Z = { tick: 'Guests!A2:A', name: 'Guests!D2:D', l: 'Guests!F2:F', g: 'Guests!G2:G', c: 'Guests!H2:H', ans: 'Guests!L2:L', cl: 'Guests!O2:O', cg: 'Guests!P2:P', cc: 'Guests!Q2:Q', ct: 'Guests!R2:R' };
  function fnCol(tab) { var q = "'" + tab + "'!"; return { tick: '', name: q + 'A2:A', l: q + 'C2:C', g: q + 'D2:D', c: q + 'E2:E', ans: q + 'F2:F', cl: q + 'H2:H', cg: q + 'I2:I', cc: q + 'J2:J', ct: q + 'K2:K' }; }
  function col(x) {
    var w = x.tick ? x.tick + '=TRUE,' : '';                        // Zafaf counts only guests ticked for Zafaf
    var cnt = function (cond) { return x.tick ? 'COUNTIFS(' + x.tick + ',TRUE,' + x.name + ',"<>"' + (cond ? ',' + x.ans + ',"' + cond + '"' : '') + ')' : 'COUNTIFS(' + x.name + ',"<>"' + (cond ? ',' + x.ans + ',"' + cond + '"' : '') + ')'; };
    var sum = function (r, cond) { return x.tick ? 'SUMIFS(' + r + ',' + x.tick + ',TRUE' + (cond ? ',' + x.ans + ',"' + cond + '"' : '') + ')' : (cond ? 'SUMIFS(' + r + ',' + x.ans + ',"' + cond + '")' : 'SUM(' + r + ')'); };
    var names = function (cond) { return '=IFERROR(TEXTJOIN(CHAR(10),TRUE,FILTER(' + x.name + '&IF(' + x.ct + '<>""," ("&' + x.ct + '&")",""),' + w + x.name + '<>"",' + x.ans + '="' + cond + '")),"—")'; };
    var notAns = '=IFERROR(TEXTJOIN(CHAR(10),TRUE,FILTER(' + x.name + ',' + w + x.name + '<>"",' + x.ans + '="")),"Everyone has answered")';
    return [
      '="Invited families: "&' + cnt(''),
      '="Invited ladies: "&' + sum(x.l), '="Invited gents: "&' + sum(x.g), '="Invited children: "&' + sum(x.c),
      '="Invited in total: "&(' + sum(x.l) + '+' + sum(x.g) + '+' + sum(x.c) + ')',
      '',
      '="Joyfully accepts: "&' + cnt('Joyfully accepts'), '="Maybe: "&' + cnt('Maybe'), '="Regretfully declines: "&' + cnt('Regretfully declines'),
      '="Not answered yet: "&(' + cnt('') + '-' + cnt('Joyfully accepts') + '-' + cnt('Maybe') + '-' + cnt('Regretfully declines') + ')',
      '',
      '="Coming ladies: "&' + sum(x.cl, 'Joyfully accepts'), '="Coming gents: "&' + sum(x.cg, 'Joyfully accepts'), '="Coming children: "&' + sum(x.cc, 'Joyfully accepts'),
      '="COMING IN TOTAL: "&' + sum(x.ct, 'Joyfully accepts'), '="Maybe coming (people): "&' + sum(x.ct, 'Maybe'),
      '',
      'ACCEPTED (people coming)', names('Joyfully accepts'), 'SAID MAYBE', names('Maybe'), 'DECLINED', names('Regretfully declines'), 'NOT ANSWERED YET', notAns
    ];
  }
  fnTab('Barne'); fnTab('Mehndi');
  var cols = [col(Z), col(fnCol('Barne')), col(fnCol('Mehndi'))], n = cols[0].length;
  sh.getRange(1, 1, 1, 3).setValues([['ZAFAF', 'BARNE', 'MEHNDI']]).setFontWeight('bold').setHorizontalAlignment('center');
  sh.getRange(1, 1).setBackground('#f4e7cd'); sh.getRange(1, 2).setBackground('#dfe8f6'); sh.getRange(1, 3).setBackground('#f1e4c8');
  var vals = []; for (var i = 0; i < n; i++) vals.push([cols[0][i], cols[1][i], cols[2][i]]);
  sh.getRange(2, 1, n, 3).setValues(vals);
  [16, 19, 21, 23, 25].forEach(function (r) { sh.getRange(r, 1, 1, 3).setFontWeight('bold'); });
  sh.getRange(2, 1, n + 1, 3).setVerticalAlignment('top').setWrap(true);
  sh.setColumnWidth(1, 240); sh.setColumnWidth(2, 240); sh.setColumnWidth(3, 240);
  sh.setFrozenRows(1);
  return lists(sh);
}

// Live name lists on the Summary tab (Zafaf): who has not answered, whose invite / reminder is not ticked as sent.
function lists(sh) {
  var T3 = 'ZAFAF: REMINDER NOT SENT YET (yes / maybe)';
  if (sh.getRange('M1').getValue() === T3) return sh;   // already up to date
  sh.getRange('E1:Z200').clear();
  var ok = '((Guests!L2:L="Joyfully accepts")+(Guests!L2:L="Maybe"))*(Guests!W2:W<>"No")*(Guests!U2:U<>TRUE)';
  var L = [
    ['E', 'ZAFAF: NOT ANSWERED YET', ['Name', 'WhatsApp'], '=IFERROR(FILTER(Guests!D2:E,Guests!D2:D<>"",Guests!A2:A=TRUE,Guests!L2:L=""),"Everyone has answered")'],
    ['I', 'INVITE NOT SENT YET', ['Name', 'WhatsApp'], '=IFERROR(FILTER(Guests!D2:E,Guests!D2:D<>"",Guests!T2:T<>TRUE),"All invites sent")'],
    ['M', T3, ['Name', 'WhatsApp', 'Answer'], '=IFERROR(FILTER({Guests!D2:E,Guests!L2:L},' + ok + '),"All reminders sent")']
  ];
  L.forEach(function (l) {
    var col = l[0].charCodeAt(0) - 64;
    sh.getRange(1, col).setValue(l[1]);
    sh.getRange(1, col, 1, l[2].length).setFontWeight('bold').setBackground('#f4e7cd');
    sh.getRange(2, col, 1, l[2].length).setValues([l[2]]).setFontWeight('bold');
    sh.getRange(3, col).setFormula(l[3]);
    sh.setColumnWidth(col, 200); sh.setColumnWidth(col + 1, 130); if (l[2].length > 2) sh.setColumnWidth(col + 2, 150);
  });
  sh.getRange('F:F').setNumberFormat('0'); sh.getRange('J:J').setNumberFormat('0'); sh.getRange('N:N').setNumberFormat('0');
  return sh;
}

// ---------- "Send invites one by one" panel ----------
// Opens a panel on the right. Each click on "Send to next guest" opens WhatsApp for the next guest
// whose "Invite sent?" box is not ticked (message and personal link already typed) and ticks the box.
function inviteMsg(r, link) {
  return 'A new story begins\n' + link;
}
function sendSidebar() {
  var html = '<div style="font:14px Arial;padding:6px">' +
    '<div id="info" style="margin-bottom:12px">Loading…</div>' +
    '<button id="go" style="width:100%;padding:12px;font-size:15px;background:#25D366;color:#fff;border:0;border-radius:6px;cursor:pointer" disabled>Send to next guest ➜</button>' +
    '<button id="skip" style="width:100%;margin-top:8px;padding:8px;border:1px solid #ccc;background:#fff;border-radius:6px;cursor:pointer" disabled>Skip this guest</button>' +
    '<p style="color:#666;font-size:12px;margin-top:14px">WhatsApp opens with the message ready. Press send there, then come back and click again.</p></div>' +
    '<script>var cur=null,after=1;' +
    'function show(g){cur=g;var go=document.getElementById("go"),sk=document.getElementById("skip");' +
    'if(!g){document.getElementById("info").innerHTML="<b>All invites are ticked as sent.</b>";go.disabled=sk.disabled=true;return}' +
    'document.getElementById("info").innerHTML="Next: <b>"+g.name.replace(/</g,"&lt;")+"</b><br>"+g.phone+"<br><span style=color:#666>"+g.left+" still to send</span>";go.disabled=sk.disabled=false}' +
    'function load(){google.script.run.withSuccessHandler(show).nextGuest(after)}' +
    'document.getElementById("go").onclick=function(){if(!cur)return;window.open(cur.url,"_blank");after=1;google.script.run.withSuccessHandler(load).markInviteSent(cur.row)};' +
    'document.getElementById("skip").onclick=function(){if(!cur)return;after=cur.row+1;load()};load();</script>';
  SpreadsheetApp.getUi().showSidebar(HtmlService.createHtmlOutput(html).setTitle('Send invites'));
}
function nextGuest(fromRow) {
  var sh = guests(), last = sh.getLastRow(); if (last < 2) return null;
  var rows = sh.getRange(2, 1, last - 1, HEAD.length).getValues(), left = 0, found = null;
  if (rows.some(function (r) { return String(r[C.name - 1]).trim() && !r[C.code - 1]; })) { makeLinks(); rows = sh.getRange(2, 1, last - 1, HEAD.length).getValues(); }
  rows.forEach(function (r, i) {
    var row = i + 2, name = String(r[C.name - 1]).trim(), phone = String(r[C.phone - 1]).replace(/\D/g, '');
    if (!name || phone.length < 8 || r[C.isent - 1] === true) return;
    left++;
    if (!found && row >= (fromRow || 1)) found = { row: row, name: name, phone: '+' + phone,
      url: 'https://wa.me/' + phone + '?text=' + encodeURIComponent(inviteMsg(r, r[C.link - 1] || SITE + '?g=' + r[C.code - 1])) };
  });
  if (found) found.left = left;
  return found;
}
function markInviteSent(row) { guests().getRange(row, C.isent).insertCheckboxes().setValue(true); }

// ---------- Private phone sending page ----------
// A page only you can open (secret key). It lists guests with big buttons that open the WhatsApp APP directly
// (not the Sheets in-app browser), and ticks "Invite sent?" / "Reminder sent?" for you.
function sendKey() {
  var pr = PropertiesService.getScriptProperties(), k = pr.getProperty('SEND_KEY');
  if (!k) { k = Utilities.getUuid().replace(/-/g, '').slice(0, 20); pr.setProperty('SEND_KEY', k); }
  return k;
}
function sendPageUrl() { var u = ScriptApp.getService().getUrl(); return u ? u + '?action=send&k=' + sendKey() : ''; }
function showSendLink() {
  var u = sendPageUrl(), sh = summary();
  sh.getRange('A28').setValue('Phone sending page (private, do not share):').setFontWeight('bold');
  sh.getRange('A29').setValue(u || 'Deploy the web app first (Deploy > Manage deployments).');
  sh.getRange('A31').setValue('Wedding WhatsApp group (send reminders and updates here):').setFontWeight('bold');
  sh.getRange('A32').setFormula('=HYPERLINK("' + groupLink() + '","Open the wedding group ➜")');
  SpreadsheetApp.getActive().toast('Your private sending page link is on the Summary tab (cell A29).', 'Wedding', 8);
}
function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function sendPage(k) {
  groupLink();
  var sh = guests(), last = sh.getLastRow(), inv = [], rem = [];
  if (last >= 2) sh.getRange(2, 1, last - 1, HEAD.length).getValues().forEach(function (r, i) {
    var row = i + 2, name = String(r[C.name - 1]).trim(), phone = String(r[C.phone - 1]).replace(/\D/g, '');
    if (!name || phone.length < 8) return;
    var link = r[C.link - 1] || (r[C.code - 1] ? SITE + '?g=' + r[C.code - 1] : '');
    if (link) inv.push({ row: row, name: name, phone: phone, done: r[C.isent - 1] === true, text: inviteMsg(r, link) });
    var a = r[C.answer - 1];
    if ((a === ANSWERS.yes || a === ANSWERS.maybe) && r[C.wrem - 1] !== 'No') rem.push({ row: row, name: name, phone: phone, done: r[C.rsent - 1] === true, text: '' });
  });
  function list(arr, kind) {
    arr.sort(function (x, y) { return x.done - y.done; });
    if (!arr.length) return '<p class="m">Nobody here yet.</p>';
    return arr.map(function (g) {
      var q = 'phone=' + g.phone + (g.text ? '&text=' + encodeURIComponent(g.text) : '');
      return '<div class="g' + (g.done ? ' d' : '') + '" id="' + kind + g.row + '"><div><b>' + esc(g.name) + '</b><br><small>+' + g.phone + '</small></div>' +
        (kind === 'r'
          ? '<span class="bs"><a class="b2" target="_blank" rel="noopener" href="https://api.whatsapp.com/send?' + q + '">Chat</a>' +
            '<a class="b" target="_blank" rel="noopener" href="' + SITE + 'share.html?n=' + encodeURIComponent(g.name) + '" onclick="mk(\'r\',' + g.row + ')">' + (g.done ? 'Sent ✓ again' : 'Share picture ➜') + '</a></span>'
          : '<a class="b" target="_blank" rel="noopener" href="https://api.whatsapp.com/send?' + q + '" onclick="mk(\'' + kind + '\',' + g.row + ')">' + (g.done ? 'Sent ✓ again' : 'Send ➜') + '</a>') + '</div>';
    }).join('');
  }
  var html = '<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>' +
    'body{font:16px Arial;margin:0;background:#f7f1e6;color:#3a160f}h2{margin:0;padding:14px 16px;background:#5a0f18;color:#f3e6cf;font-size:18px}' +
    '.t{display:flex}.t button{flex:1;padding:12px;border:0;background:#eadfcb;font-size:15px}.t button.on{background:#fff;font-weight:bold}' +
    '.g{display:flex;justify-content:space-between;align-items:center;padding:12px 16px;border-bottom:1px solid #e3d6bf;background:#fff}.g.d{opacity:.5}' +
    '.b{background:#25D366;color:#fff;text-decoration:none;padding:12px 16px;border-radius:8px;font-weight:bold;white-space:nowrap}.bs{display:flex;gap:8px;align-items:center}.b2{color:#5a0f18;text-decoration:none;padding:12px 10px;border:1px solid #c9b48f;border-radius:8px;white-space:nowrap}.m{padding:16px}.grp{margin:12px 16px;padding:14px;border:1px solid #c9b48f;border-radius:10px;background:#fff;display:flex;flex-direction:column;gap:8px}.grp span{font-size:13px;color:#6b4a2a}' +
    '.n{font-size:13px;padding:10px 16px;color:#6b4a2a}</style></head><body><h2>Send from your phone</h2>' +
    '<div class="t"><button id="ti" class="on" onclick="tab(1)">Invites</button><button id="tr" onclick="tab(0)">Reminders (picture)</button></div>' +
    '<div id="pi"><p class="n">Tap Send ➜, WhatsApp opens with the message ready, press send, come back for the next.</p>' + list(inv, 'i') + '</div>' +
    '<div id="pr" style="display:none">' +
    '<div class="grp"><b>Send to everyone in the wedding group</b><span>Share the picture, choose WhatsApp, then pick the group.</span>' +
    '<div class="bs"><a class="b2" target="_blank" rel="noopener" href="' + GROUP + '">Open group</a><a class="b" target="_blank" rel="noopener" href="' + SITE + 'share.html?n=' + encodeURIComponent('the wedding group') + '">Share picture ➜</a></div></div>' +
    '<p class="n">Or send to one guest at a time:</p>' + list(rem, 'r') + '</div>' +
    '<script>var K=' + JSON.stringify(k) + ';function tab(i){document.getElementById("pi").style.display=i?"":"none";document.getElementById("pr").style.display=i?"none":"";' +
    'document.getElementById("ti").className=i?"on":"";document.getElementById("tr").className=i?"":"on"}' +
    'function mk(kind,row){var e=document.getElementById(kind+row);e.className="g d";var bb=e.querySelector("a.b");if(bb)bb.textContent="Sent ✓ again";google.script.run.webMark(K,kind,row)}</script></body></html>';
  return HtmlService.createHtmlOutput(html).setTitle('Send invites').addMetaTag('viewport', 'width=device-width, initial-scale=1');
}
function webMark(k, kind, row) {
  if (k !== sendKey()) return;
  row = parseInt(row, 10); if (!(row >= 2)) return;
  guests().getRange(row, kind === 'r' ? C.rsent : C.isent).insertCheckboxes().setValue(true);
}

function clean(v, max) {
  var t = String(v || '').replace(/[\r\n]+/g, ' ').trim().slice(0, max || 200);
  return /^[=+\-@]/.test(t) ? "'" + t : t;
}
function reply(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function findRow(sh, code) {
  code = String(code || '').trim(); if (!/^[a-z0-9]{6,12}$/.test(code)) return 0;
  var last = sh.getLastRow(); if (last < 2) return 0;
  var codes = sh.getRange(2, C.code, last - 1, 1).getValues();
  for (var i = 0; i < codes.length; i++) if (String(codes[i][0]) === code) return i + 2;
  return 0;
}
function log(name, headers, row) {
  var ss = SpreadsheetApp.getActive(), sh = ss.getSheetByName(name);
  if (!sh) { sh = ss.insertSheet(name); sh.appendRow(headers); sh.getRange(1, 1, 1, headers.length).setFontWeight('bold'); sh.setFrozenRows(1); }
  sh.appendRow(row);
}

function doGet(e) {
  var p = (e && e.parameter) || {}, sh = guests(), row = findRow(sh, p.g || p.code);
  if (p.action === 'details') return reply({ ok: true, zafaf: fnDetails('zafaf') || {} });   // Zafaf date, time, venue, map from the Functions tab
  if (p.action === 'guest') {
    if (!row) return reply({ ok: false });
    var r = sh.getRange(row, 1, 1, HEAD.length).getValues()[0];
    var out = { ok: true, name: String(r[C.name - 1]), zafaf: zafafInvited(r) };
    if (out.zafaf) { out.ladies = +r[C.ladies - 1] || 0; out.gents = +r[C.gents - 1] || 0; out.children = +r[C.children - 1] || 0; out.answer = String(r[C.answer - 1] || ''); }
    [['barne', 'Barne', C.binv], ['mehndi', 'Mehndi', C.minv]].forEach(function (f) {   // only for guests ticked for that function
      if (!yes(r[f[2] - 1])) return;
      var tab = fnTab(f[1]), at = fnRowOf(tab, r[C.code - 1]); if (!at) { syncFns(); at = fnRowOf(tab, r[C.code - 1]); }
      var t = at ? tab.getRange(at, 1, 1, FN_HEAD.length).getValues()[0] : [];
      var d = fnDetails(f[0]) || {};
      out[f[0]] = { ladies: +t[F.l - 1] || 0, gents: +t[F.g - 1] || 0, children: +t[F.c - 1] || 0, answer: String(t[F.ans - 1] || ''),
        date: d.date || '', time: d.time || '', venue: d.venue || '', address: d.address || '', map: d.map || '', group: d.group || '' };
    });
    return reply(out);
  }
  if (p.action === 'send') return p.k && p.k === sendKey() ? sendPage(p.k) : ContentService.createTextOutput('Not allowed');
  var lock = LockService.getScriptLock(); lock.waitLock(10000); HOLDING = true;
  try {
    summary();
    if (p.action === 'rsvp_open' && (p.fn === 'barne' || p.fn === 'mehndi')) {   // only for guests ticked for that function
      var af = ANSWERS[p.answer]; if (!af || !row) return reply({ ok: false });
      var rg = sh.getRange(row, 1, 1, HEAD.length).getValues()[0]; if (!yes(rg[(p.fn === 'barne' ? C.binv : C.minv) - 1])) return reply({ ok: false });
      var tb = fnTab(p.fn === 'barne' ? 'Barne' : 'Mehndi'), tr = fnRowOf(tb, rg[C.code - 1]); if (!tr) { syncFns(); tr = fnRowOf(tb, rg[C.code - 1]); } if (!tr) return reply({ ok: false });
      var tv = tb.getRange(tr, 1, 1, FN_HEAD.length).getValues()[0];
      var nf = function (v) { return Math.max(0, Math.min(20, parseInt(v, 10) || 0)); };
      var fl = Math.min(nf(p.ladies), +tv[F.l - 1] || 0), fg = Math.min(nf(p.gents), +tv[F.g - 1] || 0), fc = Math.min(nf(p.children), +tv[F.c - 1] || 0);
      if (p.answer === 'no') { fl = fg = fc = 0; }
      tb.getRange(tr, F.ans, 1, 2).setValues([[af, new Date()]]);
      tb.getRange(tr, F.cl, 1, 4).setValues([[fl, fg, fc, fl + fg + fc]]);
      return reply({ ok: true });
    }
    if (p.action === 'rsvp_open') {
      var a = ANSWERS[p.answer], nm = clean(p.name, 80);
      if (!a) return reply({ ok: false });
      var n = function (v) { return Math.max(0, Math.min(20, parseInt(v, 10) || 0)); };
      var cl = n(p.ladies), cg = n(p.gents), cc = n(p.children);
      if (row) {
        var inv = sh.getRange(row, C.ladies, 1, 3).getValues()[0];
        cl = Math.min(cl, +inv[0] || 0); cg = Math.min(cg, +inv[1] || 0); cc = Math.min(cc, +inv[2] || 0);  // never more than invited
        if (p.answer === 'no') { cl = cg = cc = 0; }
        sh.getRange(row, C.answer, 1, 2).setValues([[a, new Date()]]);
        sh.getRange(row, C.cl, 1, 4).setValues([[cl, cg, cc, cl + cg + cc]]);
        reminderCell(sh, row);   // reminder link appears / disappears live
      }
      else log('Other RSVPs', ['Date', 'Name', 'Answer', 'Ladies', 'Gents', 'Children', 'Total'], [new Date(), nm, a, cl, cg, cc, cl + cg + cc]);
      return reply({ ok: true });
    }
    if (p.action === 'prefs') {           // the two switches on the website
      if (row) {
        sh.getRange(row, C.wup, 1, 2).setValues([[p.updates === '1' ? 'Yes' : 'No', p.daybefore === '1' ? 'Yes' : 'No']]);
        reminderCell(sh, row);
      }
      return reply({ ok: true });
    }
    if (p.action === 'note_open' && (p.fn === 'barne' || p.fn === 'mehndi')) {   // Barne / Mehndi notes go to that card's tab
      var tn = clean(p.text, 500); if (!tn || !row) return reply({ ok: false });
      var rn = sh.getRange(row, 1, 1, HEAD.length).getValues()[0]; if (!yes(rn[(p.fn === 'barne' ? C.binv : C.minv) - 1])) return reply({ ok: false });
      var tbn = fnTab(p.fn === 'barne' ? 'Barne' : 'Mehndi'), trn = fnRowOf(tbn, rn[C.code - 1]); if (!trn) { syncFns(); trn = fnRowOf(tbn, rn[C.code - 1]); } if (!trn) return reply({ ok: false });
      tbn.getRange(trn, F.note).setValue(tn);
      return reply({ ok: true });
    }
    if (p.action === 'note_open') {
      var t = clean(p.text, 500); if (!t) return reply({ ok: false });
      if (row) sh.getRange(row, C.note).setValue(t);
      else log('Other notes', ['Date', 'Name', 'Note'], [new Date(), clean(p.name, 80), t]);
      return reply({ ok: true });
    }
    return reply({ ok: true, message: 'Wedding sheet is connected.' });
  } finally { lock.releaseLock(); }
}
