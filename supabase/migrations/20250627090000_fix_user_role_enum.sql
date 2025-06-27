
-- Drop existing problematic policies first
DROP POLICY IF EXISTS "Users can view their own roles" ON public.user_roles;
DROP POLICY IF EXISTS "Service role can manage roles" ON public.user_roles;

-- Drop the existing enum if it exists (to recreate it properly)
DROP TYPE IF EXISTS user_role CASCADE;

-- Create the user_role enum
CREATE TYPE user_role AS ENUM (
    'admin',
    'hospital_director',
    'surgical_department_director',
    'pathological_department_director',
    'laboratories_department_director',
    'dental_department_director',
    'clinic_director_aimat',
    'clinic_director_apath',
    'clinic_director_bpath',
    'clinic_director_gastr',
    'clinic_director_derm',
    'clinic_director_endokr',
    'clinic_director_kard',
    'clinic_director_neur',
    'clinic_director_nefr',
    'clinic_director_ogk',
    'clinic_director_pneum',
    'clinic_director_reum',
    'clinic_director_psych',
    'clinic_director_aggx',
    'clinic_director_aorth',
    'clinic_director_axeir',
    'clinic_director_borth',
    'clinic_director_bxeir',
    'clinic_director_gyn',
    'clinic_director_thrx',
    'clinic_director_nrx',
    'clinic_director_our',
    'clinic_director_ofth',
    'clinic_director_plast',
    'clinic_director_orl',
    'clinic_director_gnath',
    'clinic_director_epakt',
    'doctor_aimat',
    'doctor_apath',
    'doctor_bpath',
    'doctor_gastr',
    'doctor_derm',
    'doctor_endokr',
    'doctor_kard',
    'doctor_neur',
    'doctor_nefr',
    'doctor_ogk',
    'doctor_pneum',
    'doctor_reum',
    'doctor_psych',
    'doctor_aggx',
    'doctor_aorth',
    'doctor_axeir',
    'doctor_borth',
    'doctor_bxeir',
    'doctor_gyn',
    'doctor_thrx',
    'doctor_nrx',
    'doctor_our',
    'doctor_ofth',
    'doctor_plast',
    'doctor_orl',
    'doctor_gnath',
    'doctor_epakt',
    'receptionist'
);

-- Recreate tables with proper enum usage
DROP TABLE IF EXISTS public.user_roles CASCADE;
DROP TABLE IF EXISTS public.profiles CASCADE;

-- Create profiles table
CREATE TABLE public.profiles (
    id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    email text NOT NULL,
    full_name text,
    requested_role user_role,
    account_status text DEFAULT 'pending_approval',
    is_active boolean DEFAULT true,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    PRIMARY KEY (id)
);

-- Create user_roles table
CREATE TABLE public.user_roles (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    role user_role NOT NULL,
    email text,
    assigned_by uuid,
    assigned_at timestamp with time zone DEFAULT now(),
    PRIMARY KEY (id),
    UNIQUE (user_id, role)
);

-- Enable RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Create a security definer function to avoid RLS recursion
CREATE OR REPLACE FUNCTION public.get_user_roles(_user_id uuid)
RETURNS TABLE(role user_role)
LANGUAGE sql
STABLE SECURITY DEFINER
AS $$
  SELECT ur.role
  FROM public.user_roles ur
  WHERE ur.user_id = _user_id;
$$;

-- Simple RLS policies that won't cause recursion
CREATE POLICY "Users can view their own roles" 
    ON public.user_roles 
    FOR SELECT 
    USING (auth.uid() = user_id);

CREATE POLICY "Service role can manage roles" 
    ON public.user_roles 
    FOR ALL 
    USING (auth.role() = 'service_role');

-- Recreate the handle_new_user function
DROP FUNCTION IF EXISTS public.handle_new_user() CASCADE;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    requested_role_value text;
BEGIN
    -- Get the requested role from user metadata
    requested_role_value := new.raw_user_meta_data ->> 'requested_role';
    
    -- Log for debugging
    RAISE LOG 'Creating profile for user %, requested role: %', new.id, requested_role_value;
    
    -- Insert profile with appropriate status
    INSERT INTO public.profiles (id, email, full_name, requested_role, account_status)
    VALUES (
        new.id,
        new.email,
        COALESCE(new.raw_user_meta_data ->> 'full_name', ''),
        CASE 
            WHEN requested_role_value IS NOT NULL THEN requested_role_value::user_role
            ELSE NULL
        END,
        CASE 
            WHEN requested_role_value = 'admin' THEN 'approved'
            ELSE 'pending_approval'
        END
    );
    
    -- If user requested admin role, automatically assign it
    IF requested_role_value = 'admin' THEN
        RAISE LOG 'Auto-approving admin user %', new.id;
        INSERT INTO public.user_roles (user_id, role)
        VALUES (new.id, 'admin'::user_role)
        ON CONFLICT (user_id, role) DO NOTHING;
    END IF;
    
    RETURN new;
EXCEPTION
    WHEN OTHERS THEN
        RAISE LOG 'Error in handle_new_user: %', SQLERRM;
        RETURN new; -- Don't block user creation
END;
$$;

-- Recreate the trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
