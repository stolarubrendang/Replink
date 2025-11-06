# RepLink - Sales Representative Platform

## Overview

RepLink is a modern web application designed to connect top sales representatives with premier opportunities. Built as a full-stack TypeScript application, it features a React frontend with a Node.js/Express backend. The platform showcases sales achievements, opportunities, and organizational highlights through an engaging, gamified interface with hero carousels, recognition systems, and opportunity listings.

## Recent Updates

### Database Persistence (October 2025)
- Implemented PostgreSQL database persistence to replace in-memory storage
- User accounts, profiles, and opportunities now persist across server restarts
- Created DbStorage class using Drizzle ORM with parameterized queries
- Database automatically seeds with test organization account on first run

### Community Recognition Images (October 2025)
- Integrated 14 real community achievement photos from D2D sales organizations:
  - ProForce Pest Control (2 Golden Door winners)
  - Hawx Pest Control (4 achievements)
  - Halieus Marketing (4 achievements)  
  - Drip Marketing (2 achievements)
  - Green Door Marketing (1 Golden Door winner)
  - Ponto Marketing (1 Top Seller)
- Homepage displays 8 featured recognition cards with community images
- Recognition page shows all 14 achievement posters in responsive grid
- Hero carousel features 4 top performers rotating every 5 seconds
- All images imported via Vite asset system for optimized loading

### Opportunity File Uploads & Visual Features (November 2025)
- **Logo Upload**: Organizations can upload custom logos that display on opportunity cards (homepage & opportunities page)
- **Culture Photo Carousel**: Multi-image upload system (up to 5 photos) showcasing team culture through:
  - Team huddles and events
  - Office trips and celebrations
  - Day-to-day workplace atmosphere
  - Interactive carousel with navigation arrows and progress dots
- **Verified Earnings Badge System**:
  - Organizations upload payout proof (screenshots/PDFs) for verification
  - Badge displays "Under Review" (orange) during admin review period
  - Verified badge (green) appears after approval with optional proof viewing
  - Privacy controls allow orgs to show/hide verification files from public view
  - Click-to-view dialog displays proof images for transparency
  - **TODO**: Email notifications to giavonnibusiness@gmail.com when verification files are uploaded (needs Resend/SendGrid API key setup)
- **File Upload Infrastructure**:
  - Replit Object Storage integration for persistent cloud storage
  - Multer-based upload endpoints with folder organization (logos/, culture/, verification/)
  - Upload helper functions with error handling and loading states
  - Seamless integration with opportunity creation workflow

### Account Page Redesign (November 2025)
- **Complete redesign** of /account page with modern, engaging card-based layout
- **Organization View** features:
  - Hero header with gradient logo (120x120), company name, and mobile-accessible action buttons (View Public, Edit Profile)
  - 5-stat bar showcasing key metrics: Commissions, Golden Door Winners, Six Figure Earners, Fastest 100K, Avg Weekly
  - Team Gallery grid displaying team photos (up to 8 preview) with "View all" link to editor
  - Accomplishments section with badge-style cards (Golden Door, Partners, Six Figure Club, Records)
  - Opportunities preview section showing active postings with "Create One" CTA
- **Rep View** features:
  - Hero header with gradient avatar (120x120), full name, username, and mobile-accessible action buttons
  - 5-stat bar with career metrics: Total Earnings, Achievements, Awards, Doors Knocked, Close Rate
  - Field Gallery grid displaying field photos (up to 8 preview) with "View all" and "Add Photos" CTAs
  - Accomplishments section with achievement badges and "Add Achievements" CTA
  - Opportunities section with recommended opportunities featuring "Apply" buttons and "Browse All" CTA
- **Mobile-responsive design**:
  - Hero action buttons visible on all screen sizes (icon-only on mobile, text labels on desktop)
  - Responsive grid layouts (2 columns mobile, up to 5 columns desktop)
  - Stats use poster-num font for visual impact matching community poster aesthetic
- **All interactive elements** include proper data-testid attributes for reliable testing
- Comprehensive e2e tests verify all functionality across org and rep user types

### Public Profile Pages (November 2025)
- **Organization Public Profiles** (`/org/:userId`):
  - Mirrors account page design for consistency
  - Hero header with company name, gradient logo, and role badge
  - 5-stat bar displaying org metrics (same as account page)
  - Team Gallery, Accomplishments, and Opportunities preview sections
  - Conditional Edit Profile button (only visible to profile owner)
  - Fetches user data via GET /api/user/:userId for displayName
- **Rep Public Profiles** (`/profile/:userId`):
  - Matches account page design for rep users
  - Hero header with full name, username, and gradient avatar
  - 5-stat bar with rep career metrics
  - Field Gallery, Accomplishments, and Opportunities sections
  - Conditional Edit Profile button (only visible to profile owner)
- **Security & UX**:
  - Profile ownership verified server-side and client-side
  - View Public button on /account navigates to public profile
  - View Company links on opportunity cards navigate to org public profiles
  - All sections responsive with mobile-first design (2 cols → 4-5 cols)
  - E2E tests verify public viewing and owner-only edit controls

### Video Introduction Feature (November 2025)
- **Rep Profile Video Uploads**:
  - 60-second video introduction pitch for reps to showcase personality and sales style
  - Displays above Field Gallery on account page and public profiles
  - HTML5 video player with controls
  - Placeholder with "Record Intro Video" CTA when no video exists
- **Streaming Upload Implementation**:
  - Busboy-based streaming upload (no memory buffering)
  - Direct pipe from client upload → Busboy → Google Cloud Storage
  - 500MB file size limit (supports high-quality video)
  - Abort mechanism prevents partial file storage on oversized uploads
  - Server memory stays constant regardless of file size
  - HTTP 413 response for files exceeding limit
  - Supported formats: MP4, WebM, OGG, QuickTime
- **Technical Architecture**:
  - `ObjectStorageService.uploadStream()` returns `{ promise, abort }` handle
  - Abort function unpipes and destroys GCS stream
  - Busboy `limit` event triggers abort and cleanup
  - No double-response issues via `responseSent` flag
  - Proper stream error handling and resource cleanup

## RepLink Platform Vision - 4 Phases

### Phase 1: Discovery & Opportunity Matching (Current)
**Goal**: Replace Instagram/LinkedIn as the go-to platform for D2D sales discovery
- ✅ Homepage hero carousel showcasing top performers (Golden Door winners, top sellers)
- ✅ Recognition gallery with real community achievement photos (14+ posters)
- ✅ Opportunity listings with poster-style cards showing:
  - Weekly earnings, location, duration, expenses covered
  - Team culture photo carousels (huddles, events, office life)
  - Verified earnings badges for transparency
  - Organization logos and branding
- ✅ Organization opportunity creation with rich media uploads
- 🚧 AI-powered opportunity matching based on rep preferences (culture fit, pay range, location)

### Phase 2: Rep Profiles & Networking
**Goal**: Enable reps to showcase achievements and build professional networks
- Rep profile creation with:
  - Career stats (total earnings, top achievements, years in D2D)
  - Achievement badges and recognition uploads
  - Video introductions (60-second pitch about sales style/personality)
  - Preferred territories and compensation models
- Rep-to-rep networking and mentorship connections
- Organization following/saved opportunities
- Personal brand building tools

### Phase 3: Real-Time Communication & Applications
**Goal**: Streamline the application and recruitment process
- In-app messaging between reps and organizations
- Application tracking dashboard for reps
- Organization applicant management system
- Interview scheduling integration
- Automated application status updates
- Rep verification system (background checks, references)

### Phase 4: Community & Gamification
**Goal**: Build engaged D2D sales community with retention tools
- Leaderboards (weekly/monthly earnings, door knocks, close rates)
- Achievement unlocks and virtual rewards
- Sales challenges and competitions
- Community forums and discussion boards
- Training resources and best practice sharing
- Referral rewards for bringing quality reps/orgs to platform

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
- **Data Storage**: PostgreSQL database persistence via DbStorage class using Drizzle ORM (replaced MemStorage for production data persistence)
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