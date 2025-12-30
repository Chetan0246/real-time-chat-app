import { useState, useEffect } from 'react'
import { getConversations } from '../lib/messages'

/**
 * Custom hook to fetch and manage conversation list
 * @param {string} userId - Current user ID
 * @returns {Object} Conversations, loading state, and refresh function
 */
export function useConversations(userId) {
  const [conversations, setConversations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchConversations = async () => {
    if (!userId) {
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)
      const data = await getConversations(userId)
      setConversations(data)
    } catch (err) {
      setError(err)
      console.error('Error fetching conversations:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchConversations()
  }, [userId])

  return {
    conversations,
    loading,
    error,
    refresh: fetchConversations,
  }
}

