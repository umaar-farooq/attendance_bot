/**
 * Create text response (private - only visible to user)
 */
function textResponse(message) {
  return ContentService
    .createTextOutput(JSON.stringify({
      "response_type": "ephemeral",
      "text": message
    }))
    .setMimeType(ContentService.MimeType.JSON);
}
