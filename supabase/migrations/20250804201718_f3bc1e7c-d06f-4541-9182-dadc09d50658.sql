-- Create table to track role delegations during absence
CREATE TABLE public.role_delegations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  delegator_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  delegate_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  delegated_role user_role NOT NULL,
  delegation_start DATE NOT NULL,
  delegation_end DATE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  is_active BOOLEAN NOT NULL DEFAULT true,
  UNIQUE(delegator_id, delegated_role, is_active)
);

-- Enable RLS
ALTER TABLE public.role_delegations ENABLE ROW LEVEL SECURITY;

-- RLS policies for role_delegations
CREATE POLICY "Users can view delegations they're involved in"
ON public.role_delegations
FOR SELECT
USING (auth.uid() = delegator_id OR auth.uid() = delegate_id);

CREATE POLICY "Users can create delegations for themselves"
ON public.role_delegations
FOR INSERT
WITH CHECK (auth.uid() = delegator_id);

CREATE POLICY "Users can update their own delegations"
ON public.role_delegations
FOR UPDATE
USING (auth.uid() = delegator_id);

-- Function to get effective user roles (including delegated roles)
CREATE OR REPLACE FUNCTION public.get_effective_user_roles(_user_id uuid)
RETURNS TABLE(role user_role, is_delegated boolean, delegator_name text)
LANGUAGE sql
STABLE SECURITY DEFINER
AS $function$
  -- Get regular roles
  SELECT ur.role, false as is_delegated, null::text as delegator_name
  FROM public.user_roles ur
  WHERE ur.user_id = _user_id
  
  UNION
  
  -- Get delegated roles that are currently active
  SELECT rd.delegated_role as role, true as is_delegated, p.full_name as delegator_name
  FROM public.role_delegations rd
  JOIN public.profiles p ON p.id = rd.delegator_id
  WHERE rd.delegate_id = _user_id
  AND rd.is_active = true
  AND CURRENT_DATE BETWEEN rd.delegation_start AND rd.delegation_end;
$function$;

-- Function to activate/deactivate role delegations based on absence periods
CREATE OR REPLACE FUNCTION public.manage_role_delegations()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $function$
BEGIN
  -- Deactivate delegations where the delegator is no longer absent
  UPDATE public.role_delegations
  SET is_active = false
  WHERE is_active = true
  AND delegator_id NOT IN (
    SELECT id FROM public.profiles
    WHERE absent_from IS NOT NULL 
    AND absent_to IS NOT NULL
    AND CURRENT_DATE BETWEEN absent_from AND absent_to
  );
  
  -- Activate delegations where the delegator is currently absent
  UPDATE public.role_delegations
  SET is_active = true
  WHERE is_active = false
  AND delegator_id IN (
    SELECT id FROM public.profiles
    WHERE absent_from IS NOT NULL 
    AND absent_to IS NOT NULL
    AND CURRENT_DATE BETWEEN absent_from AND absent_to
  )
  AND CURRENT_DATE BETWEEN delegation_start AND delegation_end;
END;
$function$;