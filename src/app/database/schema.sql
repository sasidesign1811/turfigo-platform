-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enable Row Level Security
ALTER DATABASE postgres SET row_security = on;

-- Create custom types
CREATE TYPE user_role AS ENUM ('turf_owner', 'manager', 'ground_staff');
CREATE TYPE booking_status AS ENUM ('confirmed', 'pending', 'completed', 'cancelled');
CREATE TYPE payment_status AS ENUM ('paid', 'partial', 'pending');
CREATE TYPE turf_status AS ENUM ('active', 'maintenance', 'inactive');
CREATE TYPE staff_status AS ENUM ('active', 'inactive', 'on_leave');
CREATE TYPE customer_status AS ENUM ('active', 'inactive');

-- Profiles table (extends auth.users)
CREATE TABLE public.profiles (
    id UUID REFERENCES auth.users(id) PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    avatar_url TEXT,
    role user_role NOT NULL DEFAULT 'ground_staff',
    business_name TEXT,
    business_id UUID,
    permissions TEXT[] DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Businesses table
CREATE TABLE public.businesses (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    name TEXT NOT NULL,
    owner_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    address TEXT,
    phone TEXT,
    email TEXT,
    settings JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Update profiles to reference businesses
ALTER TABLE public.profiles ADD CONSTRAINT fk_business_id 
    FOREIGN KEY (business_id) REFERENCES public.businesses(id) ON DELETE SET NULL;

-- Turfs table
CREATE TABLE public.turfs (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    business_id UUID REFERENCES public.businesses(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    type TEXT NOT NULL,
    size TEXT NOT NULL,
    price_per_hour DECIMAL(10,2) NOT NULL,
    features TEXT[] DEFAULT '{}',
    status turf_status DEFAULT 'active',
    image_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Customers table
CREATE TABLE public.customers (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    business_id UUID REFERENCES public.businesses(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT,
    total_bookings INTEGER DEFAULT 0,
    total_spent DECIMAL(10,2) DEFAULT 0,
    last_booking_date DATE,
    status customer_status DEFAULT 'active',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    UNIQUE(business_id, phone)
);

-- Staff table
CREATE TABLE public.staff (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    business_id UUID REFERENCES public.businesses(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT,
    role TEXT NOT NULL,
    department TEXT,
    salary DECIMAL(10,2),
    experience INTEGER,
    skills TEXT[] DEFAULT '{}',
    rating DECIMAL(2,1),
    performance_score INTEGER,
    status staff_status DEFAULT 'active',
    join_date DATE NOT NULL,
    avatar_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    UNIQUE(business_id, phone)
);

-- Bookings table
CREATE TABLE public.bookings (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    business_id UUID REFERENCES public.businesses(id) ON DELETE CASCADE NOT NULL,
    turf_id UUID REFERENCES public.turfs(id) ON DELETE CASCADE NOT NULL,
    customer_id UUID REFERENCES public.customers(id) ON DELETE CASCADE NOT NULL,
    date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    duration INTEGER NOT NULL, -- in minutes
    total_amount DECIMAL(10,2) NOT NULL,
    advance_amount DECIMAL(10,2) DEFAULT 0,
    remaining_amount DECIMAL(10,2) DEFAULT 0,
    status booking_status DEFAULT 'confirmed',
    payment_status payment_status DEFAULT 'pending',
    payment_method TEXT,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create indexes for better performance
CREATE INDEX idx_profiles_business_id ON public.profiles(business_id);
CREATE INDEX idx_turfs_business_id ON public.turfs(business_id);
CREATE INDEX idx_customers_business_id ON public.customers(business_id);
CREATE INDEX idx_staff_business_id ON public.staff(business_id);
CREATE INDEX idx_bookings_business_id ON public.bookings(business_id);
CREATE INDEX idx_bookings_date ON public.bookings(date);
CREATE INDEX idx_bookings_turf_date ON public.bookings(turf_id, date);

-- Row Level Security Policies

-- Profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own profile" ON public.profiles
    FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.profiles
    FOR UPDATE USING (auth.uid() = id);

-- Businesses
ALTER TABLE public.businesses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Business owners can manage their business" ON public.businesses
    FOR ALL USING (
        owner_id = auth.uid() OR 
        EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE id = auth.uid() AND business_id = businesses.id
        )
    );

-- Turfs
ALTER TABLE public.turfs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Business members can manage turfs" ON public.turfs
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE id = auth.uid() AND business_id = turfs.business_id
        )
    );

-- Customers
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Business members can manage customers" ON public.customers
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE id = auth.uid() AND business_id = customers.business_id
        )
    );

-- Staff
ALTER TABLE public.staff ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Business members can manage staff" ON public.staff
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE id = auth.uid() AND business_id = staff.business_id
        )
    );

-- Bookings
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Business members can manage bookings" ON public.bookings
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE id = auth.uid() AND business_id = bookings.business_id
        )
    );

-- Functions and Triggers

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = TIMEZONE('utc'::text, NOW());
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for updated_at
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_businesses_updated_at BEFORE UPDATE ON public.businesses
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_turfs_updated_at BEFORE UPDATE ON public.turfs
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_customers_updated_at BEFORE UPDATE ON public.customers
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_staff_updated_at BEFORE UPDATE ON public.staff
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_bookings_updated_at BEFORE UPDATE ON public.bookings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to automatically create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
    INSERT INTO public.profiles (id, email, full_name, role, business_name, permissions)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'full_name', 'New User'),
        COALESCE(NEW.raw_user_meta_data->>'role', 'ground_staff')::user_role,
        NEW.raw_user_meta_data->>'business_name',
        CASE 
            WHEN NEW.raw_user_meta_data->>'role' = 'turf_owner' THEN ARRAY['all']
            WHEN NEW.raw_user_meta_data->>'role' = 'manager' THEN ARRAY['bookings', 'customers', 'staff', 'reports_basic', 'turfs']
            ELSE ARRAY['checkin', 'payments', 'bookings_view']
        END
    );
    RETURN NEW;
END;
$$;

-- Trigger for new user signup
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Function to update customer stats when booking changes
CREATE OR REPLACE FUNCTION update_customer_stats()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    -- Update customer total bookings and spent
    UPDATE public.customers 
    SET 
        total_bookings = (
            SELECT COUNT(*) FROM public.bookings 
            WHERE customer_id = COALESCE(NEW.customer_id, OLD.customer_id)
            AND status = 'completed'
        ),
        total_spent = (
            SELECT COALESCE(SUM(total_amount), 0) FROM public.bookings 
            WHERE customer_id = COALESCE(NEW.customer_id, OLD.customer_id)
            AND payment_status = 'paid'
        ),
        last_booking_date = (
            SELECT MAX(date) FROM public.bookings 
            WHERE customer_id = COALESCE(NEW.customer_id, OLD.customer_id)
        )
    WHERE id = COALESCE(NEW.customer_id, OLD.customer_id);
    
    RETURN COALESCE(NEW, OLD);
END;
$$;

-- Trigger to update customer stats
CREATE TRIGGER update_customer_stats_trigger
    AFTER INSERT OR UPDATE OR DELETE ON public.bookings
    FOR EACH ROW EXECUTE FUNCTION update_customer_stats();

-- Insert sample data for demo purposes
INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, created_at, updated_at, raw_user_meta_data)
VALUES 
    ('11111111-1111-1111-1111-111111111111', 'owner@elitesports.com', crypt('password', gen_salt('bf')), NOW(), NOW(), NOW(), '{"full_name": "Rajesh Patel", "role": "turf_owner", "business_name": "Elite Sports Complex"}'),
    ('22222222-2222-2222-2222-222222222222', 'manager@elitesports.com', crypt('password', gen_salt('bf')), NOW(), NOW(), NOW(), '{"full_name": "Priya Singh", "role": "manager"}'),
    ('33333333-3333-3333-3333-333333333333', 'staff@elitesports.com', crypt('password', gen_salt('bf')), NOW(), NOW(), NOW(), '{"full_name": "Amit Kumar", "role": "ground_staff"}')
ON CONFLICT (email) DO NOTHING;