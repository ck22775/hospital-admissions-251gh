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
      'surgical_department_director',
      'pathological_department_director',
      'laboratories_department_director',
      'dental_department_director',
      'receptionist',
      -- All clinic director roles
      'clinic_director_aimat','clinic_director_apath','clinic_director_bpath','clinic_director_gastr',
      'clinic_director_derm','clinic_director_endokr','clinic_director_kard','clinic_director_neur',
      'clinic_director_nefr','clinic_director_ogk','clinic_director_pneum','clinic_director_reum',
      'clinic_director_psych','clinic_director_aggx','clinic_director_aorth','clinic_director_axeir',
      'clinic_director_borth','clinic_director_bxeir','clinic_director_gyn','clinic_director_thrx',
      'clinic_director_nrx','clinic_director_our','clinic_director_ofth','clinic_director_plast',
      'clinic_director_orl','clinic_director_gnath','clinic_director_epakt',
      -- All doctor roles
      'doctor_aimat','doctor_apath','doctor_bpath','doctor_gastr','doctor_derm','doctor_endokr',
      'doctor_kard','doctor_neur','doctor_nefr','doctor_ogk','doctor_pneum','doctor_reum',
      'doctor_psych','doctor_aggx','doctor_aorth','doctor_axeir','doctor_borth','doctor_bxeir',
      'doctor_gyn','doctor_thrx','doctor_nrx','doctor_our','doctor_ofth','doctor_plast',
      'doctor_orl','doctor_gnath','doctor_epakt'
    )
  )
);