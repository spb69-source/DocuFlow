# Overview

DocuFlow is a document processing and management application that combines file upload capabilities with AI-powered analysis and content enhancement. The system allows users to upload various document types (PDF, DOCX, TXT, images), processes them to extract text content, and provides AI-driven insights and improvements through OpenAI integration.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The client is built using React with TypeScript and follows a modern component-based architecture:
- **UI Framework**: React with Vite as the build tool for fast development and optimized production builds
- **Component Library**: Radix UI primitives with custom shadcn/ui components for consistent design
- **Styling**: Tailwind CSS with CSS variables for theming and responsive design
- **State Management**: React Query (TanStack Query) for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **File Handling**: React Dropzone for drag-and-drop file uploads

## Backend Architecture
The server uses Express.js with TypeScript in a monorepo structure:
- **API Framework**: Express.js with middleware for JSON parsing, file uploads (multer), and request logging
- **Database Layer**: Drizzle ORM with PostgreSQL as the primary database
- **File Processing**: Custom document processor supporting multiple file formats (PDF, DOCX, TXT, images)
- **Development Setup**: Vite middleware integration for hot module replacement in development

## Data Storage Solutions
- **Primary Database**: PostgreSQL with Neon serverless connection
- **Schema Design**: Single documents table with JSON fields for flexible metadata, extracted fields, and AI analysis results
- **File Storage**: Local filesystem with multer for temporary file handling during upload
- **Session Management**: PostgreSQL-backed sessions using connect-pg-simple

## Authentication and Authorization
The application structure includes user management capabilities with:
- User creation and retrieval methods in the storage layer
- Session-based authentication setup (though not fully implemented in current routes)
- Memory storage fallback for development/testing

## External Service Integrations

### AI Processing
- **OpenAI Integration**: GPT-5 model for document analysis, content improvement, and field extraction
- **Document Analysis**: Automatic extraction of personal information, dates, and content suggestions
- **Content Enhancement**: AI-powered document improvement based on user prompts

### Database Services
- **Neon Database**: Serverless PostgreSQL hosting with connection pooling
- **Drizzle ORM**: Type-safe database operations with automatic migration support

### Development Tools
- **Replit Integration**: Custom plugins for development environment enhancement
- **Error Handling**: Runtime error overlay for better debugging experience

## Key Design Patterns
- **Modular Component Structure**: Reusable UI components with proper separation of concerns
- **Service Layer Pattern**: Dedicated services for OpenAI and document processing
- **Repository Pattern**: Storage abstraction layer supporting both memory and database implementations
- **Type Safety**: End-to-end TypeScript with shared schema definitions between client and server