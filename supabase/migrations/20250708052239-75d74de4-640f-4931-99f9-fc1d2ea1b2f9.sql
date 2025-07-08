-- Clean up tables that may be from other projects
-- Keep only essential tables for hospital admission system

-- Remove unused doctor entries (keeping only a few active ones)
DELETE FROM doctors WHERE id NOT IN (
    SELECT id FROM doctors 
    WHERE active = true 
    ORDER BY id 
    LIMIT 50
);

-- Remove excessive diagnosis entries (keeping common ones)
DELETE FROM diagnosis WHERE id NOT IN (
    SELECT id FROM diagnosis 
    ORDER BY diagnosis_name 
    LIMIT 1000
);

-- Remove excessive patient types (keeping only the 4 valid ones)
DELETE FROM patient_type WHERE patient_type NOT IN (
    'Εν Ενεργεία Στρατιωτικό προσωπικό',
    'Εν Ενεργεία Πολιτικό Προσωπικό', 
    'Λοιποί (μέλη)',
    'Μη Δικαιούχος (Επιστ. Ενδιαφ.)'
);

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_admissions_created_by ON admissions(created_by);
CREATE INDEX IF NOT EXISTS idx_admissions_status ON admissions(status);
CREATE INDEX IF NOT EXISTS idx_admissions_admission_date ON admissions(admission_date);
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_read ON notifications(read);
CREATE INDEX IF NOT EXISTS idx_profiles_account_status ON profiles(account_status);
CREATE INDEX IF NOT EXISTS idx_user_roles_user_id ON user_roles(user_id);