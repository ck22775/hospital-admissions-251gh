-- Implement stricter RLS policy for patient data protection
-- Replace current policy with one that limits access to direct care providers only

-- Drop the current policy
DROP POLICY IF EXISTS "Secure admissions access" ON public.admissions;

-- Create a much more restrictive policy that only allows access based on direct involvement
CREATE POLICY "Restrict patient data to direct care providers" ON public.admissions
FOR SELECT 
USING (
  -- Users can see admissions they created
  auth.uid() = created_by
  OR
  -- Only hospital-level administrators need full access for oversight
  EXISTS (
    SELECT 1 
    FROM public.get_effective_user_roles(auth.uid()) eur
    WHERE eur.role IN ('admin', 'hospital_director', 'deputy_hospital_director')
  )
  OR
  -- Department directors can only see admissions in their departments
  EXISTS (
    SELECT 1 
    FROM public.get_effective_user_roles(auth.uid()) eur
    WHERE (
      -- Surgical department director can see surgical clinic admissions
      (eur.role = 'surgical_department_director' AND clinic IN (
        'Α ΧΕΙΡΟΥΡΓΙΚΗ', 'Α ΟΡΘΟΠΕΔΙΚΗ', 'Β ΟΡΘΟΠΕΔΙΚΗ', 'Β ΧΕΙΡΟΥΡΓΙΚΗ',
        'ΑΓΓΕΙΟΛΟΓΙΚΗ', 'ΔΕΡΜΑΤΟΛΟΓΙΚΗ', 'ΓΥΝΑΙΚΟΛΟΓΙΚΗ', 'ΘΩΡΑΚΟΧΕΙΡΟΥΡΓΙΚΗ',
        'ΝΕΥΡΟΧΕΙΡΟΥΡΓΙΚΗ', 'ΟΥΡΟΛΟΓΙΚΗ', 'ΟΦΘΑΛΜΟΛΟΓΙΚΗ', 'ΠΛΑΣΤΙΚΗ ΧΕΙΡΟΥΡΓΙΚΗ', 'ΩΡΛ'
      ))
      OR
      -- Pathological department director can see pathological clinic admissions  
      (eur.role = 'pathological_department_director' AND clinic IN (
        'Α ΠΑΘΟΛΟΓΙΚΗ', 'Β ΠΑΘΟΛΟΓΙΚΗ', 'ΑΙΜΑΤΟΛΟΓΙΚΗ', 'Γ ΠΑΘΟΛΟΓΙΚΗ',
        'ΓΑΣΤΡΕΝΤΕΡΟΛΟΓΙΚΗ', 'ΕΝΔΟΚΡΙΝΟΛΟΓΙΚΗ', 'ΚΑΡΔΙΟΛΟΓΙΚΗ', 'ΝΕΥΡΟΛΟΓΙΚΗ',
        'ΝΕΦΡΟΛΟΓΙΚΗ', 'ΟΓΚΟΛΟΓΙΚΗ', 'ΠΝΕΥΜΟΝΟΛΟΓΙΚΗ', 'ΡΕΥΜΑΤΟΛΟΓΙΚΗ', 'ΨΥΧΙΑΤΡΙΚΗ'
      ))
      OR  
      -- Dental department director can see dental admissions
      (eur.role = 'dental_department_director' AND clinic IN ('ΓΝΑΘΟΧΕΙΡΟΥΡΓΙΚΗ', 'ΓΝΑΘΟΧΕΙΡΟΥΡΓΙΚΗ ΚΛΙΝΙΚΗ'))
      OR
      -- Labs department director can see emergency admissions
      (eur.role = 'laboratories_department_director' AND clinic = 'ΕΠΕΙΓΟΥΣΑ ΠΑΘΗΣΗ')
    )
  )
  OR
  -- Clinic directors can only see admissions in their specific clinic
  EXISTS (
    SELECT 1 
    FROM public.get_effective_user_roles(auth.uid()) eur
    WHERE (
      (eur.role = 'clinic_director_aimat' AND clinic = 'ΑΙΜΑΤΟΛΟΓΙΚΗ') OR
      (eur.role = 'clinic_director_apath' AND clinic = 'Α ΠΑΘΟΛΟΓΙΚΗ') OR  
      (eur.role = 'clinic_director_bpath' AND clinic = 'Β ΠΑΘΟΛΟΓΙΚΗ') OR
      (eur.role = 'clinic_director_gastr' AND clinic = 'ΓΑΣΤΡΕΝΤΕΡΟΛΟΓΙΚΗ') OR
      (eur.role = 'clinic_director_derm' AND clinic = 'ΔΕΡΜΑΤΟΛΟΓΙΚΗ') OR
      (eur.role = 'clinic_director_endokr' AND clinic = 'ΕΝΔΟΚΡΙΝΟΛΟΓΙΚΗ') OR
      (eur.role = 'clinic_director_kard' AND clinic = 'ΚΑΡΔΙΟΛΟΓΙΚΗ') OR
      (eur.role = 'clinic_director_neur' AND clinic = 'ΝΕΥΡΟΛΟΓΙΚΗ') OR
      (eur.role = 'clinic_director_nefr' AND clinic = 'ΝΕΦΡΟΛΟΓΙΚΗ') OR
      (eur.role = 'clinic_director_ogk' AND clinic = 'ΟΓΚΟΛΟΓΙΚΗ') OR
      (eur.role = 'clinic_director_pneum' AND clinic = 'ΠΝΕΥΜΟΝΟΛΟΓΙΚΗ') OR
      (eur.role = 'clinic_director_reum' AND clinic = 'ΡΕΥΜΑΤΟΛΟΓΙΚΗ') OR
      (eur.role = 'clinic_director_psych' AND clinic = 'ΨΥΧΙΑΤΡΙΚΗ') OR
      (eur.role = 'clinic_director_aggx' AND clinic = 'ΑΓΓΕΙΟΛΟΓΙΚΗ') OR
      (eur.role = 'clinic_director_aorth' AND clinic = 'Α ΟΡΘΟΠΕΔΙΚΗ') OR
      (eur.role = 'clinic_director_axeir' AND clinic = 'Α ΧΕΙΡΟΥΡΓΙΚΗ') OR
      (eur.role = 'clinic_director_borth' AND clinic = 'Β ΟΡΘΟΠΕΔΙΚΗ') OR
      (eur.role = 'clinic_director_bxeir' AND clinic = 'Β ΧΕΙΡΟΥΡΓΙΚΗ') OR
      (eur.role = 'clinic_director_gyn' AND clinic = 'ΓΥΝΑΙΚΟΛΟΓΙΚΗ') OR
      (eur.role = 'clinic_director_thrx' AND clinic = 'ΘΩΡΑΚΟΧΕΙΡΟΥΡΓΙΚΗ') OR
      (eur.role = 'clinic_director_nrx' AND clinic = 'ΝΕΥΡΟΧΕΙΡΟΥΡΓΙΚΗ') OR
      (eur.role = 'clinic_director_our' AND clinic = 'ΟΥΡΟΛΟΓΙΚΗ') OR
      (eur.role = 'clinic_director_ofth' AND clinic = 'ΟΦΘΑΛΜΟΛΟΓΙΚΗ') OR
      (eur.role = 'clinic_director_plast' AND clinic = 'ΠΛΑΣΤΙΚΗ ΧΕΙΡΟΥΡΓΙΚΗ') OR
      (eur.role = 'clinic_director_orl' AND clinic = 'ΩΡΛ') OR
      (eur.role = 'clinic_director_gnath' AND clinic IN ('ΓΝΑΘΟΧΕΙΡΟΥΡΓΙΚΗ', 'ΓΝΑΘΟΧΕΙΡΟΥΡΓΙΚΗ ΚΛΙΝΙΚΗ')) OR
      (eur.role = 'clinic_director_epakt' AND clinic = 'ΕΠΕΙΓΟΥΣΑ ΠΑΘΗΣΗ')
    )
  )
  OR
  -- Doctors can only see admissions in their specific clinic
  EXISTS (
    SELECT 1 
    FROM public.get_effective_user_roles(auth.uid()) eur
    WHERE (
      (eur.role = 'doctor_aimat' AND clinic = 'ΑΙΜΑΤΟΛΟΓΙΚΗ') OR
      (eur.role = 'doctor_apath' AND clinic = 'Α ΠΑΘΟΛΟΓΙΚΗ') OR
      (eur.role = 'doctor_bpath' AND clinic = 'Β ΠΑΘΟΛΟΓΙΚΗ') OR
      (eur.role = 'doctor_gastr' AND clinic = 'ΓΑΣΤΡΕΝΤΕΡΟΛΟΓΙΚΗ') OR
      (eur.role = 'doctor_derm' AND clinic = 'ΔΕΡΜΑΤΟΛΟΓΙΚΗ') OR
      (eur.role = 'doctor_endokr' AND clinic = 'ΕΝΔΟΚΡΙΝΟΛΟΓΙΚΗ') OR
      (eur.role = 'doctor_kard' AND clinic = 'ΚΑΡΔΙΟΛΟΓΙΚΗ') OR
      (eur.role = 'doctor_neur' AND clinic = 'ΝΕΥΡΟΛΟΓΙΚΗ') OR
      (eur.role = 'doctor_nefr' AND clinic = 'ΝΕΦΡΟΛΟΓΙΚΗ') OR
      (eur.role = 'doctor_ogk' AND clinic = 'ΟΓΚΟΛΟΓΙΚΗ') OR
      (eur.role = 'doctor_pneum' AND clinic = 'ΠΝΕΥΜΟΝΟΛΟΓΙΚΗ') OR
      (eur.role = 'doctor_reum' AND clinic = 'ΡΕΥΜΑΤΟΛΟΓΙΚΗ') OR
      (eur.role = 'doctor_psych' AND clinic = 'ΨΥΧΙΑΤΡΙΚΗ') OR
      (eur.role = 'doctor_aggx' AND clinic = 'ΑΓΓΕΙΟΛΟΓΙΚΗ') OR
      (eur.role = 'doctor_aorth' AND clinic = 'Α ΟΡΘΟΠΕΔΙΚΗ') OR
      (eur.role = 'doctor_axeir' AND clinic = 'Α ΧΕΙΡΟΥΡΓΙΚΗ') OR
      (eur.role = 'doctor_borth' AND clinic = 'Β ΟΡΘΟΠΕΔΙΚΗ') OR
      (eur.role = 'doctor_bxeir' AND clinic = 'Β ΧΕΙΡΟΥΡΓΙΚΗ') OR
      (eur.role = 'doctor_gyn' AND clinic = 'ΓΥΝΑΙΚΟΛΟΓΙΚΗ') OR
      (eur.role = 'doctor_thrx' AND clinic = 'ΘΩΡΑΚΟΧΕΙΡΟΥΡΓΙΚΗ') OR
      (eur.role = 'doctor_nrx' AND clinic = 'ΝΕΥΡΟΧΕΙΡΟΥΡΓΙΚΗ') OR
      (eur.role = 'doctor_our' AND clinic = 'ΟΥΡΟΛΟΓΙΚΗ') OR
      (eur.role = 'doctor_ofth' AND clinic = 'ΟΦΘΑΛΜΟΛΟΓΙΚΗ') OR
      (eur.role = 'doctor_plast' AND clinic = 'ΠΛΑΣΤΙΚΗ ΧΕΙΡΟΥΡΓΙΚΗ') OR
      (eur.role = 'doctor_orl' AND clinic = 'ΩΡΛ') OR
      (eur.role = 'doctor_gnath' AND clinic IN ('ΓΝΑΘΟΧΕΙΡΟΥΡΓΙΚΗ', 'ΓΝΑΘΟΧΕΙΡΟΥΡΓΙΚΗ ΚΛΙΝΙΚΗ')) OR
      (eur.role = 'doctor_epakt' AND clinic = 'ΕΠΕΙΓΟΥΣΑ ΠΑΘΗΣΗ')
    )
  )
);

-- Note: Removed receptionist access entirely as they should not have access to sensitive patient medical data