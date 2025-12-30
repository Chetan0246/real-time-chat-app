import { useState, useEffect } from 'react'
import { getProfile } from '../lib/profiles'

/**
 * Custom hook to fetch and manage current user profile
 * @param {string} userId - User ID
 * @returns {Object} Profile data and loading state
 */
export function useProfile(userId) {
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!userId) {
      setLoading(false)
      return
    }

    async function fetchProfile() {
      try {
        setLoading(true)
        setError(null)
        const data = await getProfile(userId)
        setProfile(data)
      } catch (err) {
        setError(err)
        console.error('Error fetching profile:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchProfile()
  }, [userId])

  const refresh = async () => {
    if (!userId) return
    try {
      const data = await getProfile(userId)
      setProfile(data)
    } catch (err) {
      console.error('Error refreshing profile:', err)
    }
  }

  return {
    profile,
    loading,
    error,
    refresh,
  }
}

