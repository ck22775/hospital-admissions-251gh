
-- First, let's check what's causing the issue and fix the handle_new_user function
-- The problem seems to be that the function isn't properly handling the requested_role from metadata

-- Drop and recreate the function with better error handling and logging
DROP FUNCTION IF EXISTS public.handle_new_user() CASCADE;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  requested_role_value text;
  profile_id uuid;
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
    RAISE;
END;
$$;

-- Recreate the trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Also, let's check if there are any RLS policy issues with user_roles table
-- and create a simple policy that doesn't cause recursion
DROP POLICY IF EXISTS "Users can view their own roles" ON public.user_roles;
DROP POLICY IF EXISTS "Users can manage their own roles" ON public.user_roles;

-- Create simple RLS policies for user_roles
CREATE POLICY "Users can view their own roles" 
  ON public.user_roles 
  FOR SELECT 
  USING (auth.uid() = user_id);

-- Only allow service role to insert/update/delete roles (admins will use RPC functions)
CREATE POLICY "Service role can manage roles" 
  ON public.user_roles 
  FOR ALL 
  USING (auth.role() = 'service_role');
