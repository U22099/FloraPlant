# Overview

PlantCare Pro is a modern web application designed to help users manage and monitor their plants with AI-powered analysis. The system combines plant health tracking, growth monitoring, and intelligent analysis using Google's Gemini AI to provide comprehensive plant care recommendations.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query for server state management with React hooks
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom CSS variables for theming
- **Form Handling**: React Hook Form with Zod validation

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **Database ORM**: Drizzle ORM for type-safe database operations
- **File Uploads**: Multer middleware for handling image uploads
- **Development**: Hot reload with Vite integration in development mode

## Database Design
- **Database**: PostgreSQL with Neon Database serverless connection
- **Schema**: Three main tables:
  - `plants`: Core plant information, health status, and care schedules
  - `growth_records`: Time-series data for tracking plant growth with images
  - `health_analyses`: AI-generated health assessments with confidence scores
- **Data Types**: Uses JSON columns for storing complex analysis results
- **Relationships**: Foreign key constraints with cascade deletion

## Authentication & Session Management
- **Session Storage**: PostgreSQL-based sessions using connect-pg-simple
- **User Management**: Basic user system with username-based authentication
- **Storage Abstraction**: IStorage interface allows switching between memory and database storage

## AI Integration
- **AI Provider**: Google Gemini AI for plant health analysis and species identification
- **Image Processing**: Base64 encoding for image transmission to AI service
- **Analysis Output**: Structured JSON responses with health scores, observations, and recommendations
- **Confidence Scoring**: AI confidence levels stored with each analysis

## File Management
- **Upload Handling**: Local file system storage in `/uploads` directory
- **File Validation**: Image type and size restrictions (10MB limit)
- **Image Processing**: Support for multiple image formats with automatic cleanup

## API Design
- **RESTful Endpoints**: Standard CRUD operations for plants, growth records, and health analyses
- **Error Handling**: Centralized error middleware with structured error responses
- **Logging**: Request/response logging with performance metrics
- **File Upload Routes**: Dedicated endpoints for image upload and AI analysis

# External Dependencies

## Core Dependencies
- **Database**: Neon Database (PostgreSQL serverless)
- **AI Service**: Google Gemini AI via @google/genai SDK
- **UI Framework**: Radix UI components for accessible UI primitives
- **Validation**: Zod for schema validation and type safety

## Development Tools
- **Build System**: Vite with React plugin and TypeScript support
- **Database Management**: Drizzle Kit for migrations and schema management
- **Code Quality**: TypeScript strict mode with path mapping
- **Development Server**: Express with Vite middleware integration

## Third-party Services
- **Image Hosting**: Local file system (can be extended to cloud storage)
- **Font Loading**: Google Fonts (Nunito, Poppins) for typography
- **Development Banner**: Replit development environment integration