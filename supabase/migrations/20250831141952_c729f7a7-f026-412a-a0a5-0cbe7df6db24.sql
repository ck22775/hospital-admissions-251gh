-- Update the RLS policy to include clinic directors for viewing profiles for delegation
DROP POLICY IF EXISTS "Hospital directors can view profiles for delegation" ON public.profiles;

CREATE POLICY "Directors can view profiles for delegation" ON public.profiles
FOR SELECT
USING (
  -- Allow hospital directors, department directors, and clinic directors to view profiles
  (EXISTS (
    SELECT 1 FROM get_effective_user_roles(auth.uid()) eur
    WHERE eur.role = ANY (ARRAY[
      'hospital_director'::user_role,
      'deputy_hospital_director'::user_role,
      'pathological_department_director'::user_role,
      'surgical_department_director'::user_role,
      'dental_department_director'::user_role,
      'laboratories_department_director'::user_role,
      -- Clinic directors
      'clinic_director_aimat'::user_role,
      'clinic_director_apath'::user_role,
      'clinic_director_bpath'::user_role,
      'clinic_director_gastr'::user_role,
      'clinic_director_derm'::user_role,
      'clinic_director_endokr'::user_role,
      'clinic_director_kard'::user_role,
      'clinic_director_neur'::user_role,
      'clinic_director_nefr'::user_role,
      'clinic_director_ogk'::user_role,
      'clinic_director_pneum'::user_role,
      'clinic_director_reum'::user_role,
      'clinic_director_psych'::user_role,
      'clinic_director_aggx'::user_role,
      'clinic_director_aorth'::user_role,
      'clinic_director_axeir'::user_role,
      'clinic_director_borth'::user_role,
      'clinic_director_bxeir'::user_role,
      'clinic_director_gyn'::user_role,
      'clinic_director_thrx'::user_role,
      'clinic_director_nrx'::user_role,
      'clinic_director_our'::user_role,
      'clinic_director_ofth'::user_role,
      'clinic_director_plast'::user_role,
      'clinic_director_orl'::user_role,
      'clinic_director_gnath'::user_role,
      'clinic_director_epakt'::user_role
    ])
  ))
  AND account_status = 'approved'
  AND is_active = true
);