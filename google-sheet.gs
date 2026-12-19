/**
 * Zet elk antwoord van de uitnodiging als rij in de Google Sheet.
 * Plakken in: Sheet > Extensies > Apps Script, daarna implementeren als web-app
 * (uitvoeren als: ik, toegang: iedereen). De /exec-URL gaat in SHEET_URL in index.html.
 *
 * @OnlyCurrentDoc
 */
function doPost(e) {
  const { name = '', coming, count } = e.parameter;
  // Voorloop-tekens eraf, zodat een naam nooit als formule wordt uitgevoerd
  const cleanName = name.replace(/^[=+\-@\s]+/, '').trim().slice(0, 100);
  const people = coming === 'nee' ? 0 : Number(count);
  const ok = cleanName !== '' && ['ja', 'nee'].includes(coming) &&
    Number.isInteger(people) && people <= 6 && (coming === 'nee' || people >= 1);

  if (ok) {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (sheet.getLastRow() === 0) sheet.appendRow(['Tijd', 'Naam', 'Komt', 'Personen']);
    sheet.appendRow([new Date(), cleanName, coming, people]);
  }
  return ContentService.createTextOutput(JSON.stringify({ ok }))
    .setMimeType(ContentService.MimeType.JSON);
}
