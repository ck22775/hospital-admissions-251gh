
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
      console.log('Fetching all diagnoses...');
      
      // First, get the total count
      const { count, error: countError } = await supabase
        .from('diagnosis')
        .select('*', { count: 'exact', head: true });
      
      if (countError) throw countError;
      console.log('Total diagnoses count:', count);
      
      // Fetch all diagnoses without any limit
      const { data, error } = await supabase
        .from('diagnosis')
        .select('*')
        .order('diagnosis_name');
      
      if (error) throw error;
      
      console.log('Successfully fetched diagnoses count:', data?.length || 0);
      console.log('Sample diagnoses:', data?.slice(0, 5));
      setDiagnoses(data || []);
    } catch (error) {
      console.error('Error fetching diagnoses:', error);
    }
  };

  const fetchClinics = async () => {
    try {
      console.log('Fetching all clinics...');
      const { data, error } = await supabase
        .from('hospital_clinics')
        .select('*')
        .order('name');
      
      if (error) throw error;
      console.log('Successfully fetched clinics count:', data?.length || 0);
      setClinics(data || []);
    } catch (error) {
      console.error('Error fetching clinics:', error);
    }
  };

  return { diagnoses, clinics };
}
