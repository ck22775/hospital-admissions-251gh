-- Fix database function security by adding proper search_path settings
-- This prevents schema injection attacks by ensuring functions only access the public schema

-- Update is_user_absent function
CREATE OR REPLACE FUNCTION public.is_user_absent(_user_id uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER SET search_path = 'public'
AS $function$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = _user_id 
    AND absent_from IS NOT NULL 
    AND absent_to IS NOT NULL
    AND CURRENT_DATE BETWEEN absent_from AND absent_to
  );
$function$;

-- Update get_absent_users_by_role function
CREATE OR REPLACE FUNCTION public.get_absent_users_by_role(_role user_role)
 RETURNS TABLE(user_id uuid, full_name text, absent_from date, absent_to date, absence_reason text)
 LANGUAGE sql
 STABLE SECURITY DEFINER SET search_path = 'public'
AS $function$
  SELECT p.id, p.full_name, p.absent_from, p.absent_to, p.absence_reason
  FROM public.profiles p
  JOIN public.user_roles ur ON p.id = ur.user_id
  WHERE ur.role = _role
  AND p.absent_from IS NOT NULL 
  AND p.absent_to IS NOT NULL
  AND CURRENT_DATE BETWEEN p.absent_from AND p.absent_to;
$function$;

-- Update get_effective_user_roles function
CREATE OR REPLACE FUNCTION public.get_effective_user_roles(_user_id uuid)
 RETURNS TABLE(role user_role, is_delegated boolean, delegator_name text)
 LANGUAGE sql
 STABLE SECURITY DEFINER SET search_path = 'public'
AS $function$
  -- Get regular roles
  SELECT ur.role, false as is_delegated, null::text as delegator_name
  FROM public.user_roles ur
  WHERE ur.user_id = _user_id
  
  UNION
  
  -- Get delegated roles that are currently active
  SELECT rd.delegated_role as role, true as is_delegated, p.full_name as delegator_name
  FROM public.role_delegations rd
  JOIN public.profiles p ON p.id = rd.delegator_id
  WHERE rd.delegate_id = _user_id
  AND rd.is_active = true
  AND CURRENT_DATE BETWEEN rd.delegation_start AND rd.delegation_end;
$function$;

-- Update manage_role_delegations function
CREATE OR REPLACE FUNCTION public.manage_role_delegations()
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER SET search_path = 'public'
AS $function$
BEGIN
  -- Deactivate delegations where the delegator is no longer absent
  UPDATE public.role_delegations
  SET is_active = false
  WHERE is_active = true
  AND delegator_id NOT IN (
    SELECT id FROM public.profiles
    WHERE absent_from IS NOT NULL 
    AND absent_to IS NOT NULL
    AND CURRENT_DATE BETWEEN absent_from AND absent_to
  );
  
  -- Activate delegations where the delegator is currently absent
  UPDATE public.role_delegations
  SET is_active = true
  WHERE is_active = false
  AND delegator_id IN (
    SELECT id FROM public.profiles
    WHERE absent_from IS NOT NULL 
    AND absent_to IS NOT NULL
    AND CURRENT_DATE BETWEEN absent_from AND absent_to
  )
  AND CURRENT_DATE BETWEEN delegation_start AND delegation_end;
END;
$function$;

-- Update get_user_roles function
CREATE OR REPLACE FUNCTION public.get_user_roles(_user_id uuid)
 RETURNS TABLE(role user_role)
 LANGUAGE sql
 STABLE SECURITY DEFINER SET search_path = 'public'
AS $function$
  SELECT ur.role
  FROM public.user_roles ur
  WHERE ur.user_id = _user_id;
$function$;

-- Update handle_new_user function
CREATE OR REPLACE FUNCTION public.handle_new_user()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER SET search_path = 'public'
AS $function$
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
$function$;

-- Update get_department_director_role function
CREATE OR REPLACE FUNCTION public.get_department_director_role(clinic_name text)
 RETURNS text
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER SET search_path = 'public'
AS $function$
BEGIN
  -- Map clinics to their respective department director roles
  CASE 
    WHEN clinic_name IN ('ΓΝΑΘΟΧΕΙΡΟΥΡΓΙΚΗ', 'ΓΝΑΘΟΧΕΙΡΟΥΡΓΙΚΗ ΚΛΙΝΙΚΗ') THEN
      RETURN 'dental_department_director';
    WHEN clinic_name IN (
      'Α ΠΑΘΟΛΟΓΙΚΗ', 'Β ΠΑΘΟΛΟΓΙΚΗ', 'ΑΙΜΑΤΟΛΟΓΙΚΗ', 'Γ ΠΑΘΟΛΟΓΙΚΗ',
      'ΓΑΣΤΡΕΝΤΕΡΟΛΟΓΙΚΗ', 'ΕΝΔΟΚΡΙΝΟΛΟΓΙΚΗ', 'ΚΑΡΔΙΟΛΟΓΙΚΗ', 'ΝΕΥΡΟΛΟΓΙΚΗ',
      'ΝΕΦΡΟΛΟΓΙΚΗ', 'ΟΓΚΟΛΟΓΙΚΗ', 'ΠΝΕΥΜΟΝΟΛΟΓΙΚΗ', 'ΡΕΥΜΑΤΟΛΟΓΙΚΗ', 'ΨΥΧΙΑΤΡΙΚΗ'
    ) THEN
      RETURN 'pathological_department_director';
    WHEN clinic_name IN (
      'Α ΧΕΙΡΟΥΡΓΙΚΗ', 'Α ΟΡΘΟΠΕΔΙΚΗ', 'Β ΟΡΘΟΠΕΔΙΚΗ', 'Β ΧΕΙΡΟΥΡΓΙΚΗ',
      'ΑΓΓΕΙΟΛΟΓΙΚΗ', 'ΔΕΡΜΑΤΟΛΟΓΙΚΗ', 'ΓΥΝΑΙΚΟΛΟΓΙΚΗ', 'ΘΩΡΑΚΟΧΕΙΡΟΥΡΓΙΚΗ',
      'ΝΕΥΡΟΧΕΙΡΟΥΡΓΙΚΗ', 'ΟΥΡΟΛΟΓΙΚΗ', 'ΟΦΘΑΛΜΟΛΟΓΙΚΗ', 'ΠΛΑΣΤΙΚΗ ΧΕΙΡΟΥΡΓΙΚΗ', 'ΩΡΛ'
    ) THEN
      RETURN 'surgical_department_director';
    ELSE
      RETURN 'laboratories_department_director'; -- Default for ΕΠΕΙΓΟΥΣΑ ΠΑΘΗΣΗ
  END CASE;
END;
$function$;

-- Update approve_user_account function
CREATE OR REPLACE FUNCTION public.approve_user_account(_user_id uuid, _role user_role)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER SET search_path = 'public'
AS $function$
BEGIN
  -- Update profile status to approved
  UPDATE public.profiles 
  SET account_status = 'approved' 
  WHERE id = _user_id;
  
  -- Insert the role for the user
  INSERT INTO public.user_roles (user_id, role)
  VALUES (_user_id, _role)
  ON CONFLICT (user_id, role) DO NOTHING;
END;
$function$;

-- Update is_admin function
CREATE OR REPLACE FUNCTION public.is_admin(_user_id uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER SET search_path = 'public'
AS $function$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles 
    WHERE user_id = _user_id AND role = 'admin'
  );
$function$;

-- Update reject_user_account function
CREATE OR REPLACE FUNCTION public.reject_user_account(_user_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER SET search_path = 'public'
AS $function$
BEGIN
  -- Update profile status to rejected
  UPDATE public.profiles 
  SET account_status = 'rejected' 
  WHERE id = _user_id;
END;
$function$;