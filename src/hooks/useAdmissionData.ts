
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Diagnosis, HospitalClinic } from '@/types/admission';

export function useAdmissionData(open: boolean) {
  const [diagnoses, setDiagnoses] = useState<Diagnosis[]>([]);
  const [clinics, setClinics] = useState<HospitalClinic[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      fetchData();
    }
  }, [open]);

  const fetchData = async () => {
    setLoading(true);
    try {
      await Promise.all([fetchDiagnoses(), fetchClinics()]);
    } catch (error) {
      console.error('Error fetching admission data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchDiagnoses = async () => {
    try {
      console.log('Fetching all diagnoses...');
      
      const { data, error } = await supabase
        .from('diagnosis')
        .select('*')
        .order('diagnosis_name');
      
      if (error) {
        console.error('Error fetching diagnoses:', error);
        console.error('Error details:', JSON.stringify(error, null, 2));
        throw error;
      }
      
      console.log('Successfully fetched diagnoses:', data?.length || 0);
      if (data && data.length > 0) {
        console.log('Sample diagnoses:', data.slice(0, 3));
      }
      setDiagnoses(data || []);
    } catch (error) {
      console.error('Error in fetchDiagnoses:', error);
      console.error('Full error object:', JSON.stringify(error, null, 2));
      setDiagnoses([]);
    }
  };

  const fetchClinics = async () => {
    try {
      console.log('Fetching all clinics...');
      const { data, error } = await supabase
        .from('hospital_clinics')
        .select('*')
        .order('name');
      
      if (error) {
        console.error('Error fetching clinics:', error);
        console.error('Error details:', JSON.stringify(error, null, 2));
        throw error;
      }
      
      console.log('Successfully fetched clinics:', data?.length || 0);
      if (data && data.length > 0) {
        console.log('Sample clinics:', data.slice(0, 3));
      }
      setClinics(data || []);
    } catch (error) {
      console.error('Error in fetchClinics:', error);
      console.error('Full error object:', JSON.stringify(error, null, 2));
      setClinics([]);
    }
  };

  return { diagnoses, clinics, loading };
}
