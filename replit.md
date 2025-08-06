# Overview

This is an AI Study Buddy application that allows users to upload PDF documents, get AI-generated summaries, and chat with their study materials. The application features a full-stack architecture with React frontend, Express backend, and PostgreSQL database integration.

# User Preferences

Preferred communication style: Simple, everyday language.

## Recent Changes

**File Upload Fix (Latest)**
- Fixed FormData handling in apiRequest function to properly support PDF uploads
- Issue: Function was incorrectly JSON.stringify-ing FormData and setting wrong Content-Type
- Solution: Added FormData detection to handle file uploads correctly
- Date: Current session

# System Architecture

## Frontend Architecture

**Technology Stack**: React with TypeScript, utilizing Vite as the build tool and development server.

**UI Framework**: Comprehensive shadcn/ui component library built on Radix UI primitives, providing accessible and customizable components with Tailwind CSS for styling.

**State Management**: TanStack Query (React Query) for server state management and caching, with custom hooks for UI state management.

**Routing**: Wouter for lightweight client-side routing with pages for welcome, upload, summary, and chat functionality.

**Form Handling**: React Hook Form with Zod schema validation for type-safe form processing.

## Backend Architecture

**Server Framework**: Express.js with TypeScript, featuring middleware for request logging, JSON parsing, and error handling.

**API Design**: RESTful API structure with dedicated routes for document upload, retrieval, and chat functionality.

**File Processing**: Multer for handling PDF file uploads with memory storage and file type validation, integrated with pdf-parse for text extraction.

**AI Integration**: OpenAI API integration for document summarization and chat functionality, with intelligent content analysis including key topic extraction and reading time estimation.

**Development Setup**: Vite integration for development mode with hot module replacement and custom middleware for serving the React application.

## Data Storage Solutions

**Database**: PostgreSQL with Drizzle ORM for type-safe database operations and schema management.

**Schema Design**: 
- Documents table storing file metadata, content, summaries, and analytics
- Chat messages table with references to documents for conversation history
- JSON fields for storing key topics and other structured data

**Database Provider**: Configured for Neon Database with connection pooling support.

**Development Storage**: In-memory storage implementation for development and testing purposes.

## Authentication and Authorization

Currently implements session-based authentication preparation with connect-pg-simple for PostgreSQL session storage, though specific authentication routes are not yet implemented.

## External Dependencies

**AI Services**: OpenAI API for document summarization and conversational AI capabilities.

**Database**: PostgreSQL (configured for Neon Database) with Drizzle ORM for database operations.

**File Processing**: pdf-parse library for extracting text content from PDF documents.

**UI Components**: Extensive shadcn/ui component library built on Radix UI primitives.

**Development Tools**: 
- Vite for build tooling and development server
- TypeScript for type safety
- Tailwind CSS for styling
- ESLint and related tooling for code quality

**Cloud Integration**: Configured for Replit deployment with specific plugins and development banner integration.