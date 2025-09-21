import * as ImagePicker from 'expo-image-picker'
import { supabase } from './supabase'

export type UploadResult = {
  success: boolean
  url?: string
  error?: string
}

// Create a File-like class for React Native
class ReactNativeFile {
  constructor(
    public uri: string,
    public type: string,
    public name: string,
    public size?: number
  ) {}

  // Convert to ArrayBuffer (React Native compatible)
  async arrayBuffer(): Promise<ArrayBuffer> {
    const response = await fetch(this.uri)
    return response.arrayBuffer()
  }
}

export const imageUploadService = {
  // Upload a single file to Supabase storage (matching web structure exactly)
  async uploadImage(file: ReactNativeFile, projectSlug: string): Promise<UploadResult> {
    try {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        return { success: false, error: 'File must be an image' }
      }

      // Validate file size (max 5MB)
      const maxSize = 5 * 1024 * 1024 // 5MB
      if (file.size && file.size > maxSize) {
        return { success: false, error: 'File size must be less than 5MB' }
      }

      // Generate unique filename
      const fileExt = file.name.split('.').pop()
      const fileName = `${projectSlug}-${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`
      const filePath = `projects/${fileName}`

      // Get file data as ArrayBuffer for React Native
      const arrayBuffer = await file.arrayBuffer()

      // Upload to Supabase storage
      const { data, error } = await supabase.storage
        .from('project-images')
        .upload(filePath, arrayBuffer, {
          contentType: file.type,
          cacheControl: '3600',
          upsert: false
        })

      if (error) {
        console.error('Upload error:', error)
        return { success: false, error: error.message }
      }

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('project-images')
        .getPublicUrl(filePath)

      return { success: true, url: publicUrl }
    } catch (error) {
      console.error('Unexpected error during upload:', error)
      return { success: false, error: 'Unexpected error occurred' }
    }
  },

  // Upload multiple files (matching web structure exactly)
  async uploadMultipleImages(files: ReactNativeFile[], projectSlug: string): Promise<UploadResult[]> {
    const uploadPromises = files.map(file => this.uploadImage(file, projectSlug))
    return Promise.all(uploadPromises)
  },

  // Delete image from storage (matching web structure exactly)
  async deleteImage(imageUrl: string): Promise<boolean> {
    try {
      // Extract file path from URL
      const urlParts = imageUrl.split('/')
      const filePath = urlParts.slice(-2).join('/') // Get 'projects/filename.ext'

      const { error } = await supabase.storage
        .from('project-images')
        .remove([filePath])

      if (error) {
        console.error('Delete error:', error)
        return false
      }

      return true
    } catch (error) {
      console.error('Unexpected error during delete:', error)
      return false
    }
  },

  // Pick image from device (React Native specific)
  async pickImage(): Promise<ReactNativeFile | null> {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [16, 9],
        quality: 0.8,
      })

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0]
        const fileExt = asset.uri.split('.').pop() || 'jpg'
        const fileName = `image-${Date.now()}.${fileExt}`
        const mimeType = `image/${fileExt === 'jpg' ? 'jpeg' : fileExt}`
        
        return new ReactNativeFile(
          asset.uri,
          mimeType,
          fileName,
          asset.fileSize
        )
      }
      return null
    } catch (error) {
      console.error('Error picking image:', error)
      throw error
    }
  }
}