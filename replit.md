# Overview

This is a vending machine application built with a modern full-stack architecture. The system simulates a digital vending machine interface where users can browse products, add items to cart, process payments, and complete transactions. The application features a sleek, touch-friendly UI designed for kiosk-style interactions with smooth animations and a comprehensive product management system.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern component patterns
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: React Query (TanStack Query) for server state management and caching
- **UI Framework**: Radix UI components with shadcn/ui design system for accessible, customizable components
- **Styling**: Tailwind CSS with custom CSS variables for theming and responsive design
- **Animations**: Framer Motion for smooth transitions and interactive animations
- **Build Tool**: Vite for fast development and optimized production builds

## Backend Architecture
- **Runtime**: Node.js with Express.js framework for RESTful API endpoints
- **Language**: TypeScript with ES modules for modern JavaScript features
- **Data Layer**: Drizzle ORM for type-safe database operations and schema management
- **Storage**: In-memory storage implementation with interface for easy database migration
- **API Design**: RESTful endpoints for products and transactions with proper error handling

## Database Design
- **Schema**: PostgreSQL-compatible schema defined with Drizzle ORM
- **Tables**: 
  - Products table with pricing, inventory, and categorization
  - Transactions table for order tracking and payment processing
  - Transaction items table for detailed order line items
- **Current Implementation**: In-memory storage with sample data for development
- **Migration Ready**: Drizzle configuration prepared for PostgreSQL deployment

## Key Features
- **Multi-screen Flow**: Welcome → Product Selection → Payment → Processing → Success → Receipt
- **Cart Management**: Add/remove items with quantity tracking and real-time total calculation
- **Payment Processing**: Multiple payment methods (card, mobile, QR, cash) with simulated processing
- **Inventory Management**: Real-time stock tracking and validation
- **Receipt System**: Detailed transaction records with email capability
- **Touch Interface**: Optimized for touch interactions with large buttons and intuitive navigation

## Development Tools
- **Type Safety**: Full TypeScript coverage across frontend, backend, and shared schemas
- **Code Quality**: ESLint and TypeScript compiler checks
- **Development Experience**: Hot module replacement with Vite and Express integration
- **Path Aliases**: Configured import aliases for clean code organization

# External Dependencies

## UI and Styling
- **Radix UI**: Comprehensive set of accessible UI primitives for building the interface
- **Tailwind CSS**: Utility-first CSS framework for rapid styling and responsive design
- **Framer Motion**: Animation library for smooth transitions and interactive feedback
- **Lucide React**: Icon library providing consistent iconography throughout the application

## Data and State Management  
- **TanStack React Query**: Server state management with caching, synchronization, and background updates
- **Drizzle ORM**: Type-safe database toolkit for schema definition and query building
- **Zod**: Runtime type validation for API requests and data schemas

## Development and Build
- **Vite**: Next-generation frontend build tool with fast HMR and optimized builds
- **TypeScript**: Static type checking for enhanced developer experience and code reliability
- **PostCSS**: CSS processing for Tailwind and autoprefixer functionality

## Database (Configured)
- **PostgreSQL**: Production database configured via Drizzle (using Neon serverless)
- **Database URL**: Environment-based connection string for deployment flexibility

## Utility Libraries
- **clsx**: Conditional className utility for dynamic styling
- **date-fns**: Date manipulation and formatting utilities
- **nanoid**: Unique ID generation for transactions and entities