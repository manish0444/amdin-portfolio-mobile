import React, { useState, useEffect } from 'react'
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  ActivityIndicator,
  Linking,
} from 'react-native'
import { useLocalSearchParams, router } from 'expo-router'
import { MaterialIcons } from '@expo/vector-icons'
import { projectService } from '@/lib/projectService'
import { type Project } from '@/lib/supabase'

export default function ProjectDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const [project, setProject] = useState<Project | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadProject()
  }, [id])

  const loadProject = async () => {
    if (!id) return

    try {
      const data = await projectService.getProject(id)
      
      if (!data) {
        Alert.alert('Error', 'Project not found', [
          { text: 'OK', onPress: () => router.back() }
        ])
        return
      }
      
      setProject(data)
    } catch (error) {
      Alert.alert('Error', 'Failed to load project')
      console.error('Error loading project:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!project) return

    Alert.alert(
      'Delete Project',
      'Are you sure you want to delete this project? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await projectService.deleteProject(project.id)
              Alert.alert('Success', 'Project deleted successfully', [
                { text: 'OK', onPress: () => router.back() }
              ])
            } catch (error) {
              Alert.alert('Error', 'Failed to delete project')
              console.error('Error deleting project:', error)
            }
          }
        }
      ]
    )
  }

  const handleOpenLink = (url: string) => {
    Linking.openURL(url).catch(err => {
      Alert.alert('Error', 'Failed to open link')
      console.error('Error opening link:', err)
    })
  }

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={styles.loadingText}>Loading project...</Text>
      </View>
    )
  }

  if (!project) {
    return (
      <View style={styles.errorContainer}>
        <MaterialIcons name="error-outline" size={64} color="#dc2626" />
        <Text style={styles.errorText}>Project not found</Text>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    )
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Text style={styles.title}>{project.title}</Text>
          <Text style={styles.slug}>Slug: {project.slug}</Text>
        </View>
        
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={[styles.actionButton, styles.editButton]}
            onPress={() => router.push(`/(tabs)/projects/edit/${project.id}` as any)}
          >
            <MaterialIcons name="edit" size={20} color="#ffffff" />
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.actionButton, styles.deleteButton]}
            onPress={handleDelete}
          >
            <MaterialIcons name="delete" size={20} color="#ffffff" />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.content}>
        {project.summary && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Summary</Text>
            <Text style={styles.sectionText}>{project.summary}</Text>
          </View>
        )}

        {project.description && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Description</Text>
            <Text style={styles.sectionText}>{project.description}</Text>
          </View>
        )}

        {project.images && project.images.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Images</Text>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              style={styles.imageContainer}
              contentContainerStyle={styles.imageContent}
            >
              {project.images.map((image, index) => (
                <TouchableOpacity 
                  key={index} 
                  onPress={() => {
                    // Here you could implement full-screen image view
                    Alert.alert('Image', `Image ${index + 1}`)
                  }}
                >
                  <Image 
                    source={{ uri: image }} 
                    style={styles.image} 
                    resizeMode="cover"
                  />
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        <View style={styles.linksSection}>
          {project.live_link && (
            <TouchableOpacity
              style={[styles.linkButton, styles.liveButton]}
              onPress={() => handleOpenLink(project.live_link!)}
            >
              <MaterialIcons name="launch" size={20} color="#ffffff" />
              <Text style={styles.linkButtonText}>View Live Demo</Text>
            </TouchableOpacity>
          )}
          
          {project.github_link && (
            <TouchableOpacity
              style={[styles.linkButton, styles.githubButton]}
              onPress={() => handleOpenLink(project.github_link!)}
            >
              <MaterialIcons name="code" size={20} color="#ffffff" />
              <Text style={styles.linkButtonText}>View on GitHub</Text>
            </TouchableOpacity>
          )}
        </View>

        {project.content && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Content</Text>
            <View style={styles.contentContainer}>
              <Text style={styles.contentText}>{project.content}</Text>
            </View>
          </View>
        )}

        <View style={styles.metaSection}>
          <Text style={styles.metaText}>
            Created: {new Date(project.created_at).toLocaleDateString()}
          </Text>
          {project.updated_at !== project.created_at && (
            <Text style={styles.metaText}>
              Updated: {new Date(project.updated_at).toLocaleDateString()}
            </Text>
          )}
        </View>
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#6b7280',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
    padding: 32,
  },
  errorText: {
    fontSize: 20,
    color: '#dc2626',
    marginTop: 16,
    marginBottom: 24,
    fontWeight: '600',
  },
  backButton: {
    backgroundColor: '#2563eb',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  backButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  header: {
    backgroundColor: '#ffffff',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  titleContainer: {
    flex: 1,
    marginRight: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  slug: {
    fontSize: 14,
    color: '#6b7280',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  editButton: {
    backgroundColor: '#f59e0b',
  },
  deleteButton: {
    backgroundColor: '#dc2626',
  },
  content: {
    padding: 20,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  sectionText: {
    fontSize: 16,
    color: '#374151',
    lineHeight: 24,
  },
  imageContainer: {
    marginTop: 8,
  },
  imageContent: {
    paddingRight: 16,
  },
  image: {
    width: 200,
    height: 120,
    borderRadius: 8,
    marginRight: 12,
    backgroundColor: '#f3f4f6',
  },
  linksSection: {
    marginBottom: 24,
    gap: 12,
  },
  linkButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    gap: 8,
  },
  liveButton: {
    backgroundColor: '#059669',
  },
  githubButton: {
    backgroundColor: '#374151',
  },
  linkButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  contentContainer: {
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  contentText: {
    fontSize: 14,
    color: '#374151',
    lineHeight: 20,
    fontFamily: 'monospace',
  },
  metaSection: {
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  metaText: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 4,
  },
})