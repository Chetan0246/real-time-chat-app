import { useEffect, useRef } from 'react'
import { supabase } from '../lib/supabase'

/**
 * Hook to update user's last_seen timestamp
 * Updates on mount, focus, visibility change, and interval
 */
export function usePresence(userId) {
  const intervalRef = useRef(null)
  const lastUpdateRef = useRef(0)

  const updateLastSeen = async () => {
    if (!userId) return

    // Throttle updates - don't update more than once per 30 seconds
    const now = Date.now()
    if (now - lastUpdateRef.current < 30000) {
      return
    }

    lastUpdateRef.current = now

    try {
      await supabase
        .from('profiles')
        .update({ last_seen: new Date().toISOString() })
        .eq('id', userId)
    } catch (error) {
      console.error('Error updating last_seen:', error)
    }
  }

  useEffect(() => {
    if (!userId) return

    // Initial update
    updateLastSeen()

    // Update on window focus
    const handleFocus = () => {
      updateLastSeen()
    }

    // Update on visibility change
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        updateLastSeen()
      }
    }

    // Set up interval (every 45 seconds)
    intervalRef.current = setInterval(() => {
      updateLastSeen()
    }, 45000)

    window.addEventListener('focus', handleFocus)
    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
      window.removeEventListener('focus', handleFocus)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [userId])
}

