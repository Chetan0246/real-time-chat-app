import { useState, useEffect, useRef } from 'react'
import { supabase } from '../lib/supabase'
import { getMessages, markAsRead } from '../lib/messages'

/**
 * Custom hook to manage messages for a conversation with real-time updates
 * @param {string} currentUserId - Current user ID
 * @param {string} otherUserId - Other user ID in the conversation
 * @returns {Object} Messages, loading state, and send function
 */
export function useMessages(currentUserId, otherUserId) {
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const receivedMessageIds = useRef(new Set())
  const subscriptionRef = useRef(null)

  // Fetch initial messages
  useEffect(() => {
    if (!currentUserId || !otherUserId) {
      setLoading(false)
      return
    }

    async function fetchMessages() {
      try {
        setLoading(true)
        setError(null)
        const data = await getMessages(currentUserId, otherUserId)
        setMessages(data)
        // Track received message IDs to prevent duplicates
        receivedMessageIds.current = new Set(data.map((msg) => msg.id))
        
        // Mark messages as read
        const unreadIds = data
          .filter((msg) => msg.receiver_id === currentUserId && !msg.is_read)
          .map((msg) => msg.id)
        if (unreadIds.length > 0) {
          await markAsRead(unreadIds)
        }
      } catch (err) {
        setError(err)
        console.error('Error fetching messages:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchMessages()
  }, [currentUserId, otherUserId])

  // Set up real-time subscription
  useEffect(() => {
    if (!currentUserId || !otherUserId) return

    // Clean up previous subscription
    if (subscriptionRef.current) {
      subscriptionRef.current.unsubscribe()
    }

    // Subscribe to new messages
    subscriptionRef.current = supabase
      .channel(`messages:${currentUserId}:${otherUserId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `receiver_id=eq.${currentUserId}`,
        },
        (payload) => {
          const newMessage = payload.new
          
          // Only process messages for the current conversation
          if (
            newMessage.sender_id === otherUserId &&
            newMessage.receiver_id === currentUserId
          ) {
            // Prevent duplicate messages
            if (!receivedMessageIds.current.has(newMessage.id)) {
              receivedMessageIds.current.add(newMessage.id)
              
              // Fetch sender profile and add to message
              supabase
                .from('profiles')
                .select('*')
                .eq('id', newMessage.sender_id)
                .single()
                .then(({ data: profile }) => {
                  setMessages((prev) => [...prev, { ...newMessage, sender: profile || null }])
                  
                  // Mark as read
                  markAsRead([newMessage.id])
                })
                .catch((err) => {
                  console.error('Error fetching sender profile:', err)
                  // Add message without profile if profile fetch fails
                  setMessages((prev) => [...prev, { ...newMessage, sender: null }])
                  markAsRead([newMessage.id])
                })
            }
          }
        }
      )
      .subscribe()

    // Also listen for messages we send (they might come through realtime)
    const sendSubscription = supabase
      .channel(`sent-messages:${currentUserId}:${otherUserId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `sender_id=eq.${currentUserId}`,
        },
        (payload) => {
          const newMessage = payload.new
          
          // Only process messages for the current conversation
          if (
            newMessage.sender_id === currentUserId &&
            newMessage.receiver_id === otherUserId
          ) {
            // Prevent duplicate messages
            if (!receivedMessageIds.current.has(newMessage.id)) {
              receivedMessageIds.current.add(newMessage.id)
              
              // Fetch sender profile and add to message
              supabase
                .from('profiles')
                .select('*')
                .eq('id', newMessage.sender_id)
                .single()
                .then(({ data: profile }) => {
                  setMessages((prev) => [...prev, { ...newMessage, sender: profile || null }])
                })
                .catch((err) => {
                  console.error('Error fetching sender profile:', err)
                  // Add message without profile if profile fetch fails
                  setMessages((prev) => [...prev, { ...newMessage, sender: null }])
                })
            }
          }
        }
      )
      .subscribe()

    return () => {
      if (subscriptionRef.current) {
        subscriptionRef.current.unsubscribe()
      }
      sendSubscription.unsubscribe()
    }
  }, [currentUserId, otherUserId])

  return {
    messages,
    loading,
    error,
  }
}

