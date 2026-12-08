# Turfigo Supabase Backend Setup

This guide will help you set up Supabase as the backend for your Turfigo turf management dashboard.

## Prerequisites

1. A Supabase account (sign up at [supabase.com](https://supabase.com))
2. Node.js and npm installed

## Setup Steps

### 1. Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign in
2. Click "New Project"
3. Choose your organization
4. Enter project details:
   - Name: `turfigo-backend`
   - Database Password: Choose a strong password
   - Region: Select closest to your users
5. Click "Create new project"

### 2. Get Your Project Credentials

1. Go to Settings → API in your Supabase dashboard
2. Copy the following values:
   - Project URL
   - anon public key

### 3. Install Supabase Dependencies

```bash
npm install @supabase/supabase-js
```

### 4. Configure Supabase Credentials

Open `/lib/supabase.ts` and replace the placeholder values with your actual Supabase credentials:

```typescript
// Replace these with your actual Supabase project credentials
const supabaseUrl = 'https://your-project-id.supabase.co'  // Replace with your project URL
const supabaseAnonKey = 'your-anon-key-here'              // Replace with your anon key
```

You can find these values in your Supabase dashboard under:
**Settings → API**

### 5. Set Up Database Schema

1. Go to the SQL editor in your Supabase dashboard
2. Copy the contents of `/database/schema.sql`
3. Paste and run the SQL commands

This will create:
- All necessary tables (profiles, businesses, turfs, bookings, customers, staff)
- Row Level Security policies
- Database functions and triggers
- Sample demo users

### 6. Verify Configuration

Make sure your `/lib/supabase.ts` file has your actual Supabase credentials:

```typescript
const supabaseUrl = 'https://abcdefgh.supabase.co'  // Your actual project URL
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIs...'  // Your actual anon key
```

**Important:** Never commit real API keys to public repositories. For production deployments, consider using environment variables or secure configuration management.

## Demo Accounts

The setup includes three demo accounts for testing:

### Turf Owner Account
- **Email**: `admin@gmail.com`
- **Password**: `Admin@2025`
- **Role**: Turf Owner (Full Access)

### Manager Account
- **Email**: `manager@gmail.com`
- **Password**: `Manager@2025`
- **Role**: Manager (Limited Access)

### Ground Staff Account
- **Email**: `staff@gmail.com`
- **Password**: `Staff@2025`
- **Role**: Ground Staff (Basic Access)

## Features Enabled

With Supabase integration, your app now has:

✅ **Real Authentication** - Secure user login/logout with sessions
✅ **User Profiles** - Role-based access control
✅ **Multi-tenant Support** - Multiple businesses can use the same system
✅ **Real-time Data** - Live updates across all connected clients
✅ **Data Persistence** - All data stored in PostgreSQL database
✅ **Row Level Security** - Users only see their own business data
✅ **Auto-generated APIs** - RESTful and real-time APIs
✅ **Database Functions** - Custom business logic in the database

## Database Structure

### Core Tables

1. **profiles** - User accounts and roles
2. **businesses** - Turf business information
3. **turfs** - Individual playing fields/courts
4. **customers** - Customer database with booking history
5. **staff** - Employee management with payroll
6. **bookings** - Reservations and scheduling

### Key Features

- **Row Level Security**: Users can only access data from their own business
- **Automatic Triggers**: Customer stats updated automatically when bookings change
- **User Management**: Automatic profile creation on signup
- **Data Validation**: Database-level constraints and types

## Testing the Integration

1. Start your development server:
   ```bash
   npm start
   ```

2. Navigate to the login screen
3. Use one of the demo accounts to log in
4. Verify that:
   - Login works correctly
   - Dashboard loads with real data
   - User profile shows correct information
   - Role-based permissions work

## Troubleshooting

### Common Issues

1. **Connection Error**: Verify your Supabase URL and API key
2. **Database Error**: Make sure you ran the schema.sql file
3. **Authentication Error**: Check that RLS policies are set up correctly
4. **Missing Data**: Verify the demo data was inserted properly

### Getting Help

- Check the Supabase documentation: [docs.supabase.com](https://docs.supabase.com)
- Review the database logs in your Supabase dashboard
- Check the browser console for client-side errors

## Next Steps

Now that Supabase is integrated, you can:

1. **Customize the schema** - Add more fields or tables as needed
2. **Set up real-time subscriptions** - Get live updates when data changes
3. **Add file storage** - Store turf images and user avatars
4. **Implement advanced features** - Email notifications, SMS alerts, etc.
5. **Deploy to production** - Your app is ready for real users!

## Security Notes

- Never expose your service role key in client-side code
- Always use Row Level Security for multi-tenant applications
- Regularly update your dependencies for security patches
- Consider enabling MFA for your Supabase project

Your Turfigo dashboard is now powered by a professional backend! 🚀