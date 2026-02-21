function getProperty(key) {
  return PropertiesService.getScriptProperties().getProperty(key);
}

/**
 * Format a Slack username into a proper display name.
 * e.g., "abc.cde" → "Abc Cde", "john.doe" → "John Doe"
 * Handles dots, underscores, and hyphens as separators.
 */
function formatName(name) {
  if (!name) return "Unknown";

  return name
    .replace(/[._-]/g, " ")
    .replace(/\b\w/g, function (char) {
      return char.toUpperCase();
    })
    .trim();
}
