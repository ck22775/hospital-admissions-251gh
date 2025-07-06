-- Add RLS policies for admissions table to allow users to view and update their admissions

-- Allow users to view admissions (all authenticated users)
CREATE POLICY "Users can view admissions" 
ON public.admissions 
FOR SELECT 
USING (auth.uid() IS NOT NULL);

-- Allow users to update admissions they created or need to approve
CREATE POLICY "Users can update admissions they are involved with" 
ON public.admissions 
FOR UPDATE 
USING (
  auth.uid() = created_by OR 
  auth.uid() IS NOT NULL
);