# RepLink - Sales Representative Platform

## Overview
RepLink is a full-stack TypeScript web application connecting top sales representatives with premier opportunities. It features a React frontend and a Node.js/Express backend. The platform aims to be the go-to discovery platform for D2D sales, showcasing sales achievements, opportunities, and organizational highlights through an engaging, gamified interface. Key capabilities include gamified recognition, dynamic opportunity listings with rich media (logos, culture photos, verified earnings), and smart matching based on representative preferences. Future phases plan to introduce rep profiles, networking, in-app communication, application tracking, and advanced community gamification.

## User Preferences
Preferred communication style: Simple, everyday language.

## Recent Changes (November 9, 2025)
- **Profile Picture Upload System**: Implemented comprehensive avatar upload and display system. Representatives can upload profile pictures and organizations can upload logos, which are displayed throughout the platform (Messages, Account pages, Conversations). Built reusable AvatarUpload and AvatarWithFallback components with automatic initials fallback when no photo is uploaded.
- **Messaging System Phase 2**: Implemented production-ready messaging with file attachment support. Organizations can now send onboarding documents, payscales, and PDFs directly to representatives through the messaging interface.
- **Database Schema Enhancement**: Extended schema with `participants`, `attachments`, and `reactions` tables. Added composite unique indexes on participants (conversationId, userId) and reactions (messageId, userId, emoji), plus foreign key constraint for lastReadMessageId with onDelete: "set null" for data integrity.
- **File Upload Security**: Implemented comprehensive security hardening including multer 50MB size limit to prevent DoS attacks, authorization checks to verify conversation participation before attachment access, and MIME type validation for supported file types (images, PDFs, Word, Excel).
- **File Attachment UI**: Built complete file upload interface with AttachmentCard (docs/PDFs) and ImageAttachment (images with lightbox) components. Features client-side validation, inline preview of pending uploads, toast feedback, and loading states.
- **Performance Optimization**: Attachments are returned with messages in a single query to avoid N+1 performance issues. Object storage URLs are generated server-side for secure access.
- **Read/Unread Status**: Implemented participant-based read tracking using lastReadMessageId. Unread counts are calculated by comparing message timestamps with each participant's last read position. Conversations are automatically marked as read when viewed. Legacy conversation handling ensures backward compatibility by creating participant records on-demand.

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
- **Messaging System**: Full-featured direct messaging between organizations and representatives. Messages page displays conversation list with participant info, last message preview, unread badges, and timestamps. ThreadView shows message history with correct alignment (user messages on right in orange bubbles, other messages on left in white/8 bubbles). Supports text messages, file attachments (images, PDFs, Word, Excel), and real-time updates via TanStack Query cache invalidation.
- **File Attachment System**: Organizations can share onboarding documents, payscales, and other files directly in conversations. Supports images (JPEG, PNG, GIF, WebP up to 10MB) and documents (PDF, Word, Excel up to 50MB). Images display with thumbnails and click-to-expand lightbox. Documents show with appropriate icons (red for PDFs, blue for other docs) and download buttons. Files stored securely in Replit Object Storage with access control verification.
- **Read/Unread Tracking**: Smart unread count system using participant records to track each user's last read message position. Conversations display unread badges showing number of new messages. Messages are automatically marked as read when viewing a conversation. Handles legacy conversations gracefully by creating participant records on-demand.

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