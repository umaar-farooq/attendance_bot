/**
 * Send delayed response to Slack using response_url
 */
function sendDelayedResponse(responseUrl, message, isPublic) {
  if (
    !responseUrl ||
    typeof responseUrl !== "string" ||
    !responseUrl.startsWith("http")
  ) {
    Logger.log("Invalid response URL: " + responseUrl);
    return;
  }

  try {
    UrlFetchApp.fetch(responseUrl, {
      method: "post",
      contentType: "application/json",
      payload: JSON.stringify({
        response_type: isPublic ? "in_channel" : "ephemeral",
        replace_original: true,
        text: message,
      }),
      muteHttpExceptions: true,
    });
  } catch (error) {
    Logger.log("sendDelayedResponse error: " + error.toString());
  }
}
