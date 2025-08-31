-- Drop the insecure policy that allows anyone to insert notifications
DROP POLICY IF EXISTS "Allow insert notifications" ON public.notifications;

-- Create a secure policy that only allows authenticated users with admin role or system functions to insert notifications
CREATE POLICY "Restrict notification insertion to authorized users"
ON public.notifications
FOR INSERT
TO authenticated
WITH CHECK (
  -- Only allow admins to insert notifications
  EXISTS (
    SELECT 1 FROM public.user_roles ur 
    WHERE ur.user_id = auth.uid() 
    AND ur.role = 'admin'
  )
  -- Or allow service role for system-generated notifications
  OR auth.role() = 'service_role'
);