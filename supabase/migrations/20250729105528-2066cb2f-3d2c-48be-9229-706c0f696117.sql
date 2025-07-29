-- Update RLS policies to be more explicit about authentication requirements
-- For diagnosis table, ensure RLS is enabled and policy works correctly
DROP POLICY IF EXISTS "Anyone can view diagnosis options" ON public.diagnosis;
CREATE POLICY "Authenticated users can view diagnosis options" 
ON public.diagnosis 
FOR SELECT 
TO authenticated
USING (true);

-- For hospital_clinics table, ensure RLS is enabled and policy works correctly  
DROP POLICY IF EXISTS "Authenticated users can read clinics" ON public.hospital_clinics;
CREATE POLICY "Authenticated users can read clinics" 
ON public.hospital_clinics 
FOR SELECT 
TO authenticated
USING (true);

-- Clean up test function
DROP FUNCTION IF EXISTS public.test_data_access();