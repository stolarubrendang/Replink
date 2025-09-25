# RepLink - Sales Representative Platform

## Overview

RepLink is a modern web application designed to connect top sales representatives with premier opportunities. Built as a full-stack TypeScript application, it features a React frontend with a Node.js/Express backend. The platform showcases sales achievements, opportunities, and organizational highlights through an engaging, gamified interface with hero carousels, recognition systems, and opportunity listings.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **UI Components**: Radix UI primitives with shadcn/ui component library for consistent design
- **Styling**: Tailwind CSS with custom design tokens and CSS variables for theming
- **State Management**: TanStack Query (React Query) for server state management and data fetching
- **Routing**: Wouter for lightweight client-side routing
- **Animations**: Framer Motion for smooth transitions and micro-interactions
- **Typography**: Custom font stack including Bebas Neue, Space Grotesk, and Inter

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful endpoints for data retrieval (hero slides, opportunities, recognitions, org highlights)
- **Data Storage**: In-memory storage implementation with interface for future database integration
- **Development**: Vite middleware integration for hot module replacement in development

### Database Schema
- **ORM**: Drizzle ORM configured for PostgreSQL with Neon Database serverless driver
- **Schema Structure**:
  - Users table with authentication fields
  - Hero slides for carousel content with metadata
  - Opportunities with organization details and benefits
  - Recognitions for achievement tracking
  - Organization highlights for company showcases
- **Type Safety**: Zod schema validation integrated with Drizzle for runtime type checking

### Component Architecture
- **Design System**: Consistent component library following atomic design principles
- **Layout Components**: Navigation, hero carousel, section-based content organization
- **Feature Components**: Specialized components for opportunities, recognitions, and highlights
- **UI Primitives**: Reusable form controls, dialogs, and interactive elements

### Development Workflow
- **Build Pipeline**: Separate client and server builds with esbuild for production optimization
- **Type Checking**: Comprehensive TypeScript configuration across client, server, and shared code
- **Development Server**: Integrated Vite development server with Express API proxy
- **Path Aliases**: Organized import structure with @ aliases for clean code organization

## External Dependencies

### Core Framework Dependencies
- **@tanstack/react-query**: Server state management and caching
- **wouter**: Lightweight React routing solution
- **framer-motion**: Animation library for enhanced user experience

### UI and Design Dependencies
- **@radix-ui/***: Comprehensive set of accessible UI primitives
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Type-safe variant management for components
- **clsx**: Conditional className utility

### Database and Backend Dependencies
- **drizzle-orm**: Type-safe SQL ORM with PostgreSQL support
- **@neondatabase/serverless**: Serverless PostgreSQL database driver
- **drizzle-zod**: Integration between Drizzle ORM and Zod validation

### Development and Build Dependencies
- **vite**: Fast build tool and development server
- **typescript**: Static type checking
- **esbuild**: JavaScript bundler for production builds
- **tsx**: TypeScript execution environment for development

### Additional Utilities
- **date-fns**: Date manipulation and formatting
- **embla-carousel-react**: Carousel component implementation
- **cmdk**: Command palette and search functionality
- **nanoid**: Unique ID generation

The application is designed for deployment on Replit with development-specific plugins for error overlay and debugging tools. The architecture supports both development and production environments with optimized build processes and environment-specific configurations.