/**
 * Find existing row for date in user's sheet
 * Searches from bottom up since today's row is most likely the last one
 */
function findUserRow(sheet, workday) {
  if (!sheet) return null;

  if (!(workday instanceof Date) || isNaN(workday.getTime())) {
    workday = new Date(workday);
  }
  if (isNaN(workday.getTime())) {
    workday = new Date();
  }

  var dateStr = Utilities.formatDate(
    workday,
    Session.getScriptTimeZone(),
    "yyyy-MM-dd",
  );
  var lastRow = sheet.getLastRow();

  if (lastRow < 2) return null;

  // Get all dates in ONE call
  var data = sheet.getRange(2, 1, lastRow - 1, 1).getValues();

  // Search from bottom up (today's entry is usually the last row)
  for (var i = data.length - 1; i >= 0; i--) {
    var rowDate = data[i][0];
    var rowDateStr;

    if (rowDate instanceof Date && !isNaN(rowDate.getTime())) {
      rowDateStr = Utilities.formatDate(
        rowDate,
        Session.getScriptTimeZone(),
        "yyyy-MM-dd",
      );
    } else {
      rowDateStr = rowDate.toString().trim();
    }

    if (rowDateStr == dateStr) {
      return i + 2;
    }
  }

  return null;
}
