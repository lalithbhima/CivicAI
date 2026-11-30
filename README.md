# CIVICAI - Educational Civic Learning App

## Overview

CIVICAI is a mobile-first educational web application designed to teach K-8 students (with potential for 9-12) about government, civics, and democracy through interactive games, news content, and engaging activities. The app uses a modern full-stack architecture with React frontend, Express backend, and PostgreSQL database.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Styling**: Tailwind CSS with shadcn/ui component library
- **State Management**: TanStack Query for server state, React Context for global app state
- **Routing**: Wouter for client-side routing
- **Mobile-First Design**: Responsive design optimized for mobile devices with a maximum width constraint to simulate mobile app experience

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API with structured endpoints for users, progress, achievements, and game states
- **Error Handling**: Centralized error handling middleware with proper status codes
- **Development**: Hot reload with Vite integration for development mode

### Build System
- **Frontend Build**: Vite for fast development and optimized production builds
- **Backend Build**: esbuild for efficient server-side bundling
- **TypeScript**: Shared type definitions between frontend and backend via `shared/` directory

## Key Components

### User Management System
- User profiles with grade level customization (K-2, 3-5, 6-8, 9-12)
- Progress tracking across different modules and lessons
- Achievement system with points and unlockable content
- Parental controls and theme preferences

### Educational Content System
- **News Section**: Age-appropriate civic news articles with difficulty ratings
- **Events**: Community civic events with educational focus
- **Games**: Interactive educational games organized by grade level
- **Official Finder**: Tools to help students learn about local government officials

### Game Engine
- Modular game system supporting multiple question types:
  - Multiple choice, matching, drag-drop
  - Scenario-based learning
  - Constitutional puzzles
  - Mock voting simulations
- Grade-level appropriate content scaling
- Progress tracking and scoring system

### UI/UX Components
- **Mobile-optimized**: Status bar simulation, bottom navigation
- **Accessibility**: Proper ARIA labels, keyboard navigation
- **Theme Support**: Light/dark mode toggle
- **Animation**: Framer Motion for engaging interactions

## Data Flow

1. **User Authentication**: Simple user identification system (demo mode with default user)
2. **Content Delivery**: Static educational content served with dynamic progress tracking
3. **Progress Persistence**: User progress saved to database via REST API
4. **Real-time Updates**: TanStack Query handles cache invalidation and optimistic updates
5. **Game State Management**: Session-based game progress with database persistence

## External Dependencies

### Core Libraries
- **UI Framework**: React with shadcn/ui component system
- **Database ORM**: Drizzle ORM with PostgreSQL dialect
- **Validation**: Zod schemas for type-safe data validation
- **Styling**: Tailwind CSS with custom CSS variables for theming

### Development Tools
- **Database Provider**: Neon Database (serverless PostgreSQL)
- **Session Management**: connect-pg-simple for PostgreSQL session storage
- **Development**: Replit-specific plugins for enhanced development experience

### Educational Content
- Curated civic education content appropriate for K-8 students
- No external APIs required - all content is self-contained
- Future potential for integration with civic data APIs

## Deployment Strategy

### Development Environment
- Replit-based development with hot reload
- Vite dev server for frontend development
- Express server with TypeScript compilation
- PostgreSQL database via Neon Database service

### Production Build
- Frontend: Vite production build with asset optimization
- Backend: esbuild bundling for Node.js deployment
- Database: Drizzle migrations for schema management
- Environment: Environment variables for database connection and configuration

### Database Schema
- **Users**: Profile information, grade level, preferences, points
- **User Progress**: Module/lesson completion tracking with scores and time spent
- **Achievements**: Unlockable rewards and recognition system
- **Game States**: Persistent game progress and high scores

## Recent Changes (July 24, 2025)
- ✓ Migrated from in-memory storage to PostgreSQL database
- ✓ Created database schema with Drizzle ORM tables for users, progress, achievements, and game states
- ✓ Implemented DatabaseStorage class to replace MemStorage
- ✓ Successfully deployed schema changes with `npm run db:push`
- ✓ Created default user (Emma) for development and testing
- ✓ All API endpoints now persist data to PostgreSQL database

The application is designed to be educational, engaging, and appropriate for young learners while teaching important civic concepts through interactive gameplay and real-world connections.