/**
 * Test function - Run this from Apps Script editor to test
 * Tests the per-user monthly tab flow
 */
function testBot() {
  Logger.log("=== STARTING PER-USER TAB TEST ===\n");

  var spreadsheet = SpreadsheetApp.openById(getProperty("SHEET_ID"));
  var now = new Date();
  var workday = getWorkday(now);
  var monthStr = Utilities.formatDate(
    workday,
    Session.getScriptTimeZone(),
    "yyyy-MM",
  );

  // Per-user sheet name
  var testUserName = "Test User";
  var sheetName = testUserName + "-" + monthStr;
  var sheet = getOrCreateSheet(spreadsheet, sheetName);

  Logger.log("Using sheet: " + sheetName);

  // Test 1: First sign-in
  Logger.log("Test 1: First Sign-In");
  var startTime = new Date().getTime();
  var result1 = handleSignIn(sheet, testUserName, workday, now, true);
  Logger.log("Time: " + (new Date().getTime() - startTime) + "ms");
  Logger.log(result1.message);
  Logger.log("Success: " + result1.success);

  Utilities.sleep(1000);

  // Test 2: Try to sign-in again (should fail)
  Logger.log("\nTest 2: Duplicate Sign-In (should fail)");
  startTime = new Date().getTime();
  var result2 = handleSignIn(sheet, testUserName, workday, now, true);
  Logger.log("Time: " + (new Date().getTime() - startTime) + "ms");
  Logger.log(result2.message);
  Logger.log("Success: " + result2.success);

  Utilities.sleep(1000);

  // Test 3: Sign-out
  Logger.log("\nTest 3: Sign-Out");
  startTime = new Date().getTime();
  var result3 = handleSignOut(sheet, testUserName, workday, now, true);
  Logger.log("Time: " + (new Date().getTime() - startTime) + "ms");
  Logger.log(result3.message);
  Logger.log("Success: " + result3.success);

  Utilities.sleep(1000);

  // Test 4: Try to sign-out again (should fail)
  Logger.log("\nTest 4: Duplicate Sign-Out (should fail)");
  startTime = new Date().getTime();
  var result4 = handleSignOut(sheet, testUserName, workday, now, true);
  Logger.log("Time: " + (new Date().getTime() - startTime) + "ms");
  Logger.log(result4.message);
  Logger.log("Success: " + result4.success);

  Utilities.sleep(1000);

  // Test 5: Second sign-in (should work)
  Logger.log("\nTest 5: Second Sign-In (should work)");
  startTime = new Date().getTime();
  var result5 = handleSignIn(sheet, testUserName, workday, now, true);
  Logger.log("Time: " + (new Date().getTime() - startTime) + "ms");
  Logger.log(result5.message);
  Logger.log("Success: " + result5.success);

  Utilities.sleep(1000);

  // Test 6: Second sign-out
  Logger.log("\nTest 6: Second Sign-Out");
  startTime = new Date().getTime();
  var result6 = handleSignOut(sheet, testUserName, workday, now, true);
  Logger.log("Time: " + (new Date().getTime() - startTime) + "ms");
  Logger.log(result6.message);
  Logger.log("Success: " + result6.success);

  // Test 7: Status check
  Logger.log("\nTest 7: Status Check");
  startTime = new Date().getTime();
  var result7 = handleStatus(sheet, testUserName, workday);
  Logger.log("Time: " + (new Date().getTime() - startTime) + "ms");
  Logger.log(result7.message);

  Logger.log("\n=== TEST COMPLETE ===");
  Logger.log("All operations should complete in under 1000ms each");
  Logger.log("Check the sheet tab named: " + sheetName);
}
