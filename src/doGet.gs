/**
 * GET handler - Use this to test if the web app is reachable
 * Visit your web app URL in a browser to test
 * If you see "Bot is running!", the deployment is working
 */
function doGet(e) {
  return ContentService.createTextOutput(
    JSON.stringify({
      status: "ok",
      message: "Bot is running!",
      timestamp: new Date().toISOString(),
    }),
  ).setMimeType(ContentService.MimeType.JSON);
}
