
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Diagnosis, HospitalClinic } from '@/types/admission';

export function useAdmissionData(open: boolean) {
  const [diagnoses, setDiagnoses] = useState<Diagnosis[]>([]);
  const [clinics, setClinics] = useState<HospitalClinic[]>([]);

  useEffect(() => {
    if (open) {
      fetchDiagnoses();
      fetchClinics();
    }
  }, [open]);

  const fetchDiagnoses = async () => {
    try {
      console.log('Fetching diagnoses...');
      const { data, error } = await supabase
        .from('diagnosis')
        .select('*')
        .order('diagnosis_name');
      
      if (error) throw error;
      
      console.log('Fetched diagnoses count:', data?.length || 0);
      setDiagnoses(data || []);
    } catch (error) {
      console.error('Error fetching diagnoses:', error);
    }
  };

  const fetchClinics = async () => {
    try {
      const { data, error } = await supabase
        .from('hospital_clinics')
        .select('*')
        .order('name');
      
      if (error) throw error;
      setClinics(data || []);
    } catch (error) {
      console.error('Error fetching clinics:', error);
    }
  };

  return { diagnoses, clinics };
}
