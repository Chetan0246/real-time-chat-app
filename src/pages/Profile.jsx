import { useState, useEffect } from 'react'
import { useAuth } from '../hooks/useAuth'
import { useProfile } from '../hooks/useProfile'
import { updateProfile } from '../lib/profiles'
import { Navbar } from '../components/Navbar'

export function Profile() {
  const { user } = useAuth()
  const { profile, loading: profileLoading, refresh } = useProfile(user?.id)
  const [username, setUsername] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    if (profile) {
      setUsername(profile.username || '')
    }
  }, [profile])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    setSuccess(false)

    if (!user) return

    // Normalize username (lowercase, trim)
    const normalizedUsername = username.trim().toLowerCase() || null

    // Validate username format if provided
    if (normalizedUsername) {
      if (normalizedUsername.length < 3) {
        setError('Username must be at least 3 characters long')
        return
      }
      if (!/^[a-z0-9_]+$/.test(normalizedUsername)) {
        setError('Username can only contain lowercase letters, numbers, and underscores')
        return
      }
    }

    setSaving(true)

    try {
      await updateProfile(user.id, { username: normalizedUsername })
      setSuccess(true)
      refresh()
      setTimeout(() => setSuccess(false), 3000)
    } catch (err) {
      if (err.code === '23505') {
        setError('Username is already taken')
      } else {
        setError(err.message || 'Failed to update profile')
      }
    } finally {
      setSaving(false)
    }
  }

  if (profileLoading) {
    return (
      <>
        <Navbar />
        <div className="flex items-center justify-center min-h-[calc(100vh-64px)]">
          <div className="text-lg text-gray-500">Loading profile...</div>
        </div>
      </>
    )
  }

  const displayName = profile?.username || profile?.display_name || 'Unknown User'

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-50 pt-14">
        <div className="max-w-2xl mx-auto px-4 py-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-8">Profile</h1>

          <div className="bg-white rounded-lg shadow-md p-6 space-y-6">
            {/* Profile Info */}
            <div>
              <h2 className="text-lg font-semibold text-gray-700 mb-4">Profile Information</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Display Name
                  </label>
                  <div className="px-4 py-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800">
                    {profile?.display_name || 'N/A'}
                  </div>
                  <p className="mt-1 text-sm text-gray-500">
                    Display name cannot be changed
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email
                  </label>
                  <div className="px-4 py-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800">
                    {user?.email || 'N/A'}
                  </div>
                </div>

                {profile?.avatar_url && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Avatar
                    </label>
                    <img
                      src={profile.avatar_url}
                      alt={displayName}
                      className="w-24 h-24 rounded-full object-cover"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Username Section */}
            <div className="border-t border-gray-200 pt-6">
              <h2 className="text-lg font-semibold text-gray-700 mb-4">Username</h2>
              <p className="text-sm text-gray-500 mb-4">
                Username is optional. If set, it will be used instead of your display name.
                Username must be unique, lowercase, and contain only letters, numbers, and underscores.
              </p>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-1">
                    Username
                  </label>
                  <input
                    id="username"
                    type="text"
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value)
                      setError(null)
                      setSuccess(false)
                    }}
                    placeholder="Enter username (optional)"
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  {profile?.username && (
                    <p className="mt-1 text-sm text-gray-500">
                      Current username: <span className="font-semibold">{profile.username}</span>
                    </p>
                  )}
                </div>

                {error && (
                  <div className="p-3 bg-red-100 border border-red-400 text-red-700 rounded">
                    {error}
                  </div>
                )}

                {success && (
                  <div className="p-3 bg-green-100 border border-green-400 text-green-700 rounded">
                    Profile updated successfully!
                  </div>
                )}

                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

