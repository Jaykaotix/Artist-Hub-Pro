# ArtistHub Pro

## Overview

ArtistHub Pro is a comprehensive virtual music manager platform designed for independent artists. The application provides tools for EPK (Electronic Press Kit) creation, venue outreach, booking management, email automation, analytics tracking, and media library management. Built as a full-stack web application, it combines a React frontend with an Express.js backend, utilizing PostgreSQL for data persistence and Replit's authentication system for user management.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **UI Components**: Shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom dark theme configuration
- **State Management**: TanStack React Query for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Forms**: React Hook Form with Zod schema validation

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API endpoints with comprehensive CRUD operations
- **Error Handling**: Centralized error middleware with structured error responses
- **Request Logging**: Custom middleware for API request/response logging

### Database Layer
- **Database**: PostgreSQL using Neon serverless database
- **ORM**: Drizzle ORM with type-safe queries and schema definitions
- **Migrations**: Drizzle Kit for database schema management
- **Connection**: Connection pooling via @neondatabase/serverless

### Authentication System
- **Provider**: Replit's OpenID Connect (OIDC) authentication
- **Session Management**: Express sessions with PostgreSQL session store
- **Strategy**: Passport.js with OpenID Connect strategy
- **Security**: HTTP-only cookies with secure session configuration

### Data Models
The application manages several core entities:
- **Users**: Artist profiles with bio, genre, and contact information
- **EPKs**: Electronic Press Kits with bio, media, and technical requirements
- **Venues**: Venue database with capacity, location, and contact details
- **Bookings**: Show scheduling with status tracking and guarantee amounts
- **Contacts**: CRM system for industry contacts categorized by role
- **Media Files**: File management for photos, music, and videos
- **Email Templates**: Reusable email templates for outreach campaigns
- **Analytics**: Streaming and social media statistics tracking

### Key Features
- **EPK Builder**: Multi-step form builder for creating professional press kits
- **Venue Database**: Searchable venue directory with filtering capabilities
- **Booking Calendar**: Visual calendar interface for managing show dates
- **Email Automation**: Template-based email system for venue outreach
- **Analytics Dashboard**: Performance metrics from streaming platforms and social media
- **Media Library**: Centralized storage for artist media assets
- **Contact Management**: CRM functionality for industry relationship tracking

## External Dependencies

### Database Services
- **Neon PostgreSQL**: Serverless PostgreSQL database hosting
- **Drizzle ORM**: Type-safe database operations and schema management

### Authentication
- **Replit Authentication**: OpenID Connect provider for user authentication
- **Passport.js**: Authentication middleware for Node.js

### UI and Styling
- **Radix UI**: Headless UI components for accessibility and functionality
- **Tailwind CSS**: Utility-first CSS framework for styling
- **Lucide React**: Icon library for consistent iconography

### Development Tools
- **Vite**: Fast development server and build tool
- **TypeScript**: Type safety across frontend and backend
- **ESBuild**: JavaScript bundler for production builds
- **React Query**: Data fetching and caching library

### Session Management
- **connect-pg-simple**: PostgreSQL session store for Express sessions
- **WebSocket**: Real-time connection support via ws library