# Capital Bankers - Banking Platform

## Overview
Capital Bankers is a comprehensive digital banking platform built with modern web technologies. It provides full-featured banking services including account management, transfers, wire transfers, cryptocurrency trading, bill payments, and administrative controls. The platform now includes 9 advanced feature modules: security center (2FA, SMS verification), financial health scoring, AI-powered insights, loan management, advanced credit card controls, investment portfolio tracking, goal tracking, and gamified financial learning. The platform supports both PostgreSQL and MySQL databases with a focus on security, user experience, and mobile-first design.

## Recent Changes (July 2025)
✓ Implemented comprehensive multi-tiered admin approval system for enhanced security
✓ Added approval requirements for all high-value and external deposit transactions
✓ Created tiered approval thresholds:
  - Transfers: $5,000+ (standard), $10,000+ (enhanced)
  - Bill payments: $2,500+ (standard), $5,000+ (enhanced)
  - All wire transfers, crypto transactions, and external deposits require approval
✓ Enhanced admin dashboard with centralized approval management
✓ Implemented approval workflow with status tracking and admin notes
✓ Added comprehensive transaction logging and audit trails
✓ Successfully implemented all advanced features from user requirements:
  - Advanced security features (2FA, SMS verification) with gamified badge system
  - Loan and credit card management modules with full application workflow
  - Investment portfolio tracking with real-time market insights
  - Advanced analytics and reporting dashboard with AI-powered insights
  - Interactive crypto portfolio visualization with market insights
  - Personalized financial coaching chatbot with animated interactions
  - AI-powered financial risk assessment dashboard
  - One-click international money transfer with currency comparison
✓ Updated navigation system to include all 8 new advanced feature modules
✓ Enhanced user experience with comprehensive banking feature set
✓ Professional KYC Verification System Implementation - COMPLETED
  - Modified new account creation to start with $0.00 balance instead of $1000
  - Added comprehensive KYC database schema with personal and document fields
  - Created professional 3-step KYC verification component with document upload
  - Implemented KYC status tracking (pending, requires_review, verified, rejected)
  - Added admin KYC approval/rejection endpoints for compliance management
  - Enhanced navigation with KYC verification link in Security section
  - Built dedicated KYC verification page with responsive design
  - Added KYC status cards and alerts throughout the application
  - Fixed database schema issues preventing login functionality
  - Implemented working file upload system with validation (size/type checks)
  - Added interactive upload buttons with proper user feedback
  - Enhanced error handling and toast notifications for better UX
  - System fully tested and confirmed working by user
✓ **LATEST: Added 5 Comprehensive Advanced Banking Functions - COMPLETED**
  - AI Financial Advisor: Full-featured AI chatbot with personalized recommendations
  - Smart Budgeting: Advanced budget management with AI insights and goal tracking
  - Advanced Fraud Detection: Real-time fraud monitoring with ML-powered alerts
  - Real-time Notifications: Live notification system with customizable preferences
  - Expense Tracking: Comprehensive expense management with receipt scanning and analytics
  - Added new "Advanced Functions" navigation section with all 5 features
  - Each feature includes multiple tabs, detailed analytics, and interactive elements
  - All features fully responsive and integrated with existing banking platform
  - Navigation system updated to include all advanced banking functions

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite for fast development and optimized production builds
- **Styling**: Tailwind CSS with custom banking theme
- **UI Components**: Radix UI primitives with shadcn/ui design system
- **State Management**: TanStack Query for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Mobile Support**: Responsive design with dedicated mobile components

### Backend Architecture
- **Runtime**: Node.js with Express.js server
- **Language**: TypeScript with ES modules
- **Session Management**: Express sessions with secure cookie configuration
- **Authentication**: Bcrypt for password hashing with role-based access control
- **API Design**: RESTful endpoints with consistent error handling

### Data Storage Solutions
- **Primary Database**: PostgreSQL (with MySQL compatibility layer)
- **ORM**: Drizzle ORM for type-safe database operations
- **Migrations**: Drizzle Kit for schema management
- **Connection Pooling**: Neon serverless for PostgreSQL, mysql2 for MySQL
- **Database Flexibility**: Dual configuration supporting both PostgreSQL and MySQL deployments

### Authentication and Authorization
- **Session-based Authentication**: Server-side sessions with httpOnly cookies
- **Password Security**: Bcrypt hashing with salt rounds
- **Role-based Access**: User, admin, and super_admin roles
- **Security Features**: 
  - Two-factor authentication support
  - Account status management (active/suspended)
  - Card management permissions per user

## Key Components

### Banking Core Features
- **Account Management**: Multi-account support (checking, savings, business)
- **Money Transfers**: Internal transfers between user accounts
- **Wire Transfers**: Domestic and international wire transfer processing
- **Bill Payments**: Payee management and bill payment processing
- **Cryptocurrency**: Integrated crypto wallet and trading functionality
- **Debit Cards**: Card ordering, management, and controls

### Advanced Feature Modules (9 Well-Separated Modules)
- **Security Center**: Two-factor authentication with QR codes, SMS verification, security activity logs, and comprehensive security scoring
- **Financial Health Scoring**: AI-powered financial wellness assessment with personalized recommendations and achievement system
- **Loan Management**: Complete loan application system, payment tracking, loan calculator, and status monitoring
- **Advanced Credit Cards**: Real-time card controls, spending analytics, rewards tracking, and transaction categorization
- **Investment Portfolio**: Portfolio tracking, performance analytics, asset allocation monitoring, and market insights
- **Goal Tracking**: Financial goal creation, progress monitoring, contribution tracking, and milestone achievements
- **Gamified Learning**: Interactive financial education with tutorials, points system, achievements, badges, and leaderboards
- **AI-Powered Insights**: Spending pattern analysis, smart recommendations, and personalized financial advice
- **Administrative Oversight**: Enhanced admin tools for monitoring all advanced features across user accounts

### Third-party Integrations
- **Payment Processors**: Zelle and PayPal deposit integration
- **Crypto Services**: Real-time price feeds and wallet generation
- **Wire Transfer Fees**: Third-party payment processing for transfer fees
- **AI Assistant**: Built-in financial advisory chatbot

### Administrative System
- **User Management**: Admin controls for user accounts and permissions
- **Transaction Monitoring**: Admin oversight of all financial transactions
- **System Settings**: Configurable platform parameters
- **Audit Logging**: Comprehensive logging of administrative actions

### Mobile Experience
- **Mobile-first Design**: Responsive components optimized for mobile devices
- **Mobile Navigation**: Bottom navigation bar for mobile users
- **Quick Actions**: Mobile-optimized transfer and payment flows
- **Touch-friendly UI**: Large buttons and simplified forms for mobile interaction

## Data Flow

### Transaction Processing
1. User initiates transaction through UI forms
2. Frontend validates input using Zod schemas
3. Backend receives request and validates session/permissions
4. Transaction data is stored in database with status tracking
5. Real-time updates are reflected in user dashboard

### Authentication Flow
1. User submits login credentials
2. Backend validates against stored bcrypt hash
3. Session is created and stored server-side
4. Client receives session cookie for subsequent requests
5. Protected routes verify session before serving content

### Database Operations
1. All database operations use Drizzle ORM for type safety
2. Migrations are managed through Drizzle Kit
3. Connection pooling optimizes database performance
4. Dual database support allows PostgreSQL or MySQL deployment

## External Dependencies

### Production Dependencies
- **Database**: Neon serverless PostgreSQL or MySQL 8.0+
- **Payment APIs**: PayPal SDK for payment processing
- **Crypto APIs**: CoinGecko for real-time cryptocurrency prices
- **UI Library**: Extensive Radix UI component suite

### Development Tools
- **TypeScript**: Full type safety across frontend and backend
- **ESBuild**: Fast production bundling
- **Vite**: Development server with hot module replacement
- **Drizzle Kit**: Database schema management and migrations

### Security Dependencies
- **Bcrypt**: Password hashing and verification
- **Express Session**: Secure session management
- **CORS**: Cross-origin resource sharing configuration

## Deployment Strategy

### Production Build
- Frontend builds to optimized static assets via Vite
- Backend bundles to single Node.js file via ESBuild
- All assets are served from single Express server

### Database Deployment
- **PostgreSQL**: Configured for Neon serverless deployment
- **MySQL**: Alternative configuration for cPanel hosting environments
- **Environment Variables**: DATABASE_URL determines database connection

### Environment Configuration
- Development: Local database with hot reloading
- Production: Environment variables for database, session secrets, and API keys
- Hosting: Compatible with Node.js hosting providers (Replit, cPanel, VPS)

### cPanel Specific Deployment
- MySQL database setup through cPanel interface
- File upload via cPanel file manager
- Node.js app configuration through hosting control panel
- SSL certificate configuration for secure transactions

The platform is designed for scalability and can be deployed on various hosting environments from development (Replit) to production (cPanel, VPS, cloud providers).