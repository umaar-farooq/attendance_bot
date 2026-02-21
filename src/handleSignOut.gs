/**
 * Handle sign-out with validation
 * Columns: 1=Date, 2=SignIn, 3=SignOut, 4=TotalHours, 5=Status
 */
function handleSignOut(sheet, name, workday, now, isPublic) {
  if (!(workday instanceof Date) || isNaN(workday.getTime()))
    workday = new Date(workday);
  if (!(now instanceof Date) || isNaN(now.getTime())) now = new Date();

  var tz = Session.getScriptTimeZone();
  var timeStr = Utilities.formatDate(now, tz, "HH:mm:ss");
  var rowNum = findUserRow(sheet, workday);

  if (!rowNum) {
    return {
      success: false,
      message: "❌ No sign-in found for today. Please use `/sign-in` first.",
      isPublic: false,
    };
  }

  // ONE read for sign-in and sign-out columns
  var rowData = sheet.getRange(rowNum, 2, 1, 2).getValues()[0];

  var signInText = rowData[0]
    ? rowData[0] instanceof Date
      ? Utilities.formatDate(rowData[0], tz, "HH:mm:ss")
      : rowData[0].toString().trim()
    : "";

  var signOutText = rowData[1]
    ? rowData[1] instanceof Date
      ? Utilities.formatDate(rowData[1], tz, "HH:mm:ss")
      : rowData[1].toString().trim()
    : "";

  var signInCount = signInText ? signInText.split("\n").length : 0;
  var signOutCount = signOutText ? signOutText.split("\n").length : 0;

  if (signInCount <= signOutCount) {
    return {
      success: false,
      message:
        "❌ You are not currently signed in! Please use `/sign-in` first.",
      isPublic: false,
    };
  }

  var newSignOutText = signOutText ? signOutText + "\n" + timeStr : timeStr;
  var totalHours = calculateTotalHours(signInText, newSignOutText);
  var newSignOutCount = newSignOutText.split("\n").length;
  var status = signInCount == newSignOutCount ? "Signed Out" : "Signed In";

  // ONE batch write: sign-out + total hours + status
  sheet.getRange(rowNum, 3).setNumberFormat("@STRING@");
  sheet
    .getRange(rowNum, 3, 1, 3)
    .setValues([["'" + newSignOutText, totalHours, status]]);

  return {
    success: true,
    message:
      "👉 *" +
      name +
      "* has signed out at " +
      timeStr +
      " (Session #" +
      newSignOutCount +
      ")\n⏱️ Total: " +
      totalHours.toFixed(2) +
      " hrs",
    isPublic: isPublic,
  };
}
