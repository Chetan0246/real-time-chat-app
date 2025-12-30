import { useState, useRef, useEffect } from 'react'
import EmojiPicker from 'emoji-picker-react'

/**
 * Emoji picker component
 * @param {Function} onEmojiClick - Callback when emoji is selected
 * @param {boolean} isOpen - Whether picker is open
 * @param {Function} onClose - Callback to close picker
 */
export function EmojiPickerButton({ onEmojiClick, isOpen, onClose }) {
  const pickerRef = useRef(null)

  // Close picker on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (pickerRef.current && !pickerRef.current.contains(event.target)) {
        onClose()
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen, onClose])

  const handleEmojiClick = (emojiData) => {
    onEmojiClick(emojiData.emoji)
    onClose()
  }

  return (
    <div className="relative" ref={pickerRef}>
      {isOpen && (
        <div className="absolute bottom-full right-0 mb-2 z-50">
          <EmojiPicker
            onEmojiClick={handleEmojiClick}
            width={350}
            height={400}
            previewConfig={{ showPreview: false }}
            skinTonesDisabled
          />
        </div>
      )}
    </div>
  )
}

