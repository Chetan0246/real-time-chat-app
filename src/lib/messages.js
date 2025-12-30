import { supabase } from './supabase'

/**
 * Get list of conversations for a user
 * Returns distinct users the current user has messaged with
 * @param {string} userId - Current user ID
 * @returns {Promise<Array>} Array of conversation objects with other user info and last message
 */
export async function getConversations(userId) {
  // Get all messages where user is sender or receiver
  const { data: messages, error } = await supabase
    .from('messages')
    .select('*')
    .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching conversations:', error)
    return []
  }

  if (!messages || messages.length === 0) {
    return []
  }

  // Fetch all unique user profiles (senders and receivers)
  const userIds = new Set()
  messages.forEach(msg => {
    if (msg.sender_id !== userId) userIds.add(msg.sender_id)
    if (msg.receiver_id !== userId) userIds.add(msg.receiver_id)
  })

  const { data: profiles } = await supabase
    .from('profiles')
    .select('*')
    .in('id', Array.from(userIds))

  // Create a map of profiles by id
  const profileMap = new Map()
  profiles?.forEach(profile => {
    profileMap.set(profile.id, profile)
  })

  // Attach profiles to messages
  const messagesWithProfiles = messages.map(message => ({
    ...message,
    sender: profileMap.get(message.sender_id),
    receiver: profileMap.get(message.receiver_id)
  }))

  // Group by conversation partner and get latest message
  const conversationMap = new Map()

  messagesWithProfiles.forEach((message) => {
    const otherUserId = message.sender_id === userId ? message.receiver_id : message.sender_id
    const otherUser = message.sender_id === userId ? message.receiver : message.sender

    if (!conversationMap.has(otherUserId)) {
      conversationMap.set(otherUserId, {
        userId: otherUserId,
        profile: otherUser,
        lastMessage: message,
        unreadCount: 0,
      })
    } else {
      const conv = conversationMap.get(otherUserId)
      // Update unread count if message is unread and user is receiver
      if (!message.is_read && message.receiver_id === userId) {
        conv.unreadCount++
      }
    }
  })

  // Convert map to array
  const conversations = Array.from(conversationMap.values())
  
  // Count unread messages per conversation
  for (const conv of conversations) {
    const { count } = await supabase
      .from('messages')
      .select('*', { count: 'exact', head: true })
      .eq('sender_id', conv.userId)
      .eq('receiver_id', userId)
      .eq('is_read', false)
    
    conv.unreadCount = count || 0
  }

  return conversations.sort((a, b) => {
    const timeA = new Date(a.lastMessage.created_at).getTime()
    const timeB = new Date(b.lastMessage.created_at).getTime()
    return timeB - timeA
  })
}

/**
 * Get messages between two users
 * @param {string} userId1 - First user ID
 * @param {string} userId2 - Second user ID
 * @returns {Promise<Array>} Array of messages ordered by created_at
 */
export async function getMessages(userId1, userId2) {
  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .or(`and(sender_id.eq.${userId1},receiver_id.eq.${userId2}),and(sender_id.eq.${userId2},receiver_id.eq.${userId1})`)
    .order('created_at', { ascending: true })

  if (error) {
    console.error('Error fetching messages:', error)
    return []
  }

  if (!data || data.length === 0) {
    return []
  }

  // Fetch all unique sender profiles
  const senderIds = [...new Set(data.map(msg => msg.sender_id))]
  const { data: profiles } = await supabase
    .from('profiles')
    .select('*')
    .in('id', senderIds)

  // Create a map of profiles by id
  const profileMap = new Map()
  profiles?.forEach(profile => {
    profileMap.set(profile.id, profile)
  })

  // Attach sender profile to each message
  return data.map(message => ({
    ...message,
    sender: profileMap.get(message.sender_id)
  }))
}

/**
 * Send a message
 * @param {string} senderId - Sender user ID
 * @param {string} receiverId - Receiver user ID
 * @param {string} content - Message content (text or image URL)
 * @returns {Promise<Object|null>} Created message or null
 */
export async function sendMessage(senderId, receiverId, content) {
  if (!content || !content.trim()) {
    throw new Error('Message content cannot be empty')
  }

  const { data, error } = await supabase
    .from('messages')
    .insert({
      sender_id: senderId,
      receiver_id: receiverId,
      content: content.trim(),
    })
    .select('*')
    .single()

  if (error) {
    console.error('Error sending message:', error)
    throw error
  }

  // Fetch sender profile separately
  if (data) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', senderId)
      .single()
    
    if (profile) {
      data.sender = profile
    }
  }

  return data
}

/**
 * Mark messages as read
 * @param {string[]} messageIds - Array of message IDs to mark as read
 * @returns {Promise<boolean>} Success status
 */
export async function markAsRead(messageIds) {
  if (!messageIds || messageIds.length === 0) return true

  const { error } = await supabase
    .from('messages')
    .update({ is_read: true })
    .in('id', messageIds)

  if (error) {
    console.error('Error marking messages as read:', error)
    return false
  }

  return true
}

