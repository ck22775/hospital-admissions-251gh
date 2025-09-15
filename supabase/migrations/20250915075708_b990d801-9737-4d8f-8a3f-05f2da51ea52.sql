-- Add receptionist role to RLS policy so they can see confirmed admissions
DROP POLICY IF EXISTS "Restrict patient data to direct care providers" ON public.admissions;

CREATE POLICY "Restrict patient data to direct care providers" 
ON public.admissions 
FOR SELECT 
USING (
  -- Admission creator can see their own admissions
  (auth.uid() = created_by) 
  OR 
  -- Admin and hospital directors can see all
  (EXISTS (
    SELECT 1 FROM get_effective_user_roles(auth.uid()) eur
    WHERE eur.role = ANY (ARRAY['admin'::user_role, 'hospital_director'::user_role, 'deputy_hospital_director'::user_role])
  ))
  OR 
  -- Receptionists can see all confirmed admissions
  (EXISTS (
    SELECT 1 FROM get_effective_user_roles(auth.uid()) eur
    WHERE eur.role = 'receptionist'::user_role
  ) AND admissions.status = 'confirmed')
  OR 
  -- Department directors can see admissions from their departments
  (EXISTS (
    SELECT 1 FROM get_effective_user_roles(auth.uid()) eur
    WHERE (
      (eur.role = 'surgical_department_director'::user_role 
       AND admissions.clinic = ANY (ARRAY['axeir', 'aorth', 'borth', 'bxeir', 'aggx', 'derm', 'gyn', 'thrx', 'nrx', 'our', 'ofth', 'plast', 'orl']))
      OR 
      (eur.role = 'pathological_department_director'::user_role 
       AND admissions.clinic = ANY (ARRAY['apath', 'bpath', 'aimat', 'gpath', 'gastr', 'endokr', 'kard', 'neur', 'nefr', 'ogk', 'pneum', 'reum', 'psych']))
      OR 
      (eur.role = 'dental_department_director'::user_role 
       AND admissions.clinic = 'gnath')
      OR 
      (eur.role = 'laboratories_department_director'::user_role 
       AND admissions.clinic = 'epakt')
    )
  ))
  OR 
  -- Clinic directors can see admissions from their specific clinic
  (EXISTS (
    SELECT 1 FROM get_effective_user_roles(auth.uid()) eur
    WHERE (
      (eur.role = 'clinic_director_aimat'::user_role AND admissions.clinic = 'aimat')
      OR (eur.role = 'clinic_director_apath'::user_role AND admissions.clinic = 'apath')
      OR (eur.role = 'clinic_director_bpath'::user_role AND admissions.clinic = 'bpath')
      OR (eur.role = 'clinic_director_gastr'::user_role AND admissions.clinic = 'gastr')
      OR (eur.role = 'clinic_director_derm'::user_role AND admissions.clinic = 'derm')
      OR (eur.role = 'clinic_director_endokr'::user_role AND admissions.clinic = 'endokr')
      OR (eur.role = 'clinic_director_kard'::user_role AND admissions.clinic = 'kard')
      OR (eur.role = 'clinic_director_neur'::user_role AND admissions.clinic = 'neur')
      OR (eur.role = 'clinic_director_nefr'::user_role AND admissions.clinic = 'nefr')
      OR (eur.role = 'clinic_director_ogk'::user_role AND admissions.clinic = 'ogk')
      OR (eur.role = 'clinic_director_pneum'::user_role AND admissions.clinic = 'pneum')
      OR (eur.role = 'clinic_director_reum'::user_role AND admissions.clinic = 'reum')
      OR (eur.role = 'clinic_director_psych'::user_role AND admissions.clinic = 'psych')
      OR (eur.role = 'clinic_director_aggx'::user_role AND admissions.clinic = 'aggx')
      OR (eur.role = 'clinic_director_aorth'::user_role AND admissions.clinic = 'aorth')
      OR (eur.role = 'clinic_director_axeir'::user_role AND admissions.clinic = 'axeir')
      OR (eur.role = 'clinic_director_borth'::user_role AND admissions.clinic = 'borth')
      OR (eur.role = 'clinic_director_bxeir'::user_role AND admissions.clinic = 'bxeir')
      OR (eur.role = 'clinic_director_gyn'::user_role AND admissions.clinic = 'gyn')
      OR (eur.role = 'clinic_director_thrx'::user_role AND admissions.clinic = 'thrx')
      OR (eur.role = 'clinic_director_nrx'::user_role AND admissions.clinic = 'nrx')
      OR (eur.role = 'clinic_director_our'::user_role AND admissions.clinic = 'our')
      OR (eur.role = 'clinic_director_ofth'::user_role AND admissions.clinic = 'ofth')
      OR (eur.role = 'clinic_director_plast'::user_role AND admissions.clinic = 'plast')
      OR (eur.role = 'clinic_director_orl'::user_role AND admissions.clinic = 'orl')
      OR (eur.role = 'clinic_director_gnath'::user_role AND admissions.clinic = 'gnath')
      OR (eur.role = 'clinic_director_epakt'::user_role AND admissions.clinic = 'epakt')
    )
  ))
  OR 
  -- Doctors can see admissions from their specific clinic
  (EXISTS (
    SELECT 1 FROM get_effective_user_roles(auth.uid()) eur
    WHERE (
      (eur.role = 'doctor_aimat'::user_role AND admissions.clinic = 'aimat')
      OR (eur.role = 'doctor_apath'::user_role AND admissions.clinic = 'apath')
      OR (eur.role = 'doctor_bpath'::user_role AND admissions.clinic = 'bpath')
      OR (eur.role = 'doctor_gastr'::user_role AND admissions.clinic = 'gastr')
      OR (eur.role = 'doctor_derm'::user_role AND admissions.clinic = 'derm')
      OR (eur.role = 'doctor_endokr'::user_role AND admissions.clinic = 'endokr')
      OR (eur.role = 'doctor_kard'::user_role AND admissions.clinic = 'kard')
      OR (eur.role = 'doctor_neur'::user_role AND admissions.clinic = 'neur')
      OR (eur.role = 'doctor_nefr'::user_role AND admissions.clinic = 'nefr')
      OR (eur.role = 'doctor_ogk'::user_role AND admissions.clinic = 'ogk')
      OR (eur.role = 'doctor_pneum'::user_role AND admissions.clinic = 'pneum')
      OR (eur.role = 'doctor_reum'::user_role AND admissions.clinic = 'reum')
      OR (eur.role = 'doctor_psych'::user_role AND admissions.clinic = 'psych')
      OR (eur.role = 'doctor_aggx'::user_role AND admissions.clinic = 'aggx')
      OR (eur.role = 'doctor_aorth'::user_role AND admissions.clinic = 'aorth')
      OR (eur.role = 'doctor_axeir'::user_role AND admissions.clinic = 'axeir')
      OR (eur.role = 'doctor_borth'::user_role AND admissions.clinic = 'borth')
      OR (eur.role = 'doctor_bxeir'::user_role AND admissions.clinic = 'bxeir')
      OR (eur.role = 'doctor_gyn'::user_role AND admissions.clinic = 'gyn')
      OR (eur.role = 'doctor_thrx'::user_role AND admissions.clinic = 'thrx')
      OR (eur.role = 'doctor_nrx'::user_role AND admissions.clinic = 'nrx')
      OR (eur.role = 'doctor_our'::user_role AND admissions.clinic = 'our')
      OR (eur.role = 'doctor_ofth'::user_role AND admissions.clinic = 'ofth')
      OR (eur.role = 'doctor_plast'::user_role AND admissions.clinic = 'plast')
      OR (eur.role = 'doctor_orl'::user_role AND admissions.clinic = 'orl')
      OR (eur.role = 'doctor_gnath'::user_role AND admissions.clinic = 'gnath')
      OR (eur.role = 'doctor_epakt'::user_role AND admissions.clinic = 'epakt')
    )
  ))
);