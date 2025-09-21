# Admin Portfolio Mobile App

A React Native Expo mobile application for managing projects with full CRUD operations, built with TypeScript and Supabase.

## Features

- ✅ **Complete CRUD Operations**: Create, Read, Update, Delete projects
- ✅ **Modern Mobile UI**: Beautiful, responsive design optimized for mobile devices
- ✅ **Image Upload**: Multi-image upload with preview and management
- ✅ **Real-time Data**: Powered by Supabase for real-time database operations
- ✅ **TypeScript**: Full type safety throughout the application
- ✅ **Navigation**: File-based routing with Expo Router
- ✅ **Cross-platform**: Works on iOS, Android, and Web

## Tech Stack

- **React Native** with Expo SDK 54
- **TypeScript** for type safety
- **Expo Router** for navigation
- **Supabase** for backend and database
- **React Native Paper** for UI components
- **Expo Image Picker** for image selection
- **Vector Icons** for consistent iconography

## Prerequisites

- Node.js 18+ 
- Expo CLI (`npm install -g @expo/cli`)
- Supabase account with a project set up

## Quick Start

### 1. Install Dependencies

```bash
cd mobile
npm install
```

### 2. Configure Environment

1. Copy the environment example file:
   ```bash
   cp .env.example .env
   ```

2. Fill in your Supabase credentials in `.env`:
   ```env
   EXPO_PUBLIC_SUPABASE_URL=your_supabase_url_here
   EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
   ```

### 3. Set Up Supabase Database

Create a `projects` table in your Supabase database with the following schema:

```sql
create table projects (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  slug text unique not null,
  description text,
  summary text,
  content text,
  images text[],
  live_link text,
  github_link text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table projects enable row level security;

-- Create policies (adjust as needed for your use case)
create policy "Enable all operations for authenticated users" on projects
  for all using (true);

-- Create storage bucket for images
insert into storage.buckets (id, name, public) values ('projects', 'projects', true);

-- Create storage policy
create policy "Public Access" on storage.objects for all using (bucket_id = 'projects');
```

### 4. Start Development Server

```bash
npm start
```

Choose your platform:
- `i` for iOS Simulator
- `a` for Android Emulator  
- `w` for Web browser
- Scan QR code with Expo Go app on your device

## Project Structure

```
mobile/
├── app/                    # App Router screens
│   ├── _layout.tsx        # Root layout with navigation
│   ├── index.tsx          # Projects list screen
│   └── projects/          # Project-related screens
│       ├── [id].tsx       # Project detail screen
│       ├── new.tsx        # Create project screen
│       └── edit/[id].tsx  # Edit project screen
├── components/            # Reusable components
│   ├── ProjectCard.tsx    # Project card component
│   ├── ProjectForm.tsx    # Form for create/edit
│   └── ImagePicker.tsx    # Image upload component
├── lib/                   # Utilities and services
│   ├── supabase.ts       # Supabase client & types
│   ├── projectService.ts # Project CRUD operations
│   └── imageService.ts   # Image upload service
├── app.json              # Expo configuration
├── package.json          # Dependencies
└── README.md             # This file
```

## Available Screens

### 📱 Projects List (`/`)
- View all projects in a beautiful card layout
- Pull-to-refresh functionality
- Create new projects with floating action button
- Quick edit/delete actions on each card

### 📝 Project Details (`/projects/[id]`)
- View complete project information
- Image gallery with horizontal scroll
- External links (Live Demo, GitHub)
- Edit and delete actions

### ➕ Create Project (`/projects/new`)
- Complete form with all project fields
- Image upload with preview
- Auto-generated slug from title
- Form validation

### ✏️ Edit Project (`/projects/edit/[id]`)
- Pre-filled form with existing project data
- Update any field including images
- Slug uniqueness validation

## Key Features

### 🔄 CRUD Operations
- **Create**: Add new projects with complete information
- **Read**: Browse and view project details
- **Update**: Edit existing projects
- **Delete**: Remove projects with confirmation

### 🖼️ Image Management
- Upload multiple images per project
- Image preview before upload
- Remove individual images
- Automatic image optimization
- Supabase Storage integration

### 📱 Mobile-First UI
- Touch-friendly interface
- Optimized for mobile screens
- Smooth animations and transitions
- Pull-to-refresh on lists
- Loading states and error handling

### 🔧 Developer Experience
- Full TypeScript support
- Modular component architecture
- Service layer for API calls
- Error handling and logging
- Hot reload during development

## API Services

The app uses a service layer pattern for clean separation of concerns:

- **`projectService`**: Handles all project CRUD operations
- **`imageUploadService`**: Manages image selection and upload
- **Supabase client**: Configured for real-time data sync

## Building for Production

### iOS
```bash
npm run ios
```

### Android
```bash
npm run android
```

### Web
```bash
npm run web
```

## Troubleshooting

### Common Issues

1. **Supabase Connection Issues**
   - Verify your `.env` file has correct credentials
   - Check if your Supabase project is active
   - Ensure RLS policies allow the operations you're trying to perform

2. **Image Upload Issues**
   - Verify Supabase Storage is configured correctly
   - Check storage bucket policies
   - Ensure the `projects` bucket exists and is public

3. **Navigation Issues**
   - Clear Expo cache: `expo start -c`
   - Restart the development server

### Getting Help

If you encounter issues:
1. Check the console for error messages
2. Verify your Supabase configuration
3. Ensure all dependencies are installed correctly

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is open source and available under the MIT License.