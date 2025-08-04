-- Allow hospital directors and other authorized roles to view profiles for delegation
CREATE POLICY "Hospital directors can view profiles for delegation"
ON public.profiles
FOR SELECT
TO authenticated
USING (
  -- Allow if user is a hospital director or other roles that need delegation capabilities
  EXISTS (
    SELECT 1 FROM public.user_roles ur
    WHERE ur.user_id = auth.uid()
    AND ur.role IN ('hospital_director', 'pathological_department_director', 'surgical_department_director', 'laboratories_department_director')
  )
  AND account_status = 'approved'
  AND is_active = true
);