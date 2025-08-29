-- Fix critical security vulnerability in admissions table
-- Replace overly permissive RLS policy with proper access controls

-- Drop the current overly permissive policy
DROP POLICY IF EXISTS "Users can view admissions" ON public.admissions;

-- Create a secure policy that only allows access to users who should see the data
CREATE POLICY "Secure admissions access" ON public.admissions
FOR SELECT 
USING (
  -- Users can see admissions they created
  auth.uid() = created_by
  OR
  -- Users with appropriate roles can see admissions based on their effective roles
  EXISTS (
    SELECT 1 
    FROM public.get_effective_user_roles(auth.uid()) eur
    WHERE eur.role IN (
      'admin',
      'hospital_director', 
      'deputy_hospital_director',
      'clinic_director',
      'pathological_department_director',
      'surgical_department_director',
      'laboratories_department_director',
      'dental_department_director',
      'doctor',
      'receptionist'
    )
  )
);