/**
 * Calculate total hours from multiple sign-in/sign-out pairs
 */
function calculateTotalHours(signInText, signOutText) {
  if (!signInText || !signOutText) {
    return 0;
  }
  
  var signInArray = signInText.split("\n");
  var signOutArray = signOutText.split("\n");
  
  var totalSeconds = 0;
  
  // Calculate time for each complete pair
  var pairs = Math.min(signInArray.length, signOutArray.length);
  
  for (var i = 0; i < pairs; i++) {
    var signInTime = signInArray[i].trim();
    var signOutTime = signOutArray[i].trim();
    
    if (!signInTime || !signOutTime) continue;
    
    // Parse time strings (HH:mm:ss format)
    var signInParts = signInTime.split(":");
    var signOutParts = signOutTime.split(":");
    
    if (signInParts.length >= 2 && signOutParts.length >= 2) {
      // Convert to total seconds from midnight
      var signInSeconds = (parseInt(signInParts[0]) * 3600) + 
                          (parseInt(signInParts[1]) * 60) + 
                          (signInParts[2] ? parseInt(signInParts[2]) : 0);
      
      var signOutSeconds = (parseInt(signOutParts[0]) * 3600) + 
                           (parseInt(signOutParts[1]) * 60) + 
                           (signOutParts[2] ? parseInt(signOutParts[2]) : 0);
      
      // Calculate difference
      var diffSeconds = signOutSeconds - signInSeconds;
      
      // Handle case where sign-out is past midnight (next day)
      if (diffSeconds < 0) {
        diffSeconds += (24 * 3600); // Add 24 hours
      }
      
      totalSeconds += diffSeconds;
    }
  }
  
  // Convert seconds to hours
  return totalSeconds / 3600;
}
