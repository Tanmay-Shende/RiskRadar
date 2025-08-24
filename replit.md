# Risk Management Platform

## Overview

RiskShield is a comprehensive AI-powered risk management and fraud detection platform built with React and Express. The platform provides real-time transaction monitoring, rule-based fraud detection, automated workflows, and advanced analytics for financial institutions and payment processors. It features an interactive dashboard, customizable risk rules engine, case management system, and AI-powered insights to help organizations detect and prevent fraudulent activities while minimizing false positives.

## Recent Changes

### Rule Creation Dialog Reorganization (August 2025)
- **Enhanced Dialog Layout**: Restructured rule creation dialog from 95vw to max-w-6xl for better readability
- **Improved Field Organization**: 
  - Added Rule Configuration section with structured field layout
  - Organized fields in logical rows: Name/Type/Owner, Policy/Precedence/Dates, Description/Tags
  - Integrated activation and expiration date fields with proper validation
- **Rule Builder Enhancement**: Three-column layout with simplified modes and templates
- **JSX Structure Fixes**: Resolved all syntax errors and tag mismatch issues across TabsContent sections
- **Professional Visual Design**: Better spacing, clear hierarchy, and proper close functionality
- **Tab Structure Completion**: Added missing visualization and versions TabsContent sections

### Branding Updates (August 2025)
- **Complete Visa Branding Removal**: Removed all Visa-specific branding, logos, and references throughout the platform
- **Theme System Modernization**: 
  - Renamed "Nova Theme" to "Modern Theme" with updated CSS variables
  - Replaced @visa/nova-styles package references with generic platform styling
  - Updated theme toggle component to use "Modern" instead of "Visa Nova"
  - Converted nova-theme.css to modern-theme.css with platform-neutral naming
- **Generic Payment Network References**: Updated payment network references from specific brands to generic "Network A", "Network B", etc.
- **Documentation Updates**: Removed payment processor specific references in favor of generic "major payment networks"

### Decision as a Service Module 
- **Restructured Architecture**: Split into focused sub-pages for strategy creation vs dashboard/analytics
- **Enhanced Strategy Management**: Added templates, AI assistance, visual builders, and vendor import capabilities
- **Vendor Migration Support**: Implemented 9-vendor strategy import wizard with automated mapping and validation
- **Strategy Viewer Sub-Page**: Added comprehensive strategy viewing and management interface with advanced filtering
- **Left Navigation Integration**: Added all sub-modules to sidebar navigation with proper indentation and hierarchy
- **Cross-Navigation Enhancement**: Added quick navigation cards to all sub-modules for seamless module switching
- **Improved User Experience**: Enhanced sidebar scrollbar styling and inter-module navigation flow
- **Generic Platform Branding**: Maintained vendor-neutral branding throughout the Decision Service module

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern development practices
- **UI Components**: Radix UI primitives with shadcn/ui components for consistent design system
- **Styling**: Tailwind CSS with custom theme configuration supporting light/dark modes
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Drag & Drop**: @dnd-kit for interactive workflow builder and dashboard customization
- **Charts**: Recharts for data visualization and analytics
- **Build Tool**: Vite for fast development and optimized production builds

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript for full-stack type safety
- **API Design**: RESTful API with structured endpoint patterns
- **Authentication**: Session-based authentication with localStorage persistence
- **Data Layer**: In-memory storage with interface-based design for easy database migration
- **Middleware**: Request logging, error handling, and JSON parsing

### Database Design
- **ORM**: Drizzle ORM configured for PostgreSQL with type-safe schema definitions
- **Schema**: Structured tables for users, transactions, risk rules, alerts, and workflows
- **Data Models**: 
  - Users with role-based access and risk scoring
  - Transactions with comprehensive metadata (IP, location, device, payment method)
  - Risk rules with JSON-based conditions and configurable actions
  - Alerts with severity levels and status tracking
  - Workflows for automated risk response processes

### Key Features Architecture
- **Real-time Dashboard**: Customizable widgets with time-period filtering and AI insights
- **Risk Rules Engine**: Natural language rule creation with mock NLP processing
- **Transaction Monitoring**: Advanced filtering, sorting, and detailed analysis views
- **Case Management**: Investigation tracking with related transaction linking
- **Workflow Builder**: Visual drag-and-drop interface for risk response automation
- **Analytics**: Multiple visualization types with KPI tracking and performance metrics
- **AI Assistant**: Context-aware chatbot with mock response system for user guidance

### Security & Risk Features
- **Risk Scoring**: Multi-factor algorithmic assessment (0-100 scale)
- **Rule Categories**: Location, device, transaction, user profile, and velocity-based rules
- **Alert System**: Severity-based notifications with automated and manual review workflows
- **Fraud Detection**: Pattern recognition for account takeover, identity theft, and synthetic fraud
- **Geographic Monitoring**: Country and region-based risk assessment
- **Device Fingerprinting**: Browser and device characteristic analysis

## External Dependencies

### Core Dependencies
- **@neondatabase/serverless**: PostgreSQL database connectivity for Neon cloud database
- **@anthropic-ai/sdk**: AI integration for future Claude API implementation
- **@stripe/stripe-js & @stripe/react-stripe-js**: Payment processing integration

### UI & Visualization
- **@radix-ui/***: Comprehensive set of accessible UI primitives (dialogs, dropdowns, tabs, etc.)
- **recharts**: Charting library for dashboard analytics and KPI visualization
- **@dnd-kit/***: Drag and drop functionality for workflow builder and customizable layouts
- **lucide-react**: Modern icon library for consistent iconography

### Development Tools
- **drizzle-orm & drizzle-kit**: Type-safe ORM and database migration tools
- **@tanstack/react-query**: Server state management and caching
- **wouter**: Lightweight routing library
- **@hookform/resolvers**: Form validation with Zod schema integration
- **tailwindcss**: Utility-first CSS framework with custom theme support

### Development Environment
- **vite**: Fast build tool with HMR and optimized bundling
- **@replit/vite-plugin-***: Replit-specific plugins for theme management and development tools
- **typescript**: Static type checking across the entire stack
- **esbuild**: Fast JavaScript bundler for server-side builds

### Future Integrations
- **Payment Processors**: Designed to integrate with major payment networks and processors
- **External Risk APIs**: Architecture supports third-party risk scoring services
- **Compliance Systems**: Structured for PCI DSS and regulatory compliance integrations
- **Machine Learning**: Foundation for real-time ML model deployment and inference