import { useState, useEffect } from 'react'
import { formatMessageTime } from '../lib/utils'
import { getDisplayName } from '../lib/utils'
import { isImageUrl } from '../lib/storage'
import { getReactions, addReaction, removeReaction } from '../lib/reactions'
import { supabase } from '../lib/supabase'
import { X } from 'lucide-react'

const QUICK_REACTIONS = ['👍', '❤️', '😂', '😮', '😢']

/**
 * Message bubble component
 * @param {Object} message - Message object
 * @param {string} currentUserId - Current user ID
 */
export function MessageBubble({ message, currentUserId }) {
  const isSent = message.sender_id === currentUserId
  const [reactions, setReactions] = useState([])
  const [showReactionBar, setShowReactionBar] = useState(false)
  const [imageModalOpen, setImageModalOpen] = useState(false)
  const isImage = isImageUrl(message.content)

  // Determine message status for sent messages
  const getMessageStatus = () => {
    if (!isSent) return null
    // If message is read, show "Seen", otherwise "Sent"
    return message.is_read ? 'Seen' : 'Sent'
  }

  const messageStatus = getMessageStatus()

  // Fetch reactions on mount
  useEffect(() => {
    fetchReactions()

    // Subscribe to realtime changes
    const subscription = supabase
      .channel(`message_reactions:${message.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'message_reactions',
          filter: `message_id=eq.${message.id}`,
        },
        () => {
          fetchReactions()
        }
      )
      .subscribe()

    return () => {
      subscription.unsubscribe()
    }
  }, [message.id])

  const fetchReactions = async () => {
    const data = await getReactions(message.id)
    setReactions(data)
  }

  const handleReactionClick = async (emoji) => {
    if (!currentUserId) return

    // Check if user already reacted with this emoji
    const existingReaction = reactions.find(
      (r) => r.user_id === currentUserId && r.emoji === emoji
    )

    try {
      if (existingReaction) {
        // Remove reaction
        await removeReaction(message.id, currentUserId, emoji)
      } else {
        // Add reaction
        await addReaction(message.id, currentUserId, emoji)
      }
      setShowReactionBar(false)
    } catch (error) {
      console.error('Error toggling reaction:', error)
    }
  }

  // Group reactions by emoji
  const reactionsByEmoji = reactions.reduce((acc, reaction) => {
    if (!acc[reaction.emoji]) {
      acc[reaction.emoji] = []
    }
    acc[reaction.emoji].push(reaction)
    return acc
  }, {})

  const hasUserReacted = (emoji) => {
    return reactions.some((r) => r.user_id === currentUserId && r.emoji === emoji)
  }

  return (
    <>
      <div
        className={`flex flex-col mb-2 group ${
          isSent ? 'items-end' : 'items-start'
        }`}
        onMouseEnter={() => setShowReactionBar(true)}
        onMouseLeave={() => setShowReactionBar(false)}
      >
        {!isSent && message.sender && (
          <div className="text-xs text-gray-500 mb-1 px-2 font-medium">
            {getDisplayName(message.sender)}
          </div>
        )}
        <div className="relative">
          {/* Reaction bar (appears on hover) */}
          {showReactionBar && (
            <div
              className={`absolute ${isSent ? 'right-0' : 'left-0'} -top-10 bg-white border border-gray-200 rounded-full px-2 py-1 shadow-lg flex gap-1 z-10`}
              onMouseEnter={() => setShowReactionBar(true)}
              onMouseLeave={() => setShowReactionBar(false)}
            >
              {QUICK_REACTIONS.map((emoji) => (
                <button
                  key={emoji}
                  onClick={() => handleReactionClick(emoji)}
                  className={`p-1 hover:bg-gray-100 rounded transition-colors ${
                    hasUserReacted(emoji) ? 'bg-blue-50' : ''
                  }`}
                  title={hasUserReacted(emoji) ? 'Remove reaction' : 'Add reaction'}
                >
                  <span className="text-lg">{emoji}</span>
                </button>
              ))}
            </div>
          )}

          <div
            className={`max-w-xs lg:max-w-md px-4 py-2.5 rounded-2xl shadow-sm ${
              isSent
                ? 'bg-green-500 text-white rounded-br-md'
                : 'bg-white text-gray-800 rounded-bl-md border border-gray-200'
            }`}
          >
            {isImage ? (
              <div>
                <img
                  src={message.content}
                  alt="Shared image"
                  className="max-w-full h-auto rounded-lg cursor-pointer"
                  onClick={() => setImageModalOpen(true)}
                  loading="lazy"
                />
              </div>
            ) : (
              <p className="text-sm whitespace-pre-wrap break-words leading-relaxed">
                {message.content}
              </p>
            )}

            {/* Reactions display */}
            {Object.keys(reactionsByEmoji).length > 0 && (
              <div className={`flex flex-wrap gap-1 mt-2 ${isSent ? 'justify-end' : 'justify-start'}`}>
                {Object.entries(reactionsByEmoji).map(([emoji, emojiReactions]) => (
                  <button
                    key={emoji}
                    onClick={() => handleReactionClick(emoji)}
                    className={`px-2 py-0.5 rounded-full text-xs border ${
                      hasUserReacted(emoji)
                        ? isSent
                          ? 'bg-green-600 border-green-400'
                          : 'bg-blue-100 border-blue-300'
                        : isSent
                        ? 'bg-green-600 bg-opacity-80 border-green-400'
                        : 'bg-gray-100 border-gray-300'
                    } ${isSent ? 'text-white' : 'text-gray-700'}`}
                    title={`${emojiReactions.length} ${emojiReactions.length === 1 ? 'reaction' : 'reactions'}`}
                  >
                    <span>{emoji}</span>
                    <span className="ml-1">{emojiReactions.length}</span>
                  </button>
                ))}
              </div>
            )}

            <div className={`flex items-center gap-1.5 mt-1.5 ${isSent ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`text-xs ${
                  isSent ? 'text-green-100' : 'text-gray-500'
                }`}
              >
                {formatMessageTime(message.created_at)}
              </div>
              {messageStatus && (
                <span
                  className={`text-xs ${
                    isSent ? 'text-green-100' : 'text-gray-500'
                  }`}
                >
                  • {messageStatus}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Image modal */}
      {imageModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75"
          onClick={() => setImageModalOpen(false)}
        >
          <div className="relative max-w-4xl max-h-[90vh] p-4">
            <button
              onClick={() => setImageModalOpen(false)}
              className="absolute top-4 right-4 p-2 bg-white rounded-full hover:bg-gray-100"
            >
              <X size={24} />
            </button>
            <img
              src={message.content}
              alt="Full size"
              className="max-w-full max-h-[90vh] rounded-lg"
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        </div>
      )}
    </>
  )
}

