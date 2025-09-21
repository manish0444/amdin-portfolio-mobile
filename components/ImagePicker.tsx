import React, { useState, useCallback } from 'react'
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  Image, 
  ScrollView, 
  Alert,
  TextInput
} from 'react-native'
import { MaterialIcons } from '@expo/vector-icons'
import { imageUploadService } from '@/lib/imageService'

interface ImagePickerProps {
  images: string[]
  onImagesChange: (images: string[]) => void
  projectSlug: string
  maxImages?: number
}

export default function ImagePickerComponent({ 
  images, 
  onImagesChange, 
  projectSlug, 
  maxImages = 10 
}: ImagePickerProps) {
  const [uploading, setUploading] = useState(false)
  const [manualUrl, setManualUrl] = useState('')
  const [showManualInput, setShowManualInput] = useState(false)

  const handleFiles = useCallback(async (files: any[]) => {
    if (files.length === 0) return

    // Check if adding these files would exceed the limit
    if (images.length + files.length > maxImages) {
      Alert.alert('Maximum Images', `Maximum ${maxImages} images allowed`)
      return
    }

    setUploading(true)
    
    try {
      const uploadResults = await imageUploadService.uploadMultipleImages(files, projectSlug)
      
      const successfulUploads = uploadResults
        .filter(result => result.success && result.url)
        .map(result => result.url!)

      const failedUploads = uploadResults.filter(result => !result.success)

      if (successfulUploads.length > 0) {
        onImagesChange([...images, ...successfulUploads])
        Alert.alert('Success', `${successfulUploads.length} image(s) uploaded successfully`)
      }

      if (failedUploads.length > 0) {
        failedUploads.forEach(result => {
          Alert.alert('Upload Error', result.error || 'Upload failed')
        })
      }
    } catch (error) {
      console.error('Upload error:', error)
      Alert.alert('Error', 'Failed to upload images')
    } finally {
      setUploading(false)
    }
  }, [images, onImagesChange, projectSlug, maxImages])

  const pickAndUploadImage = async () => {
    if (images.length >= maxImages) {
      Alert.alert('Maximum Images', `You can only upload up to ${maxImages} images.`)
      return
    }

    try {
      const file = await imageUploadService.pickImage()
      if (!file) return

      await handleFiles([file])
    } catch (error) {
      console.error('Error picking image:', error)
      Alert.alert('Error', 'Failed to pick image. Please try again.')
    }
  }

  const handleRemoveImage = useCallback((index: number) => {
    Alert.alert(
      'Remove Image',
      'Are you sure you want to remove this image?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Remove', 
          style: 'destructive',
          onPress: () => {
            const newImages = images.filter((_, i) => i !== index)
            onImagesChange(newImages)
          }
        }
      ]
    )
  }, [images, onImagesChange])

  const handleAddManualUrl = () => {
    const url = manualUrl.trim()
    if (url) {
      if (images.length >= maxImages) {
        Alert.alert('Maximum Images', `Maximum ${maxImages} images allowed`)
        return
      }
      onImagesChange([...images, url])
      setManualUrl('')
      setShowManualInput(false)
      Alert.alert('Success', 'Image URL added')
    }
  }

  return (
    <View style={styles.container}>
      {/* Upload Zone */}
      <TouchableOpacity 
        style={[
          styles.uploadZone, 
          uploading && styles.uploadZoneDisabled
        ]} 
        onPress={pickAndUploadImage}
        disabled={uploading}
      >
        {uploading ? (
          <View style={styles.uploadingContainer}>
            <MaterialIcons name="cloud-upload" size={48} color="#9ca3af" />
            <Text style={styles.uploadingText}>Uploading...</Text>
          </View>
        ) : (
          <View style={styles.uploadContent}>
            <MaterialIcons name="cloud-upload" size={48} color="#9ca3af" />
            <Text style={styles.uploadText}>Tap to upload images</Text>
            <Text style={styles.uploadSubtext}>
              Supports: JPG, PNG, GIF, WebP (max 5MB each)
            </Text>
            <Text style={styles.uploadCounter}>
              {images.length}/{maxImages} images
            </Text>
          </View>
        )}
      </TouchableOpacity>

      {/* Image Preview Grid */}
      {images.length > 0 && (
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false} 
          style={styles.imageList}
          contentContainerStyle={styles.imageListContent}
        >
          {images.map((image, index) => (
            <View key={index} style={styles.imageContainer}>
              <Image source={{ uri: image }} style={styles.image} resizeMode="cover" />
              <TouchableOpacity 
                style={styles.removeButton} 
                onPress={() => handleRemoveImage(index)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <MaterialIcons name="close" size={16} color="#ffffff" />
              </TouchableOpacity>
            </View>
          ))}
        </ScrollView>
      )}

      {/* Manual URL Input */}
      <TouchableOpacity 
        style={styles.manualUrlToggle}
        onPress={() => setShowManualInput(!showManualInput)}
      >
        <Text style={styles.manualUrlToggleText}>
          {showManualInput ? 'Hide manual URL input' : 'Or add image URL manually'}
        </Text>
        <MaterialIcons 
          name={showManualInput ? 'expand-less' : 'expand-more'} 
          size={20} 
          color="#6b7280" 
        />
      </TouchableOpacity>

      {showManualInput && (
        <View style={styles.manualUrlContainer}>
          <View style={styles.manualUrlInput}>
            <TextInput
              style={styles.textInput}
              value={manualUrl}
              onChangeText={setManualUrl}
              placeholder="https://example.com/image.jpg"
              placeholderTextColor="#9ca3af"
              autoCapitalize="none"
              autoCorrect={false}
            />
            <TouchableOpacity
              style={styles.addButton}
              onPress={handleAddManualUrl}
            >
              <Text style={styles.addButtonText}>Add</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 8,
  },
  uploadZone: {
    borderWidth: 2,
    borderColor: '#d1d5db',
    borderStyle: 'dashed',
    borderRadius: 8,
    padding: 32,
    alignItems: 'center',
    backgroundColor: '#f9fafb',
    marginBottom: 16,
  },
  uploadZoneDisabled: {
    opacity: 0.5,
  },
  uploadingContainer: {
    alignItems: 'center',
  },
  uploadingText: {
    fontSize: 16,
    color: '#6b7280',
    marginTop: 8,
    fontWeight: '500',
  },
  uploadContent: {
    alignItems: 'center',
  },
  uploadText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
    marginTop: 12,
  },
  uploadSubtext: {
    fontSize: 14,
    color: '#9ca3af',
    marginTop: 4,
    textAlign: 'center',
  },
  uploadCounter: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
  },
  imageList: {
    marginBottom: 16,
  },
  imageListContent: {
    paddingRight: 16,
  },
  imageContainer: {
    position: 'relative',
    marginRight: 12,
  },
  image: {
    width: 120,
    height: 80,
    borderRadius: 8,
    backgroundColor: '#f3f4f6',
  },
  removeButton: {
    position: 'absolute',
    top: -8,
    right: -8,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#ef4444',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  manualUrlToggle: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#f9fafb',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    marginBottom: 8,
  },
  manualUrlToggleText: {
    fontSize: 14,
    color: '#6b7280',
  },
  manualUrlContainer: {
    padding: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderTopWidth: 0,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
    backgroundColor: '#ffffff',
  },
  manualUrlInput: {
    flexDirection: 'row',
    gap: 8,
  },
  textInput: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 6,
    fontSize: 14,
    backgroundColor: '#ffffff',
  },
  addButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#2563eb',
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '500',
  },
})