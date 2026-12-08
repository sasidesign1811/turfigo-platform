# Turfigo - Professional Turf Management Dashboard

A comprehensive web-based turf management platform that serves as a professional business management system for turf ground operations.

## Features

- **Role-based Authentication**: Support for Admin, Manager, and Staff roles
- **Real-time Dashboard**: Live booking management and analytics
- **Customer Management**: Complete customer database with booking history
- **Staff Management**: Employee oversight and performance tracking
- **Financial Reporting**: Comprehensive business analytics and reports
- **Booking System**: Advanced booking calendar with conflict detection
- **Modern Design**: Professional enterprise-grade UI with Product Sans typography

## Getting Started

### Prerequisites

- Node.js 18+ 
- A Supabase account and project

### Setup Instructions

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd turfigo
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up Supabase**
   
   a. Create a new project at [supabase.com](https://supabase.com)
   
   b. Go to Settings > API in your Supabase dashboard
   
   c. Copy your project URL and anon key
   
   d. The app will automatically use these credentials when you connect

4. **Set up the database**
   
   a. Go to the SQL Editor in your Supabase dashboard
   
   b. Copy and paste the contents of `/database/schema.sql`
   
   c. Run the SQL to create all tables, functions, and sample data

5. **Start the development server**
   ```bash
   npm run dev
   ```

## Demo Accounts

The app comes with pre-configured demo accounts for testing:

- **Owner**: admin@gmail.com / Admin@2025
- **Manager**: manager@gmail.com / Manager@2025
- **Staff**: staff@gmail.com / Staff@2025

## Database Schema

The application uses 6 core tables:

- **profiles**: User profiles with role-based permissions
- **businesses**: Business information and settings
- **turfs**: Turf/ground details and availability
- **customers**: Customer database with booking history
- **staff**: Employee management and performance data
- **bookings**: Complete booking management system

## Technology Stack

- **Frontend**: React + TypeScript + Tailwind CSS
- **Backend**: Supabase (PostgreSQL + Auth + Edge Functions)
- **UI Components**: shadcn/ui + Lucide React icons
- **Charts**: Recharts library
- **Authentication**: Supabase Auth with Row Level Security

## Project Structure

```
/components
  /common         # Shared UI components
  /screens        # Main application screens
  /ui            # shadcn/ui components
/lib             # Core utilities and configurations
/hooks           # Custom React hooks
/data            # Mock data for fallback
/database        # SQL schema and migrations
/styles          # Global CSS and theming
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.