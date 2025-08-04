-- Add absence tracking fields to profiles table
ALTER TABLE public.profiles 
ADD COLUMN absent_from DATE NULL,
ADD COLUMN absent_to DATE NULL,
ADD COLUMN absence_reason TEXT NULL;

-- Create function to check if a user is currently absent
CREATE OR REPLACE FUNCTION public.is_user_absent(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = _user_id 
    AND absent_from IS NOT NULL 
    AND absent_to IS NOT NULL
    AND CURRENT_DATE BETWEEN absent_from AND absent_to
  );
$$;

-- Create function to get absent users by role
CREATE OR REPLACE FUNCTION public.get_absent_users_by_role(_role user_role)
RETURNS TABLE(user_id uuid, full_name text, absent_from date, absent_to date, absence_reason text)
LANGUAGE sql
STABLE SECURITY DEFINER
AS $$
  SELECT p.id, p.full_name, p.absent_from, p.absent_to, p.absence_reason
  FROM public.profiles p
  JOIN public.user_roles ur ON p.id = ur.user_id
  WHERE ur.role = _role
  AND p.absent_from IS NOT NULL 
  AND p.absent_to IS NOT NULL
  AND CURRENT_DATE BETWEEN p.absent_from AND p.absent_to;
$$;