/**
 * Check if command is being used in allowed channel
 */
function isChannelAllowed(channelId, channelName, allowedChannels) {
  if (!allowedChannels || allowedChannels.length === 0) {
    return true; // If no restrictions, allow all channels
  }
  
  for (var i = 0; i < allowedChannels.length; i++) {
    var allowed = allowedChannels[i];
    
    // Check channel ID (case-sensitive) or channel name (case-insensitive)
    if (channelId === allowed || 
        (channelName && channelName.toLowerCase() === allowed.toLowerCase())) {
      return true;
    }
  }
  
  return false;
}
