import React from 'react'
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native'
import { Project } from '@/lib/supabase'
import { MaterialIcons } from '@expo/vector-icons'

interface ProjectCardProps {
  project: Project
  onPress: () => void
  onEdit: () => void
  onDelete: () => void
}

export default function ProjectCard({ project, onPress, onEdit, onDelete }: ProjectCardProps) {
  const firstImage = project.images?.[0]

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.cardContent}>
        {firstImage && (
          <Image source={{ uri: firstImage }} style={styles.image} resizeMode="cover" />
        )}
        
        <View style={styles.content}>
          <Text style={styles.title} numberOfLines={2}>{project.title}</Text>
          
          {project.summary && (
            <Text style={styles.summary} numberOfLines={3}>{project.summary}</Text>
          )}
          
          <View style={styles.linksContainer}>
            {project.live_link && (
              <View style={styles.badge}>
                <MaterialIcons name="launch" size={12} color="#059669" />
                <Text style={styles.badgeText}>Live Demo</Text>
              </View>
            )}
            {project.github_link && (
              <View style={[styles.badge, styles.githubBadge]}>
                <MaterialIcons name="code" size={12} color="#374151" />
                <Text style={[styles.badgeText, styles.githubText]}>GitHub</Text>
              </View>
            )}
          </View>
          
          <View style={styles.actions}>
            <TouchableOpacity 
              style={[styles.actionButton, styles.editButton]} 
              onPress={onEdit}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <MaterialIcons name="edit" size={16} color="#d97706" />
              <Text style={styles.editText}>Edit</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.actionButton, styles.deleteButton]} 
              onPress={onDelete}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <MaterialIcons name="delete" size={16} color="#dc2626" />
              <Text style={styles.deleteText}>Delete</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    marginHorizontal: 16,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardContent: {
    padding: 16,
  },
  image: {
    width: '100%',
    height: 160,
    borderRadius: 8,
    marginBottom: 12,
    backgroundColor: '#f3f4f6',
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
    lineHeight: 24,
  },
  summary: {
    fontSize: 14,
    color: '#6b7280',
    lineHeight: 20,
    marginBottom: 12,
  },
  linksContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#d1fae5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginRight: 8,
    marginBottom: 4,
  },
  githubBadge: {
    backgroundColor: '#f3f4f6',
  },
  badgeText: {
    fontSize: 12,
    color: '#059669',
    marginLeft: 4,
    fontWeight: '500',
  },
  githubText: {
    color: '#374151',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 6,
    marginLeft: 12,
  },
  editButton: {
    backgroundColor: '#fef3c7',
  },
  deleteButton: {
    backgroundColor: '#fee2e2',
  },
  editText: {
    fontSize: 12,
    color: '#d97706',
    marginLeft: 4,
    fontWeight: '500',
  },
  deleteText: {
    fontSize: 12,
    color: '#dc2626',
    marginLeft: 4,
    fontWeight: '500',
  },
})