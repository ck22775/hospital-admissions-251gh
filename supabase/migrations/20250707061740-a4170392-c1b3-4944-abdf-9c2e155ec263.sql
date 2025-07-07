-- Create profile and approve the current admin user
INSERT INTO public.profiles (id, email, full_name, account_status, requested_role, is_active) 
VALUES ('0c752cd8-5698-4e28-9946-0de244ca0f6a', 'test_admin@251gh.local', 'Test Admin', 'approved', 'admin', true);

-- Grant admin role to the user
INSERT INTO public.user_roles (user_id, role, email) 
VALUES ('0c752cd8-5698-4e28-9946-0de244ca0f6a', 'admin', 'test_admin@251gh.local');