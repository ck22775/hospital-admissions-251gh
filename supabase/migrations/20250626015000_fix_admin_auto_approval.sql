
-- Drop the existing function first
DROP FUNCTION IF EXISTS public.handle_new_user();

-- Recreate the function with proper admin auto-approval logic
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  requested_role_value text;
BEGIN
  -- Get the requested role from user metadata
  requested_role_value := new.raw_user_meta_data ->> 'requested_role';
  
  -- Insert profile with appropriate status
  INSERT INTO public.profiles (id, email, full_name, requested_role, account_status)
  VALUES (
    new.id,
    new.email,
    COALESCE(new.raw_user_meta_data ->> 'full_name', ''),
    requested_role_value::user_role,
    CASE 
      WHEN requested_role_value = 'admin' THEN 'approved'
      ELSE 'pending_approval'
    END
  );
  
  -- If user requested admin role, automatically assign it
  IF requested_role_value = 'admin' THEN
    INSERT INTO public.user_roles (user_id, role)
    VALUES (new.id, 'admin'::user_role);
  END IF;
  
  RETURN new;
END;
$$;

-- Recreate the trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
