import { useState, useEffect, useRef } from 'react'
import { MessageBubble } from './MessageBubble'
import { useMessages } from '../hooks/useMessages'
import { sendMessage } from '../lib/messages'
import { Send, ArrowLeft, Smile, Image as ImageIcon, X } from 'lucide-react'
import { getDisplayName, formatLastSeen, isOnline } from '../lib/utils'
import { EmojiPickerButton } from './EmojiPicker'
import { uploadImage, isImageUrl, validateImageFile } from '../lib/storage'

/**
 * Chat window component showing the active conversation
 * @param {string} currentUserId - Current user ID
 * @param {string} otherUserId - Other user ID in the conversation
 * @param {Object} otherUserProfile - Other user's profile
 * @param {Function} onBack - Callback to go back to sidebar (mobile)
 */
export function ChatWindow({ currentUserId, otherUserId, otherUserProfile, onBack }) {
  const [messageText, setMessageText] = useState('')
  const [sending, setSending] = useState(false)
  const [showEmojiPicker, setShowEmojiPicker] = useState(false)
  const [imagePreview, setImagePreview] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)
  const fileInputRef = useRef(null)
  const { messages, loading } = useMessages(currentUserId, otherUserId)

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleEmojiClick = (emoji) => {
    if (inputRef.current) {
      const start = inputRef.current.selectionStart || 0
      const end = inputRef.current.selectionEnd || 0
      const text = messageText
      const newText = text.substring(0, start) + emoji + text.substring(end)
      setMessageText(newText)
      // Set cursor position after emoji
      setTimeout(() => {
        inputRef.current?.setSelectionRange(start + emoji.length, start + emoji.length)
        inputRef.current?.focus()
      }, 0)
    } else {
      setMessageText(messageText + emoji)
    }
  }

  const handleImageSelect = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    const validation = validateImageFile(file)
    if (!validation.valid) {
      alert(validation.error)
      return
    }

    // Show preview
    const reader = new FileReader()
    reader.onload = (event) => {
      setImagePreview(event.target.result)
    }
    reader.readAsDataURL(file)
  }

  const handleRemoveImage = () => {
    setImagePreview(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleSendMessage = async (e) => {
    e.preventDefault()
    const hasContent = messageText.trim() || imagePreview
    if (!hasContent || sending || uploading || !currentUserId || !otherUserId) return

    setSending(true)
    setUploading(true)

    try {
      let content = messageText.trim()

      // If image preview exists, upload it first
      if (imagePreview) {
        setUploadProgress(50)
        const file = fileInputRef.current?.files?.[0]
        if (file) {
          const imageUrl = await uploadImage(file, currentUserId)
          content = imageUrl
        }
      }

      if (!content) {
        throw new Error('Message content cannot be empty')
      }

      setUploadProgress(90)
      await sendMessage(currentUserId, otherUserId, content)
      
      // Reset form
      setMessageText('')
      setImagePreview(null)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
      setUploadProgress(0)
    } catch (error) {
      console.error('Error sending message:', error)
      alert(error.message || 'Failed to send message. Please try again.')
    } finally {
      setSending(false)
      setUploading(false)
      setUploadProgress(0)
    }
  }

  if (!otherUserId) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-50">
        <div className="text-center text-gray-500 px-4">
          <p className="text-lg font-medium">Select a conversation to start chatting</p>
          <p className="text-sm mt-2 text-gray-400">Choose a chat from the sidebar</p>
        </div>
      </div>
    )
  }

  const displayName = otherUserProfile ? getDisplayName(otherUserProfile) : 'User'
  const lastSeen = otherUserProfile?.last_seen
  const online = isOnline(lastSeen)

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* Chat header */}
      <div className="bg-white border-b border-gray-200 px-4 py-3 shadow-sm">
        <div className="flex items-center gap-3">
          {/* Back button for mobile */}
          {onBack && (
            <button
              onClick={onBack}
              className="md:hidden p-1 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-full transition-colors"
              title="Back to chats"
            >
              <ArrowLeft size={20} />
            </button>
          )}
          <div className="flex-1 min-w-0">
            <h2 className="text-lg font-semibold text-gray-800 truncate">
              {displayName}
            </h2>
            {lastSeen && (
              <p className="text-xs text-gray-500 mt-0.5">
                <span className={`inline-block w-2 h-2 rounded-full mr-1.5 ${online ? 'bg-green-500' : 'bg-gray-400'}`}></span>
                {formatLastSeen(lastSeen)}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto px-4 py-4 bg-gray-50">
        {loading && messages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center text-gray-500">
              <div className="inline-block animate-spin rounded-full h-6 w-6 border-b-2 border-gray-500 mb-2"></div>
              <p className="text-sm">Loading messages...</p>
            </div>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center text-gray-500 px-4">
              <p className="text-base font-medium">Start a conversation</p>
              <p className="text-sm mt-1 text-gray-400">Send a message to begin chatting</p>
            </div>
          </div>
        ) : (
          <div className="space-y-1">
            {messages.map((message) => (
              <MessageBubble
                key={message.id}
                message={message}
                currentUserId={currentUserId}
              />
            ))}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Image preview */}
      {imagePreview && (
        <div className="bg-white border-t border-gray-200 px-4 py-3">
          <div className="relative inline-block">
            <img
              src={imagePreview}
              alt="Preview"
              className="max-w-xs max-h-48 rounded-lg object-cover"
            />
            <button
              onClick={handleRemoveImage}
              className="absolute top-2 right-2 p-1 bg-black bg-opacity-50 text-white rounded-full hover:bg-opacity-70"
              title="Remove image"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Upload progress */}
      {uploading && uploadProgress > 0 && (
        <div className="bg-white border-t border-gray-200 px-4 py-2">
          <div className="w-full bg-gray-200 rounded-full h-1.5">
            <div
              className="bg-blue-600 h-1.5 rounded-full transition-all duration-300"
              style={{ width: `${uploadProgress}%` }}
            ></div>
          </div>
          <p className="text-xs text-gray-500 mt-1">Uploading...</p>
        </div>
      )}

      {/* Message input bar */}
      <form onSubmit={handleSendMessage} className="bg-white border-t border-gray-200 px-4 py-3 shadow-lg">
        <div className="flex items-center gap-2">
          {/* Emoji picker button */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowEmojiPicker(!showEmojiPicker)}
              className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-full transition-colors"
              title="Add emoji"
            >
              <Smile size={20} />
            </button>
            <EmojiPickerButton
              onEmojiClick={handleEmojiClick}
              isOpen={showEmojiPicker}
              onClose={() => setShowEmojiPicker(false)}
            />
          </div>

          {/* Image upload button */}
          <label className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-full transition-colors cursor-pointer">
            <ImageIcon size={20} />
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/webp"
              onChange={handleImageSelect}
              className="hidden"
            />
          </label>

          <input
            ref={inputRef}
            type="text"
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 px-4 py-2.5 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50"
            disabled={uploading}
          />
          <button
            type="submit"
            disabled={(!messageText.trim() && !imagePreview) || sending || uploading}
            className="p-3 bg-blue-600 text-white rounded-full hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-md"
            title="Send message"
          >
            <Send size={20} />
          </button>
        </div>
      </form>
    </div>
  )
}

