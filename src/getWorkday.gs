/**
 * Calculate workday based on 3AM boundary
 * Time before 3AM belongs to previous day
 */
function getWorkday(datetime) {
  var workday;

  // Ensure we have a valid Date object
  if (datetime instanceof Date && !isNaN(datetime.getTime())) {
    workday = new Date(datetime);
  } else if (datetime) {
    workday = new Date(datetime);
  } else {
    workday = new Date(); // Fallback to now
  }

  // Final fallback for "Invalid Date"
  if (isNaN(workday.getTime())) {
    workday = new Date();
  }

  // If current time is before 3AM, consider it part of previous day
  // Use try-catch to be extra safe
  try {
    if (workday.getHours() < 3) {
      workday.setDate(workday.getDate() - 1);
    }
  } catch (e) {
    Logger.log("Error adjusting date in getWorkday: " + e.toString());
  }

  return workday;
}
