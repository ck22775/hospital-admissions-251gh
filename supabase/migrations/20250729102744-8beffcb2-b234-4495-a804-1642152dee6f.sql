-- Update the status check constraint to include 'confirmed'
ALTER TABLE admissions 
DROP CONSTRAINT IF EXISTS valid_status;

ALTER TABLE admissions 
ADD CONSTRAINT valid_status 
CHECK (status IN ('pending', 'approved', 'rejected', 'confirmed'));