import { supabase } from './supabase'

/**
 * Get reactions for a message
 * @param {string} messageId - Message ID
 * @returns {Promise<Array>} Array of reactions with user profiles
 */
export async function getReactions(messageId) {
  const { data, error } = await supabase
    .from('message_reactions')
    .select('*')
    .eq('message_id', messageId)
    .order('created_at', { ascending: true })

  if (error) {
    console.error('Error fetching reactions:', error)
    return []
  }

  if (!data || data.length === 0) {
    return []
  }

  // Fetch user profiles separately
  const userIds = [...new Set(data.map(r => r.user_id))]
  const { data: profiles } = await supabase
    .from('profiles')
    .select('id, username, display_name, avatar_url')
    .in('id', userIds)

  // Create profile map
  const profileMap = new Map()
  profiles?.forEach(profile => {
    profileMap.set(profile.id, profile)
  })

  // Attach profiles to reactions
  return data.map(reaction => ({
    ...reaction,
    user: profileMap.get(reaction.user_id)
  }))
}

/**
 * Get reactions for multiple messages
 * @param {string[]} messageIds - Array of message IDs
 * @returns {Promise<Object>} Map of messageId -> reactions array
 */
export async function getReactionsForMessages(messageIds) {
  if (!messageIds || messageIds.length === 0) return {}

  const { data, error } = await supabase
    .from('message_reactions')
    .select('*')
    .in('message_id', messageIds)
    .order('created_at', { ascending: true })

  if (error) {
    console.error('Error fetching reactions:', error)
    return {}
  }

  if (!data || data.length === 0) {
    return {}
  }

  // Fetch user profiles separately
  const userIds = [...new Set(data.map(r => r.user_id))]
  const { data: profiles } = await supabase
    .from('profiles')
    .select('id, username, display_name, avatar_url')
    .in('id', userIds)

  // Create profile map
  const profileMap = new Map()
  profiles?.forEach(profile => {
    profileMap.set(profile.id, profile)
  })

  // Attach profiles and group by message_id
  const reactionsMap = {}
  data.forEach((reaction) => {
    if (!reactionsMap[reaction.message_id]) {
      reactionsMap[reaction.message_id] = []
    }
    reactionsMap[reaction.message_id].push({
      ...reaction,
      user: profileMap.get(reaction.user_id)
    })
  })

  return reactionsMap
}

/**
 * Add a reaction to a message
 * @param {string} messageId - Message ID
 * @param {string} userId - User ID
 * @param {string} emoji - Emoji string
 * @returns {Promise<Object|null>} Created reaction or null
 */
export async function addReaction(messageId, userId, emoji) {
  const { data, error } = await supabase
    .from('message_reactions')
    .insert({
      message_id: messageId,
      user_id: userId,
      emoji: emoji,
    })
    .select('*')
    .single()

  if (error) {
    // If reaction already exists (unique constraint), try to delete it instead
    if (error.code === '23505') {
      await removeReaction(messageId, userId, emoji)
      return null
    }
    console.error('Error adding reaction:', error)
    throw error
  }

  // Fetch user profile
  if (data) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('id, username, display_name, avatar_url')
      .eq('id', userId)
      .single()
    
    if (profile) {
      data.user = profile
    }
  }

  return data
}

/**
 * Remove a reaction from a message
 * @param {string} messageId - Message ID
 * @param {string} userId - User ID
 * @param {string} emoji - Emoji string
 * @returns {Promise<boolean>} Success status
 */
export async function removeReaction(messageId, userId, emoji) {
  const { error } = await supabase
    .from('message_reactions')
    .delete()
    .eq('message_id', messageId)
    .eq('user_id', userId)
    .eq('emoji', emoji)

  if (error) {
    console.error('Error removing reaction:', error)
    return false
  }

  return true
}

