# RepLink - Sales Representative Platform

## Overview
RepLink is a full-stack TypeScript web application connecting top sales representatives with premier opportunities. It features a React frontend and a Node.js/Express backend. The platform aims to be the go-to discovery platform for D2D sales, showcasing sales achievements, opportunities, and organizational highlights through an engaging, gamified interface. Key capabilities include gamified recognition, dynamic opportunity listings with rich media (logos, culture photos, verified earnings), and smart matching based on representative preferences. Future phases plan to introduce rep profiles, networking, in-app communication, application tracking, and advanced community gamification.

## User Preferences
Preferred communication style: Simple, everyday language.

## Recent Changes (November 8, 2025)
- **Critical Bug Fix**: Fixed email field not being saved during user registration. The `createUser` methods in both `MemStorage` and `DbStorage` were missing the email field in the database insert operation, causing all registrations to fail with duplicate key errors.
- **Security Enhancement**: Removed debug logging that was recording plaintext passwords in server logs during registration.
- **Error Handling**: Added proper 400 error responses for duplicate email and username constraints instead of generic 500 errors.
- **Accessibility Improvement**: Added explicit `name` attributes to all form inputs in SignupDialog and LoginDialog for better accessibility and testing compatibility with automated tools.

## System Architecture

### UI/UX Decisions
RepLink utilizes a modern, engaging card-based layout with a strong emphasis on visual impact. Key UI/UX decisions include:
- **Consistent Design System**: Radix UI primitives and shadcn/ui components for a unified look and feel.
- **Styling**: Tailwind CSS with custom design tokens and CSS variables.
- **Visual Features**: Hero carousels, recognition cards with community images, interactive culture photo carousels, and verified earnings badges.
- **Typography**: Custom font stack (Bebas Neue, Space Grotesk, Inter) for distinct branding.
- **Responsiveness**: Mobile-first design principles with responsive grid layouts for optimal viewing across devices.
- **Animations**: Framer Motion for smooth transitions and micro-interactions to enhance user experience.

### Technical Implementations
- **Frontend**: React 18 with TypeScript and Vite for rapid development and optimized builds. State management is handled by TanStack Query for server state, and Wouter for lightweight routing.
- **Backend**: Node.js with Express.js, written in TypeScript. It provides RESTful APIs for data retrieval and manipulation.
- **Database Persistence**: PostgreSQL is used as the primary data store, managed by Drizzle ORM for type-safe interactions.
- **Object Storage**: Replit Object Storage is integrated for persistent cloud storage of uploaded files (logos, culture photos, verification documents, video introductions). Streaming uploads are implemented for large files like videos, directly piping to Google Cloud Storage.
- **Smart Matching Algorithm**: A `calculateMatchScore()` function assesses opportunity alignment (location, industry, compensation, earnings, travel) with representative preferences.
- **Verified Earnings Badge System**: Organizations can upload payout proofs, which are reviewed by administrators, leading to "Under Review" or "Verified" badges displayed on opportunity cards.
- **Video Introduction Feature**: Representatives can upload 60-second video pitches, streamed directly to object storage.

### Feature Specifications
- **Opportunity Listings**: Detailed cards display weekly earnings, location, duration, covered expenses, organization logos, culture photo carousels, and verified earnings badges.
- **Public Profiles**: Dedicated public profiles for organizations and representatives mirroring the account page design, displaying key metrics, galleries, and accomplishments.
- **Account Page Redesign**: Card-based layouts for both organization and representative accounts, showcasing relevant metrics, galleries (team/field photos), and accomplishments.
- **Rep Job Preferences**: Flexible preference settings including location, industry, compensation, minimum earnings, and travel willingness, used by the smart matching algorithm.
- **Application System**: Reps can apply up to 3 times per opportunity through ApplicationModal, which displays match scores, optional video introduction toggle, cover messages, and available start dates. Applications are tracked with status (pending, under_review, interview_requested, accepted, declined).
- **Notification System**: Real-time notifications delivered through NotificationBell component with unread badge counter. Orgs receive notifications when reps apply; reps receive notifications for status changes. Dropdown interface displays notification history with timestamps.
- **Application Management**: Organizations view received applications in their Account page Applications tab with Accept/Reject functionality. Applications show applicant details, status, cover messages, and timestamps. Email notifications sent to both parties on status changes.
- **Email Notifications**: Branded email notifications sent via Resend API when reps apply to opportunities and when orgs accept/reject applications. HTML templates match RepLink branding.

### System Design Choices
- **Full-stack TypeScript**: Ensures type safety across the entire application.
- **Modular Component Architecture**: Follows atomic design principles for reusability and maintainability.
- **Optimized Build Pipeline**: Separate client and server builds using esbuild for production efficiency.
- **Development Workflow**: Integrated Vite development server with Express API proxy for a streamlined development experience.
- **Scalability**: Designed with PostgreSQL and object storage to handle growing data and file storage needs.

## External Dependencies

- **@tanstack/react-query**: Server state management and caching.
- **wouter**: Lightweight React routing.
- **framer-motion**: Animation library.
- **@radix-ui/***: Accessible UI primitives.
- **tailwindcss**: Utility-first CSS framework.
- **drizzle-orm**: Type-safe SQL ORM for PostgreSQL.
- **@neondatabase/serverless**: Serverless PostgreSQL driver.
- **Replit Object Storage**: Persistent cloud storage for user uploads.
- **Google Cloud Storage**: Used for streaming video uploads.
- **Multer**: Middleware for handling `multipart/form-data` for file uploads.
- **Busboy**: Streaming parser for HTML form data (used for video uploads).
- **vite**: Fast build tool and development server.
- **typescript**: Static type checker.
- **esbuild**: JavaScript bundler.
- **nanoid**: Unique ID generation.
- **date-fns**: Date manipulation and formatting.
- **embla-carousel-react**: Carousel component.
- **cmdk**: Command palette functionality.
- **zod**: Schema validation (integrated with Drizzle).