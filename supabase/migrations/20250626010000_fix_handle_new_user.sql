
-- Update the handle_new_user function to properly handle requested_role and auto-approve admins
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
  
  -- Insert profile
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
