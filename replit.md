# Materialized - Video Commerce Platform

## Overview

Materialized is a comprehensive video commerce platform that transforms regular videos into interactive shopping experiences. The application leverages AI-powered product recognition to automatically identify products within video content and enables creators to add interactive product overlays that viewers can click to purchase items. The platform supports affiliate link management, detailed analytics tracking, and embeddable video players for external websites.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The frontend is built using **React 18** with **TypeScript** and utilizes **Vite** as the build tool. The application follows a component-based architecture with the following key patterns:

- **UI Components**: Utilizes **shadcn/ui** components built on top of **Radix UI** primitives for consistent design
- **Styling**: **Tailwind CSS** with custom CSS variables for theming and responsive design
- **Typography**: **SCR-N Five** font for all headings across the platform with fallback to Aileron
- **State Management**: **React Query** (@tanstack/react-query) for server state management and caching
- **Routing**: **Wouter** for lightweight client-side routing
- **File Uploads**: **Uppy** integration for handling video file uploads with progress tracking

The frontend is organized into distinct pages (Dashboard, VideoLibrary, ProductInventory, Analytics, Affiliates, EmbedGenerator, MediaLibrary) with reusable components for video players, product overlays, and analytics charts. Typography uses SCR-N Five font for all headings across the platform.

### Backend Architecture
The backend follows a **Node.js Express** architecture with TypeScript support:

- **API Layer**: RESTful API endpoints organized in a routes module with comprehensive CRUD operations
- **Database Layer**: **Drizzle ORM** with **PostgreSQL** (via Neon Database) for type-safe database operations
- **Storage Layer**: Abstract storage interface with in-memory implementation for development, designed to be easily replaceable with production storage solutions
- **AI Integration**: **OpenAI GPT-4 Vision** integration for analyzing video frames and identifying products

The server implements middleware for request logging, error handling, and development-specific features like Vite integration.

### Data Storage Solutions
- **Primary Database**: PostgreSQL with Drizzle ORM providing type-safe schema definitions
- **Object Storage**: Google Cloud Storage integration for video file storage with ACL-based access control
- **Database Schema**: Comprehensive schema supporting users, videos, products, video-product relationships, affiliates, sales tracking, and analytics events

### Authentication and Authorization
The current implementation uses a mock authentication system with placeholder user management. The architecture is designed to easily integrate with production authentication providers. Object-level access control is implemented through a custom ACL system for managing file permissions.

### External Service Integrations
- **OpenAI API**: For AI-powered video analysis and product identification
- **Google Cloud Storage**: For scalable video file storage and delivery
- **Neon Database**: Serverless PostgreSQL for reliable data persistence
- **Uppy**: Client-side file upload handling with progress tracking and resumable uploads

The system architecture emphasizes modularity, type safety, and scalability, with clear separation of concerns between frontend and backend components. The AI integration enables automated product detection, while the affiliate system supports monetization through commission tracking and analytics. The visual design features a cohesive typography system using SCR-N Five for headings and maintains the updated brand color scheme with black backgrounds, white text, #eeeae3 as the primary color, and #885646 for interactive hover states and accent colors. Section backgrounds use #eeeae3/#dcd5cf highlighting.

## Current Status - Complete Brand Color Standardization
- **Global Color Update**: Completed comprehensive color scheme standardization from chocolate brown (#885646) to charcoal grey (#404040) across entire application
- **Component Consistency**: Updated all subscription plan borders, subheadings, icons, and dollar values with charcoal theme
- **User Interface Polish**: Applied charcoal color to user profile thumbnails, subscription cards, and all interactive elements
- **Brand Cohesion**: Established consistent #404040/#303030 color palette with matching hover states throughout platform
- **Footer Integration**: Complete Footer menu styling with charcoal color scheme for all buttons, icons, and interactive elements

## Product Library Access Control (Updated January 2025)
- **Universal Product Access**: All authenticated users (regardless of subscription tier) can now add products to their own Product Library
- **Private Product Libraries**: Products are user-specific with userId association - no global product directory syncing occurs
- **Manual Entry Support**: Both regular inventory products and external products (with custom URLs) can be added without subscription requirements
- **Testing Environment**: Manually entered products remain private to each user's library, ideal for testing product entry and custom URLs

## Video Upload Limits & Global Library Import (October 2025)
- **Creator Tier Monthly Upload Limits**: Creator tier users are limited to 4 video uploads per month with automatic counter reset on the first day of each month
- **Upload Tracking**: System tracks `monthlyUploadCount` and `uploadCountResetDate` fields per user to enforce limits
- **Automatic Reset**: Upload count automatically resets to 0 at the start of each new month
- **Upgrade Path**: Brand and Publisher tiers have unlimited uploads, encouraging tier upgrades
- **Import to Global Library**: Users can pay $25 (via Stripe) to import private videos to the Global Media Library for worldwide visibility
- **Global Library Tracking**: Videos marked as global include `isGlobal` flag, `globalImportedAt` timestamp, and `globalImportPaymentId` for payment tracking
- **UI Indicators**: Upload limit banner displays current count (e.g., "2/4 videos uploaded this month") with reset date and upgrade link
- **Import Button**: Green globe icon button on video cards enables one-click import to global library with Stripe checkout
- **Payment Integration**: Stripe webhook automatically updates video status after successful payment completion