import { supabase } from './supabase'

const BUCKET_NAME = 'chat-images'
const MAX_FILE_SIZE = 1024 * 1024 // 1 MB
const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']

/**
 * Check if file is valid for upload
 * @param {File} file - File to check
 * @returns {Object} { valid: boolean, error?: string }
 */
export function validateImageFile(file) {
  if (!file) {
    return { valid: false, error: 'No file selected' }
  }

  if (!ALLOWED_TYPES.includes(file.type)) {
    return { valid: false, error: 'Only JPG, PNG, and WebP images are allowed' }
  }

  if (file.size > MAX_FILE_SIZE) {
    return { valid: false, error: 'Image size must be less than 1 MB' }
  }

  return { valid: true }
}

/**
 * Upload image to Supabase Storage
 * @param {File} file - Image file to upload
 * @param {string} userId - User ID for folder organization
 * @returns {Promise<string>} Public URL of uploaded image
 */
export async function uploadImage(file, userId) {
  const validation = validateImageFile(file)
  if (!validation.valid) {
    throw new Error(validation.error)
  }

  // Generate unique filename
  const fileExt = file.name.split('.').pop()
  const fileName = `${userId}/${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`

  // Upload file
  const { data, error } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(fileName, file, {
      cacheControl: '3600',
      upsert: false,
    })

  if (error) {
    console.error('Error uploading image:', error)
    throw new Error('Failed to upload image')
  }

  // Get public URL
  const { data: urlData } = supabase.storage
    .from(BUCKET_NAME)
    .getPublicUrl(data.path)

  return urlData.publicUrl
}

/**
 * Delete image from Supabase Storage
 * @param {string} imageUrl - Public URL of image to delete
 * @returns {Promise<boolean>} Success status
 */
export async function deleteImage(imageUrl) {
  try {
    // Extract path from URL
    const urlParts = imageUrl.split('/')
    const pathIndex = urlParts.findIndex(part => part === BUCKET_NAME)
    if (pathIndex === -1) return false

    const filePath = urlParts.slice(pathIndex + 1).join('/')

    const { error } = await supabase.storage
      .from(BUCKET_NAME)
      .remove([filePath])

    if (error) {
      console.error('Error deleting image:', error)
      return false
    }

    return true
  } catch (error) {
    console.error('Error deleting image:', error)
    return false
  }
}

/**
 * Check if a message content is an image URL
 * @param {string} content - Message content
 * @returns {boolean} True if content is an image URL
 */
export function isImageUrl(content) {
  if (!content) return false
  // Check if content is a URL and ends with image extension
  try {
    const url = new URL(content)
    const pathname = url.pathname.toLowerCase()
    return /\.(jpg|jpeg|png|webp|gif)$/i.test(pathname)
  } catch {
    return false
  }
}

