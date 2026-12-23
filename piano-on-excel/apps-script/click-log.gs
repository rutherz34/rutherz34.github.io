/*
 * Piano on Excel click log — Google Apps Script Web App
 *
 * Receives one POST for every click on a Download button or a "Build it!"
 * button of the website (see the click listener in assets/js/main.js) and
 * inserts it as a row directly under the header of the "Click Log" sheet, so
 * the newest click is always on top. The "Counts" sheet counts the clicks.
 *
 * Setup:
 *   1. Create a new Google Sheet to hold the log.
 *   2. Extensions > Apps Script, delete the default code, paste this file.
 *   3. Run setupCounts once (function dropdown > Run) and allow access.
 *   4. Deploy > New deployment > type "Web app".
 *      - Execute as: Me
 *      - Who has access: Anyone
 *   5. Copy the deployment's /exec URL into CLICK_LOG_ENDPOINT at the top of
 *      assets/js/main.js.
 *
 * Note: the site posts with mode: 'no-cors', so the browser can't read the
 * response. After changing this script, use Deploy > Manage deployments >
 * edit > New version, or the /exec URL keeps running the old code.
 */

const LOG_SHEET_NAME = 'Click Log';
const COUNTS_SHEET_NAME = 'Counts';
const HEADERS = ['timestamp', 'event', 'label', 'page', 'href'];

function doPost(e) {
    const sheet = getOrCreateSheet();
    const data = JSON.parse(e.postData.contents);

    const row = [
        data.clickedAt || new Date().toISOString(),
        data.event || '',
        data.label || '',
        data.page || '',
        data.href || ''
    ];

    // Insert right after the header row, so the sheet stays latest-first.
    sheet.insertRowBefore(2);
    sheet.getRange(2, 1, 1, row.length).setValues([row]);

    return ContentService.createTextOutput('OK');
}

// Builds the Counts sheet once. Both tables are formulas, so they update by
// themselves as rows are added to the Click Log.
function setupCounts() {
    getOrCreateSheet();
    const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = spreadsheet.getSheetByName(COUNTS_SHEET_NAME);
    if (!sheet) sheet = spreadsheet.insertSheet(COUNTS_SHEET_NAME);
    sheet.clear();

    const log = "'" + LOG_SHEET_NAME + "'";
    sheet.getRange('A1:B1').setValues([['Event', 'Clicks']]);
    sheet.getRange('A2:A5').setValues([['download_zip'], ['download_csv'], ['download_doc'], ['build_it']]);
    sheet.getRange('B2:B5').setFormulas([2, 3, 4, 5].map(r => ['=COUNTIF(' + log + '!B:B, A' + r + ')']));
    sheet.getRange('A6:B6').setFormulas([['Total', '=SUM(B2:B5)']]);

    sheet.getRange('D1').setValue('Clicks by button');
    sheet.getRange('D2').setFormula(
        '=IFERROR(QUERY(' + log + '!B2:D, "select B, C, D, count(B) where B is not null ' +
        'group by B, C, D order by count(B) desc label B \'Event\', C \'Button\', D \'Page\', count(B) \'Clicks\'", 0), "")'
    );

    sheet.getRange('A1:B1').setFontWeight('bold');
    sheet.getRange('A6:B6').setFontWeight('bold');
    sheet.getRange('D1').setFontWeight('bold');
    sheet.autoResizeColumns(1, 7);
}

// Manual test helper — run this from the editor's function dropdown instead
// of doPost directly (the editor calls it with no argument, so e is undefined).
function testDoPost() {
    doPost({
        postData: {
            contents: JSON.stringify({
                clickedAt: new Date().toISOString(),
                event: 'download_zip',
                label: 'Download (header)',
                page: '/index.html',
                href: 'assets/downloads/Piano-on-Excel.zip'
            })
        }
    });
}

function getOrCreateSheet() {
    const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = spreadsheet.getSheetByName(LOG_SHEET_NAME);
    if (!sheet) {
        sheet = spreadsheet.insertSheet(LOG_SHEET_NAME);
        sheet.appendRow(HEADERS);
    }
    return sheet;
}
