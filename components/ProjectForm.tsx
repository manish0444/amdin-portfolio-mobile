import React, { useState, useEffect } from 'react'
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native'
import { router } from 'expo-router'
import { MaterialIcons } from '@expo/vector-icons'
import { projectService, type CreateProjectData } from '@/lib/projectService'
import { type Project } from '@/lib/supabase'
import ImagePickerComponent from './ImagePicker'

interface ProjectFormProps {
  project?: Project
  isEditing?: boolean
}

export default function ProjectForm({ project, isEditing = false }: ProjectFormProps) {
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    description: '',
    summary: '',
    content: '',
    images: [] as string[],
    live_link: '',
    github_link: ''
  })

  useEffect(() => {
    if (project) {
      setFormData({
        title: project.title,
        slug: project.slug,
        description: project.description || '',
        summary: project.summary || '',
        content: project.content || '',
        images: project.images || [],
        live_link: project.live_link || '',
        github_link: project.github_link || ''
      })
    }
  }, [project])

  const generateSlug = (title: string) => {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9 -]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim()
  }

  const handleTitleChange = (title: string) => {
    setFormData(prev => ({
      ...prev,
      title,
      slug: isEditing ? prev.slug : generateSlug(title)
    }))
  }

  const handleImagesChange = (newImages: string[]) => {
    setFormData(prev => ({
      ...prev,
      images: newImages
    }))
  }

  const handleSubmit = async () => {
    if (!formData.title.trim()) {
      Alert.alert('Error', 'Title is required')
      return
    }

    if (!formData.slug.trim()) {
      Alert.alert('Error', 'Slug is required')
      return
    }

    setLoading(true)

    try {
      // Check if slug exists (excluding current project if editing)
      const slugExists = await projectService.slugExists(
        formData.slug, 
        isEditing ? project?.id : undefined
      )
      
      if (slugExists) {
        Alert.alert('Error', 'Slug already exists. Please choose a different one.')
        setLoading(false)
        return
      }

      const projectData: CreateProjectData = {
        ...formData,
        images: formData.images.filter(img => img.trim() !== '')
      }

      if (isEditing && project) {
        await projectService.updateProject(project.id, projectData)
        Alert.alert('Success', 'Project updated successfully', [
          { text: 'OK', onPress: () => router.back() }
        ])
      } else {
        await projectService.createProject(projectData)
        Alert.alert('Success', 'Project created successfully', [
          { text: 'OK', onPress: () => router.back() }
        ])
      }
    } catch (error) {
      Alert.alert('Error', `Failed to ${isEditing ? 'update' : 'create'} project`)
      console.error('Error saving project:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.form}>
          <View style={styles.section}>
            <Text style={styles.label}>Title *</Text>
            <TextInput
              style={styles.input}
              value={formData.title}
              onChangeText={handleTitleChange}
              placeholder="Enter project title"
              placeholderTextColor="#9ca3af"
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>Slug *</Text>
            <TextInput
              style={styles.input}
              value={formData.slug}
              onChangeText={(text) => setFormData(prev => ({ ...prev, slug: text }))}
              placeholder="project-slug"
              placeholderTextColor="#9ca3af"
              autoCapitalize="none"
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>Summary</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={formData.summary}
              onChangeText={(text) => setFormData(prev => ({ ...prev, summary: text }))}
              placeholder="Brief project summary"
              placeholderTextColor="#9ca3af"
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>Description</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={formData.description}
              onChangeText={(text) => setFormData(prev => ({ ...prev, description: text }))}
              placeholder="Detailed project description"
              placeholderTextColor="#9ca3af"
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>Content (Markdown)</Text>
            <TextInput
              style={[styles.input, styles.textArea, styles.contentArea]}
              value={formData.content}
              onChangeText={(text) => setFormData(prev => ({ ...prev, content: text }))}
              placeholder="Project content in Markdown format..."
              placeholderTextColor="#9ca3af"
              multiline
              numberOfLines={8}
              textAlignVertical="top"
            />
          </View>

          <View style={styles.section}>
            <ImagePickerComponent
              images={formData.images}
              onImagesChange={handleImagesChange}
              projectSlug={formData.slug || 'project'}
              maxImages={10}
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>Live Link (Optional)</Text>
            <TextInput
              style={styles.input}
              value={formData.live_link}
              onChangeText={(text) => setFormData(prev => ({ ...prev, live_link: text }))}
              placeholder="https://your-project.com"
              placeholderTextColor="#9ca3af"
              autoCapitalize="none"
              keyboardType="url"
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>GitHub Link (Optional)</Text>
            <TextInput
              style={styles.input}
              value={formData.github_link}
              onChangeText={(text) => setFormData(prev => ({ ...prev, github_link: text }))}
              placeholder="https://github.com/username/repo"
              placeholderTextColor="#9ca3af"
              autoCapitalize="none"
              keyboardType="url"
            />
          </View>

          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={[styles.button, styles.submitButton, loading && styles.buttonDisabled]}
              onPress={handleSubmit}
              disabled={loading}
            >
              <MaterialIcons 
                name={isEditing ? "save" : "add"} 
                size={20} 
                color="#ffffff" 
              />
              <Text style={styles.submitButtonText}>
                {loading ? 'Saving...' : (isEditing ? 'Update Project' : 'Create Project')}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, styles.cancelButton]}
              onPress={() => router.back()}
            >
              <MaterialIcons name="cancel" size={20} color="#6b7280" />
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  scrollView: {
    flex: 1,
  },
  form: {
    padding: 16,
  },
  section: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: '#ffffff',
    color: '#111827',
  },
  textArea: {
    minHeight: 80,
    paddingTop: 12,
  },
  contentArea: {
    minHeight: 120,
  },
  buttonContainer: {
    marginTop: 32,
    gap: 12,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 8,
    gap: 8,
  },
  submitButton: {
    backgroundColor: '#2563eb',
  },
  buttonDisabled: {
    backgroundColor: '#9ca3af',
  },
  cancelButton: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#d1d5db',
  },
  submitButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  cancelButtonText: {
    color: '#6b7280',
    fontSize: 16,
    fontWeight: '600',
  },
})