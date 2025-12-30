import { supabase } from './supabase'

/**
 * Get profile by user ID
 * @param {string} userId - User ID
 * @returns {Promise<Object|null>} Profile object or null
 */
export async function getProfile(userId) {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single()

  if (error) {
    console.error('Error fetching profile:', error)
    return null
  }

  return data
}

/**
 * Get multiple profiles by user IDs
 * @param {string[]} userIds - Array of user IDs
 * @returns {Promise<Object[]>} Array of profile objects
 */
export async function getProfiles(userIds) {
  if (!userIds || userIds.length === 0) return []

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .in('id', userIds)

  if (error) {
    console.error('Error fetching profiles:', error)
    return []
  }

  return data || []
}

/**
 * Update profile
 * @param {string} userId - User ID
 * @param {Object} updates - Profile updates (username, display_name, avatar_url)
 * @returns {Promise<Object|null>} Updated profile or null
 */
export async function updateProfile(userId, updates) {
  // If username is provided, convert to lowercase and trim
  if (updates.username !== undefined) {
    updates.username = updates.username?.trim().toLowerCase() || null
  }

  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', userId)
    .select()
    .single()

  if (error) {
    console.error('Error updating profile:', error)
    throw error
  }

  return data
}

/**
 * Create profile (fallback if trigger doesn't work)
 * @param {string} userId - User ID
 * @param {string} displayName - Display name
 * @param {string} avatarUrl - Avatar URL (optional)
 * @returns {Promise<Object|null>} Created profile or null
 */
export async function createProfile(userId, displayName, avatarUrl = null) {
  const { data, error } = await supabase
    .from('profiles')
    .insert({
      id: userId,
      display_name: displayName,
      avatar_url: avatarUrl,
    })
    .select()
    .single()

  if (error) {
    // If profile already exists, that's fine
    if (error.code === '23505') {
      return getProfile(userId)
    }
    console.error('Error creating profile:', error)
    return null
  }

  return data
}

/**
 * Update last_seen timestamp for a user
 * @param {string} userId - User ID
 * @returns {Promise<boolean>} Success status
 */
export async function updateLastSeen(userId) {
  if (!userId) return false

  const { error } = await supabase
    .from('profiles')
    .update({ last_seen: new Date().toISOString() })
    .eq('id', userId)

  if (error) {
    console.error('Error updating last_seen:', error)
    return false
  }

  return true
}

