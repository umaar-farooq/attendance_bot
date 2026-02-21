/**
 * Handle sign-in with enforcement (must sign-out before next sign-in)
 * Columns: 1=Date, 2=SignIn, 3=SignOut, 4=TotalHours, 5=Status
 */
function handleSignIn(sheet, name, workday, now, isPublic) {
  if (!(workday instanceof Date) || isNaN(workday.getTime()))
    workday = new Date(workday);
  if (!(now instanceof Date) || isNaN(now.getTime())) now = new Date();

  var tz = Session.getScriptTimeZone();
  var dateStr = Utilities.formatDate(workday, tz, "yyyy-MM-dd");
  var timeStr = Utilities.formatDate(now, tz, "HH:mm:ss");
  var rowNum = findUserRow(sheet, workday);
  var sessions = 1;

  if (rowNum) {
    // Get Sign-In and Sign-Out in ONE read
    var values = sheet.getRange(rowNum, 2, 1, 2).getValues()[0];

    var signInText = values[0]
      ? values[0] instanceof Date
        ? Utilities.formatDate(values[0], tz, "HH:mm:ss")
        : values[0].toString().trim()
      : "";

    var signOutText = values[1]
      ? values[1] instanceof Date
        ? Utilities.formatDate(values[1], tz, "HH:mm:ss")
        : values[1].toString().trim()
      : "";

    var signInCount = signInText ? signInText.split("\n").length : 0;
    var signOutCount = signOutText ? signOutText.split("\n").length : 0;

    if (signInCount > signOutCount) {
      return {
        success: false,
        message:
          "❌ You are already signed in! Please use `/sign-out` before signing in again.",
        isPublic: false,
      };
    }

    var newSignInText = signInText ? signInText + "\n" + timeStr : timeStr;
    sessions = newSignInText.split("\n").length;

    // ONE batch write: sign-in time + status
    sheet
      .getRange(rowNum, 2)
      .setNumberFormat("@STRING@")
      .setValue("'" + newSignInText);
    sheet.getRange(rowNum, 5).setValue("Signed In");
  } else {
    // New row - single appendRow call
    sheet.appendRow([dateStr, "'" + timeStr, "", 0, "Signed In"]);
    var lastRow = sheet.getLastRow();
    sheet.getRange(lastRow, 2, 1, 2).setNumberFormat("@STRING@");
  }

  return {
    success: true,
    message:
      "👉 *" +
      name +
      "* has signed in at " +
      timeStr +
      (sessions > 1 ? " (Session #" + sessions + ")" : ""),
    isPublic: isPublic,
  };
}
