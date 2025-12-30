import { useState } from 'react'
import { useConversations } from '../hooks/useConversations'
import { getDisplayName, formatLastSeen, isOnline } from '../lib/utils'
import { formatMessageTime, truncateText } from '../lib/utils'
import { Plus } from 'lucide-react'
import { NewChatModal } from './NewChatModal'

/**
 * Sidebar component showing list of conversations
 * @param {string} currentUserId - Current user ID
 * @param {string} activeUserId - Currently active conversation user ID
 * @param {Function} onSelectUser - Callback when a user is selected
 */
export function ChatSidebar({ currentUserId, activeUserId, onSelectUser }) {
  const { conversations, loading } = useConversations(currentUserId)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const handleNewChat = () => {
    setIsModalOpen(true)
  }

  const handleSelectUserFromModal = (userId, profile) => {
    onSelectUser(userId, profile)
  }

  if (loading) {
    return (
      <div className="w-full md:w-80 bg-white border-r border-gray-200 flex items-center justify-center h-full">
        <div className="text-center text-gray-500">
          <div className="inline-block animate-spin rounded-full h-6 w-6 border-b-2 border-gray-500 mb-2"></div>
          <p className="text-sm">Loading conversations...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full md:w-80 bg-white border-r border-gray-200 flex flex-col h-full">
      {/* Header with title and new chat button */}
      <div className="px-4 py-3 border-b border-gray-200 bg-gray-50">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-800">Chats</h1>
          <button
            onClick={handleNewChat}
            className="p-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors"
            title="New Chat"
          >
            <Plus size={20} />
          </button>
        </div>
      </div>

      {/* Conversations list or empty state */}
      {conversations.length === 0 ? (
        <div className="flex-1 flex items-center justify-center px-4">
          <div className="text-center text-gray-500">
            <p className="text-base font-medium">No chats yet</p>
            <p className="text-sm mt-1 text-gray-400">Start messaging someone to begin chatting</p>
          </div>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto">
          {conversations.map((conv) => {
            const isActive = conv.userId === activeUserId
            const displayName = getDisplayName(conv.profile)

            return (
              <button
                key={conv.userId}
                onClick={() => onSelectUser(conv.userId, conv.profile)}
                className={`w-full px-4 py-3 flex items-center gap-3 hover:bg-gray-50 transition-colors border-b border-gray-100 ${
                  isActive ? 'bg-blue-50 border-l-4 border-l-blue-600' : ''
                }`}
              >
                {/* Avatar */}
                <div className="flex-shrink-0">
                  {conv.profile?.avatar_url ? (
                    <img
                      src={conv.profile.avatar_url}
                      alt={displayName}
                      className="w-12 h-12 rounded-full object-cover border-2 border-gray-200"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-blue-500 flex items-center justify-center text-white font-semibold text-lg border-2 border-gray-200">
                      {displayName.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>

                {/* Conversation info */}
                <div className="flex-1 min-w-0 text-left">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-gray-800 truncate">
                          {displayName}
                        </h3>
                        {conv.profile?.last_seen && (
                          <span className={`inline-block w-2 h-2 rounded-full flex-shrink-0 ${isOnline(conv.profile.last_seen) ? 'bg-green-500' : 'bg-gray-400'}`}></span>
                        )}
                      </div>
                      {conv.profile?.last_seen && (
                        <p className="text-xs text-gray-500 mt-0.5">
                          {formatLastSeen(conv.profile.last_seen)}
                        </p>
                      )}
                    </div>
                    {conv.lastMessage && (
                      <span className="text-xs text-gray-500 ml-2 flex-shrink-0">
                        {formatMessageTime(conv.lastMessage.created_at)}
                      </span>
                    )}
                  </div>
                  {conv.lastMessage && (
                    <p className="text-sm text-gray-600 truncate">
                      {conv.lastMessage.sender_id === currentUserId && 'You: '}
                      {truncateText(conv.lastMessage.content, 30)}
                    </p>
                  )}
                  {conv.unreadCount > 0 && (
                    <div className="flex justify-end mt-1">
                      <span className="bg-blue-600 text-white text-xs font-semibold px-2 py-0.5 rounded-full min-w-[20px] text-center">
                        {conv.unreadCount}
                      </span>
                    </div>
                  )}
                </div>
              </button>
            )
          })}
        </div>
      )}

      {/* New Chat Modal */}
      <NewChatModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        currentUserId={currentUserId}
        onSelectUser={handleSelectUserFromModal}
      />
    </div>
  )
}

