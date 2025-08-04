-- Fix email mismatch for pneum accounts to match auth.users
UPDATE profiles 
SET email = 'test_dpneum@251gh.local', id = 'ea6b3bcc-cb58-4f03-95ef-65cda6c8ad2e'
WHERE email = 'test.dpneum@251gh.local';

-- Update the corresponding user_roles entry
UPDATE user_roles 
SET user_id = 'ea6b3bcc-cb58-4f03-95ef-65cda6c8ad2e'
WHERE user_id = '13e49180-e55d-4fb0-8c73-f592271bc8e6';