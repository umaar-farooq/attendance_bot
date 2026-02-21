/**
 * Slack POST handler.
 * Validates the request and queues the command for async processing
 * so that Slack gets a 200 OK within its 3-second timeout window.
 */
function doPost(e) {
  try {
    if (!e || !e.parameter) {
      return ContentService.createTextOutput("");
    }

    var params = e.parameter;
    var userId = params.user_id;
    var command = params.command;
    var channelId = params.channel_id;
    var channelName = params.channel_name;

    if (!userId || !command) {
      return ContentService.createTextOutput("");
    }

    // Channel restriction (fast — reads from PropertiesService, no Sheets I/O)
    var allowedChannels = [getProperty("CHANNEL_ID")];

    if (!isChannelAllowed(channelId, channelName, allowedChannels)) {
      return textResponse(
        "❌ This command can only be used in the designated attendance channel.",
      );
    }

    // ---- Queue the task for async processing ----
    var taskId = Utilities.getUuid();
    var taskData = {
      userId: userId,
      userName: params.user_name || userId || "Unknown",
      command: command,
      responseUrl: params.response_url,
    };

    // Store task data in CacheService (fast, ~50ms, expires in 120s)
    CacheService.getScriptCache().put(taskId, JSON.stringify(taskData), 120);

    // Create a one-shot trigger that fires almost immediately
    var trigger = ScriptApp.newTrigger("processTask")
      .timeBased()
      .after(1)
      .create();

    // Map trigger → task so processTask knows which task to run
    PropertiesService.getScriptProperties().setProperty(
      "trigger_" + trigger.getUniqueId(),
      taskId,
    );

    // Return immediately — Slack gets 200 OK well within 3 seconds
    return ContentService.createTextOutput("");
  } catch (error) {
    Logger.log("doPost error: " + error.toString());
    return ContentService.createTextOutput("");
  }
}

/**
 * Async trigger handler — picks up a queued task, processes it,
 * sends the result to Slack via response_url, and cleans up.
 */
function processTask(event) {
  var triggerId;
  var taskId;

  try {
    // 1. Identify and clean up this trigger
    triggerId = event.triggerUid;
    var props = PropertiesService.getScriptProperties();
    taskId = props.getProperty("trigger_" + triggerId);

    // Delete the one-shot trigger so it doesn't pile up
    var triggers = ScriptApp.getProjectTriggers();
    for (var i = 0; i < triggers.length; i++) {
      if (triggers[i].getUniqueId() === triggerId) {
        ScriptApp.deleteTrigger(triggers[i]);
        break;
      }
    }
    props.deleteProperty("trigger_" + triggerId);

    if (!taskId) {
      Logger.log("No task found for trigger: " + triggerId);
      return;
    }

    // 2. Retrieve the cached task data
    var raw = CacheService.getScriptCache().get(taskId);
    if (!raw) {
      Logger.log("Task data expired for: " + taskId);
      return;
    }
    var taskData = JSON.parse(raw);

    // 3. Process the command (Spreadsheet I/O happens here — no time pressure)
    var name = formatName(taskData.userName);
    var result = processCommand(name, taskData.userId, taskData.command);

    // 4. Send the result back to Slack via response_url
    if (taskData.responseUrl && result) {
      sendDelayedResponse(
        taskData.responseUrl,
        result.message,
        result.isPublic || false,
      );
    }
  } catch (error) {
    Logger.log("processTask error: " + error.toString());
  }
}

/**
 * Process command — all heavy spreadsheet operations happen here.
 */
function processCommand(name, userId, command) {
  try {
    var spreadsheet = SpreadsheetApp.openById(getProperty("SHEET_ID"));
    var now = new Date();
    var workday = getWorkday(now);

    if (!(workday instanceof Date) || isNaN(workday.getTime())) {
      workday = new Date();
    }

    var monthStr = Utilities.formatDate(
      workday,
      Session.getScriptTimeZone(),
      "yyyy-MM",
    );
    var sheetName = name + "-" + monthStr;

    // Truncate to 31 chars (Google Sheets limit)
    if (sheetName.length > 31) {
      sheetName = sheetName.substring(0, 31);
    }

    var sheet = spreadsheet.getSheetByName(sheetName);
    if (!sheet) {
      sheet = spreadsheet.insertSheet(sheetName);
      sheet
        .getRange(1, 1, 1, 5)
        .setValues([
          ["Date", "Sign-In Times", "Sign-Out Times", "Total Hours", "Status"],
        ]);
      sheet.getRange(1, 1, 1, 5).setFontWeight("bold");
      sheet.setFrozenRows(1);
      sheet.getRange("A:A").setNumberFormat("yyyy-MM-dd");
      sheet.getRange("D:D").setNumberFormat("0.00");
    }

    if (command == "/sign-in") {
      return handleSignIn(sheet, name, workday, now, true);
    } else if (command == "/sign-out") {
      return handleSignOut(sheet, name, workday, now, true);
    } else if (command == "/attendance-status") {
      return handleStatus(sheet, name, workday);
    } else {
      return {
        success: false,
        message: "⚠️ Unknown command.",
        isPublic: false,
      };
    }
  } catch (error) {
    Logger.log("processCommand error: " + error.toString());
    return {
      success: false,
      message: "❌ Error: " + error.message,
      isPublic: false,
    };
  }
}
