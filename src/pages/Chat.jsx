import { useState, useEffect } from 'react'
import { Navbar } from '../components/Navbar'
import { ChatSidebar } from '../components/ChatSidebar'
import { ChatWindow } from '../components/ChatWindow'
import { useAuth } from '../hooks/useAuth'
import { useConversations } from '../hooks/useConversations'
import { usePresence } from '../hooks/usePresence'

export function Chat() {
  const { user } = useAuth()
  const [activeUserId, setActiveUserId] = useState(null)
  const [activeUserProfile, setActiveUserProfile] = useState(null)
  const { refresh: refreshConversations } = useConversations(user?.id)

  // Update presence for current user
  usePresence(user?.id)

  const handleSelectUser = (userId, profile) => {
    setActiveUserId(userId)
    setActiveUserProfile(profile)
  }

  const handleBackToSidebar = () => {
    setActiveUserId(null)
    setActiveUserProfile(null)
  }

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      <Navbar />
      <div className="flex flex-1 overflow-hidden mt-14">
        {/* Sidebar - hidden on mobile when chat is active */}
        <div className={`${activeUserId ? 'hidden md:flex' : 'flex'} w-full md:w-80`}>
          <ChatSidebar
            currentUserId={user?.id}
            activeUserId={activeUserId}
            onSelectUser={handleSelectUser}
          />
        </div>

        {/* Chat Window */}
        <div className={`${activeUserId ? 'flex' : 'hidden md:flex'} flex-1`}>
          <ChatWindow
            currentUserId={user?.id}
            otherUserId={activeUserId}
            otherUserProfile={activeUserProfile}
            onBack={handleBackToSidebar}
          />
        </div>
      </div>
    </div>
  )
}

