import React, { useState, useEffect } from 'react'
import { View, ActivityIndicator, Alert } from 'react-native'
import { useLocalSearchParams, router } from 'expo-router'
import { projectService } from '@/lib/projectService'
import { type Project } from '@/lib/supabase'
import ProjectForm from '@/components/ProjectForm'

export default function EditProjectScreen() {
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

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    )
  }

  if (!project) {
    return null
  }

  return (
    <View style={{ flex: 1 }}>
      <ProjectForm project={project} isEditing={true} />
    </View>
  )
}