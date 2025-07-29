-- Fix admin account immediately
INSERT INTO public.profiles (id, email, full_name, requested_role, account_status)
VALUES (
    '0c752cd8-5698-4e28-9946-0de244ca0f6a',
    'test_admin@251gh.local',
    'Admin User',
    'admin',
    'approved'
) ON CONFLICT (id) DO UPDATE SET 
    account_status = 'approved',
    requested_role = 'admin';

-- Give admin role
INSERT INTO public.user_roles (user_id, role)
VALUES ('0c752cd8-5698-4e28-9946-0de244ca0f6a', 'admin')
ON CONFLICT (user_id, role) DO NOTHING;

-- Also fix any other existing users that should be approved
UPDATE public.profiles 
SET account_status = 'approved' 
WHERE requested_role IN ('admin', 'doctor', 'receptionist', 'clinic_director', 'department_director', 'hospital_director')
AND account_status = 'pending_approval';