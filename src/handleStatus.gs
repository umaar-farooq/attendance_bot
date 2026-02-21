/**
 * Handle status check
 * Columns: 1=Date, 2=SignIn, 3=SignOut, 4=TotalHours, 5=Status
 */
function handleStatus(sheet, name, workday) {
  if (!(workday instanceof Date) || isNaN(workday.getTime()))
    workday = new Date(workday);
  if (isNaN(workday.getTime())) workday = new Date();

  var tz = Session.getScriptTimeZone();
  var dateStr = Utilities.formatDate(workday, tz, "yyyy-MM-dd");
  var rowNum = findUserRow(sheet, workday);

  if (!rowNum) {
    return {
      success: true,
      message: "👉 No attendance record for today (" + dateStr + ")",
      isPublic: false,
    };
  }

  // ONE read for all data
  var rowData = sheet.getRange(rowNum, 2, 1, 4).getValues()[0];

  var signInText = rowData[0]
    ? rowData[0] instanceof Date
      ? Utilities.formatDate(rowData[0], tz, "HH:mm:ss")
      : rowData[0].toString()
    : "";

  var signOutText = rowData[1]
    ? rowData[1] instanceof Date
      ? Utilities.formatDate(rowData[1], tz, "HH:mm:ss")
      : rowData[1].toString()
    : "";

  var totalHours = 0;
  if (rowData[2]) {
    totalHours =
      typeof rowData[2] === "number" ? rowData[2] : parseFloat(rowData[2]);
    if (isNaN(totalHours)) totalHours = 0;
  }

  var status = rowData[3] || "Unknown";
  var signInArray = signInText ? signInText.split("\n") : [];
  var signOutArray = signOutText ? signOutText.split("\n") : [];

  var message = "👉 *Attendance Status for " + dateStr + "*\n\n";
  message += "👤 Name: " + name + "\n";
  message += "🔵 Status: " + status + "\n";
  message +=
    "📝 Sessions: " +
    Math.max(signInArray.length, signOutArray.length) +
    "\n\n";

  for (var i = 0; i < Math.max(signInArray.length, signOutArray.length); i++) {
    message += "*Session " + (i + 1) + ":*\n";
    message +=
      "  👉 In: " + (signInArray[i] ? signInArray[i].trim() : "N/A") + "\n";
    message +=
      "  👈 Out: " + (signOutArray[i] ? signOutArray[i].trim() : "N/A") + "\n";
  }

  message += "\n⏱️ *Total Hours: " + totalHours.toFixed(2) + " hrs*";

  return { success: true, message: message, isPublic: false };
}
