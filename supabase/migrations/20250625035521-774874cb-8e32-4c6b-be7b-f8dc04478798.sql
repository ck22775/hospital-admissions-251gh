
-- Drop existing policies before recreating them
DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Admins can update profiles" ON public.profiles;
DROP POLICY IF EXISTS "Admins can manage user roles" ON public.user_roles;
DROP POLICY IF EXISTS "Authenticated users can read diagnoses" ON public.icd10_diagnoses;
DROP POLICY IF EXISTS "Authenticated users can read clinics" ON public.hospital_clinics;

-- First drop the existing enum and recreate it with all roles
DROP TYPE IF EXISTS user_role CASCADE;

CREATE TYPE user_role AS ENUM (
  'admin',
  'hospital_director', 
  'surgical_department_director',
  'pathological_department_director', 
  'laboratories_department_director',
  'dental_department_director',
  'clinic_director_aimat',
  'clinic_director_apath',
  'clinic_director_bpath',
  'clinic_director_gastr',
  'clinic_director_derm',
  'clinic_director_endokr',
  'clinic_director_kard',
  'clinic_director_neur',
  'clinic_director_nefr',
  'clinic_director_ogk',
  'clinic_director_pneum',
  'clinic_director_reum',
  'clinic_director_psych',
  'clinic_director_aggx',
  'clinic_director_aorth',
  'clinic_director_axeir',
  'clinic_director_borth',
  'clinic_director_bxeir',
  'clinic_director_gyn',
  'clinic_director_thrx',
  'clinic_director_nrx',
  'clinic_director_our',
  'clinic_director_ofth',
  'clinic_director_plast',
  'clinic_director_orl',
  'clinic_director_gnath',
  'clinic_director_epakt',
  'doctor_aimat',
  'doctor_apath',
  'doctor_bpath',
  'doctor_gastr',
  'doctor_derm',
  'doctor_endokr',
  'doctor_kard',
  'doctor_neur',
  'doctor_nefr',
  'doctor_ogk',
  'doctor_pneum',
  'doctor_reum',
  'doctor_psych',
  'doctor_aggx',
  'doctor_aorth',
  'doctor_axeir',
  'doctor_borth',
  'doctor_bxeir',
  'doctor_gyn',
  'doctor_thrx',
  'doctor_nrx',
  'doctor_our',
  'doctor_ofth',
  'doctor_plast',
  'doctor_orl',
  'doctor_gnath',
  'doctor_epakt',
  'receptionist'
);

-- Update profiles table to include requested role and account status
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS requested_role user_role,
ADD COLUMN IF NOT EXISTS account_status TEXT DEFAULT 'pending_approval',
ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true;

-- Recreate user_roles table with the new enum
DROP TABLE IF EXISTS public.user_roles CASCADE;
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role user_role NOT NULL,
  assigned_by UUID REFERENCES auth.users(id),
  assigned_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  email TEXT,
  UNIQUE(user_id, role)
);

-- Create ICD10 diagnoses table
CREATE TABLE IF NOT EXISTS public.icd10_diagnoses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(10) NOT NULL UNIQUE,
  description TEXT NOT NULL,
  category TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create clinics reference table
CREATE TABLE IF NOT EXISTS public.hospital_clinics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(20) NOT NULL UNIQUE,
  name TEXT NOT NULL,
  department TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Insert clinic data
INSERT INTO public.hospital_clinics (code, name, department) VALUES
-- Pathological Department
('aimat', 'Αιματολογική', 'pathological'),
('apath', 'Α Παθολογική', 'pathological'),
('bpath', 'Β Παθολογική', 'pathological'),
('gastr', 'Γαστρεντερολογική', 'pathological'),
('derm', 'Δερματολογική', 'pathological'),
('endokr', 'Ενδοκρινολογική', 'pathological'),
('kard', 'Καρδιολογική', 'pathological'),
('neur', 'Νευρολογική', 'pathological'),
('nefr', 'Νεφρολογική', 'pathological'),
('ogk', 'Ογκολογική', 'pathological'),
('pneum', 'Πνευμονολογική', 'pathological'),
('reum', 'Ρευματολογική', 'pathological'),
('psych', 'Ψυχιατρική', 'pathological'),
-- Surgical Department
('aggx', 'Αγγειοχειρουργική', 'surgical'),
('aorth', 'Α Ορθοπεδική', 'surgical'),
('axeir', 'Α Χειρουργική', 'surgical'),
('borth', 'Β Ορθοπεδική', 'surgical'),
('bxeir', 'Β Χειρουργική', 'surgical'),
('gyn', 'Γυναικολογική', 'surgical'),
('thrx', 'Θωρακοχειρουργική', 'surgical'),
('nrx', 'Νευροχειρουργική', 'surgical'),
('our', 'Ουρολογική', 'surgical'),
('ofth', 'Οφθαλμολογική', 'surgical'),
('plast', 'Πλαστική Χειρουργική', 'surgical'),
('orl', 'ΩΡΛ', 'surgical'),
-- Dental Department
('gnath', 'Γναθοχειρουργική', 'dental'),
-- Laboratories Department
('epakt', 'Επεμβατική Ακτινολογία', 'laboratories')
ON CONFLICT (code) DO NOTHING;

-- Insert some common ICD10 diagnoses
INSERT INTO public.icd10_diagnoses (code, description, category) VALUES
('A00', 'Χολέρα', 'Λοιμώδη και παρασιτικά νοσήματα'),
('B00', 'Λοιμώξεις από ιό του έρπητα', 'Λοιμώδη και παρασιτικά νοσήματα'),
('C00', 'Κακόηθες νεόπλασμα χείλους', 'Νεοπλάσματα'),
('D00', 'Carcinoma in situ στόματος', 'Νεοπλάσματα'),
('E00', 'Σύνδρομο έλλειψης ιωδίου', 'Ενδοκρινικά νοσήματα'),
('F00', 'Άνοια στη νόσο του Alzheimer', 'Ψυχικές διαταραχές'),
('G00', 'Βακτηριακή μηνιγγίτιδα', 'Νοσήματα νευρικού συστήματος'),
('H00', 'Κριθαρίδα και χαλάζιο βλεφάρου', 'Νοσήματα οφθαλμού'),
('I00', 'Ρευματικός πυρετός χωρίς αναφορά καρδιακής συμμετοχής', 'Νοσήματα κυκλοφορικού συστήματος'),
('J00', 'Οξεία ρινοφαρυγγίτιδα (κοινό κρυολόγημα)', 'Νοσήματα αναπνευστικού συστήματος'),
('K00', 'Διαταραχές ανάπτυξης και έκφυσης οδόντων', 'Νοσήματα πεπτικού συστήματος'),
('L00', 'Σταφυλοκοκκικό συρφετό περιγεννητικό', 'Νοσήματα δέρματος'),
('M00', 'Πυογόνος αρθρίτιδα', 'Νοσήματα μυοσκελετικού συστήματος'),
('N00', 'Οξύς νεφριτικός σύνδρομος', 'Νοσήματα ουρογεννητικού συστήματος'),
('O00', 'Εξωμήτρια κύηση', 'Κύηση, τοκετός και λοχεία'),
('P00', 'Νεογνό που επηρεάζεται από μητρικές καταστάσεις', 'Περιγεννητικές παθήσεις'),
('Q00', 'Ανεγκεφαλία και παρόμοιες δυσμορφίες', 'Συγγενείς δυσμορφίες'),
('R00', 'Ανωμαλίες καρδιακού παλμού', 'Συμπτώματα και σημεία'),
('S00', 'Επιφανειακή κάκωση κεφαλής', 'Κακώσεις και δηλητηριάσεις'),
('T00', 'Επιφανειακές κακώσεις σε πολλαπλές περιοχές', 'Κακώσεις και δηλητηριάσεις'),
('Z00', 'Γενικός έλεγχος και εξέταση ατόμου χωρίς παράπονα', 'Παράγοντες που επηρεάζουν την υγεία')
ON CONFLICT (code) DO NOTHING;

-- Enable RLS on tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.icd10_diagnoses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hospital_clinics ENABLE ROW LEVEL SECURITY;

-- RLS Policies for profiles (admins can see all, users can see their own)
CREATE POLICY "Users can view their own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Admins can view all profiles" ON public.profiles
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.user_roles 
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Admins can update profiles" ON public.profiles
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.user_roles 
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );

-- RLS Policies for user_roles (only admins can manage roles)
CREATE POLICY "Admins can manage user roles" ON public.user_roles
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.user_roles ur 
      WHERE ur.user_id = auth.uid() AND ur.role = 'admin'
    )
  );

-- RLS Policies for reference tables (readable by authenticated users)
CREATE POLICY "Authenticated users can read diagnoses" ON public.icd10_diagnoses
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated users can read clinics" ON public.hospital_clinics
  FOR SELECT TO authenticated USING (true);

-- Function to approve user accounts and assign roles
CREATE OR REPLACE FUNCTION public.approve_user_account(_user_id UUID, _role user_role)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Update profile status to approved
  UPDATE public.profiles 
  SET account_status = 'approved' 
  WHERE id = _user_id;
  
  -- Assign the role
  INSERT INTO public.user_roles (user_id, role)
  VALUES (_user_id, _role)
  ON CONFLICT (user_id, role) DO NOTHING;
END;
$$;

-- Function to reject user accounts
CREATE OR REPLACE FUNCTION public.reject_user_account(_user_id UUID)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Update profile status to rejected
  UPDATE public.profiles 
  SET account_status = 'rejected' 
  WHERE id = _user_id;
END;
$$;

-- Function to check if user has specific role
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role user_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- Function to get user roles
CREATE OR REPLACE FUNCTION public.get_user_roles(_user_id UUID)
RETURNS TABLE(role user_role)
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT ur.role
  FROM public.user_roles ur
  WHERE ur.user_id = _user_id
$$;

-- Update the trigger function to handle new user registration
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, account_status)
  VALUES (
    new.id,
    new.email,
    COALESCE(new.raw_user_meta_data ->> 'full_name', ''),
    'pending_approval'
  );
  
  -- Don't assign any role automatically - admin will approve and assign roles
  
  RETURN new;
END;
$$;

-- Create trigger for new user registration
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Insert an admin user (you'll need to replace with actual admin user ID)
-- After creating your first admin user, run this to give them admin role:
-- INSERT INTO public.user_roles (user_id, role) VALUES ('your-admin-user-id', 'admin');
