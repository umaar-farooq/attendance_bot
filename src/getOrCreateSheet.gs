/**
 * Get or create per-user monthly sheet with proper headers
 * Sheet name format: "UserName-YYYY-MM"
 */
function getOrCreateSheet(spreadsheet, sheetName) {
  if (!spreadsheet) {
    Logger.log("Error: spreadsheet object is undefined in getOrCreateSheet");
    return null;
  }

  // Google Sheets tab names cannot exceed 31 characters
  if (sheetName.length > 31) {
    sheetName = sheetName.substring(0, 31);
  }

  var sheet = spreadsheet.getSheetByName(sheetName);

  if (!sheet) {
    sheet = spreadsheet.insertSheet(sheetName);

    // Set up headers (no User ID column since each tab is per-user)
    var headers = [
      "Date",
      "Sign-In Times",
      "Sign-Out Times",
      "Total Hours",
      "Status",
    ];

    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold");
    sheet.setFrozenRows(1);

    // Format columns
    sheet.getRange("A:A").setNumberFormat("yyyy-MM-dd");
    sheet.getRange("D:D").setNumberFormat("0.00");
  }

  return sheet;
}
