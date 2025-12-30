/**
 * Format a date to a readable time string
 * @param {string|Date} date - Date to format
 * @returns {string} Formatted time string (e.g., "2:30 PM" or "Yesterday 2:30 PM" or "12/25/23")
 */
export function formatMessageTime(date) {
  const messageDate = new Date(date)
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const messageDay = new Date(messageDate.getFullYear(), messageDate.getMonth(), messageDate.getDate())
  
  const diffTime = today - messageDay
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24))
  
  const timeStr = messageDate.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  })
  
  if (diffDays === 0) {
    return timeStr
  } else if (diffDays === 1) {
    return `Yesterday ${timeStr}`
  } else if (diffDays < 7) {
    return messageDate.toLocaleDateString('en-US', { weekday: 'short' }) + ' ' + timeStr
  } else {
    return messageDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: messageDate.getFullYear() !== now.getFullYear() ? 'numeric' : undefined })
  }
}

/**
 * Truncate text to a specified length
 * @param {string} text - Text to truncate
 * @param {number} maxLength - Maximum length
 * @returns {string} Truncated text
 */
export function truncateText(text, maxLength = 50) {
  if (!text) return ''
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength) + '...'
}

/**
 * Get display name or username from profile
 * @param {Object} profile - Profile object
 * @returns {string} Display name or username
 */
export function getDisplayName(profile) {
  if (!profile) return 'Unknown User'
  return profile.username || profile.display_name || 'Unknown User'
}

/**
 * Format last seen timestamp to show online status or "last seen X ago"
 * @param {string|Date} lastSeen - Last seen timestamp
 * @returns {string} "Online" or "Last seen X minutes/hours ago"
 */
export function formatLastSeen(lastSeen) {
  if (!lastSeen) return 'Offline'

  const lastSeenDate = new Date(lastSeen)
  const now = new Date()
  const diffSeconds = Math.floor((now - lastSeenDate) / 1000)

  // If last seen within 60 seconds, show "Online"
  if (diffSeconds < 60) {
    return 'Online'
  }

  // Format as "Last seen X ago"
  const diffMinutes = Math.floor(diffSeconds / 60)
  if (diffMinutes < 60) {
    return `Last seen ${diffMinutes} ${diffMinutes === 1 ? 'minute' : 'minutes'} ago`
  }

  const diffHours = Math.floor(diffMinutes / 60)
  if (diffHours < 24) {
    return `Last seen ${diffHours} ${diffHours === 1 ? 'hour' : 'hours'} ago`
  }

  const diffDays = Math.floor(diffHours / 24)
  if (diffDays < 7) {
    return `Last seen ${diffDays} ${diffDays === 1 ? 'day' : 'days'} ago`
  }

  // For older dates, show the date
  return `Last seen ${lastSeenDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`
}

/**
 * Check if user is online (last seen within 60 seconds)
 * @param {string|Date} lastSeen - Last seen timestamp
 * @returns {boolean} True if online
 */
export function isOnline(lastSeen) {
  if (!lastSeen) return false
  const lastSeenDate = new Date(lastSeen)
  const now = new Date()
  const diffSeconds = Math.floor((now - lastSeenDate) / 1000)
  return diffSeconds < 60
}

