-- Test RLS policies by creating a simple query function
CREATE OR REPLACE FUNCTION public.test_data_access()
RETURNS json
LANGUAGE sql
SECURITY DEFINER
AS $$
  SELECT json_build_object(
    'diagnosis_count', (SELECT COUNT(*) FROM diagnosis),
    'clinics_count', (SELECT COUNT(*) FROM hospital_clinics),
    'user_id', auth.uid(),
    'user_role', auth.role()
  );
$$;