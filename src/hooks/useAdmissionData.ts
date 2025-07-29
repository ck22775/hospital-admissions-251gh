
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Diagnosis, HospitalClinic } from '@/types/admission';

export function useAdmissionData(open: boolean) {
  const [diagnoses, setDiagnoses] = useState<Diagnosis[]>([]);
  const [clinics, setClinics] = useState<HospitalClinic[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open && diagnoses.length === 0 && clinics.length === 0) {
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
      
      // Fetch all diagnoses without limit to ensure we get the full dataset
      const { data, error } = await supabase
        .from('diagnosis')
        .select('*')
        .order('diagnosis_name');
      
      if (error) {
        console.error('Error fetching diagnoses:', error);
        throw error;
      }
      
      console.log('Successfully fetched diagnoses count:', data?.length || 0);
      console.log('Sample diagnoses:', data?.slice(0, 5).map(d => d.diagnosis_name));
      
      setDiagnoses(data || []);
    } catch (error) {
      console.error('Error fetching diagnoses:', error);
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
        throw error;
      }
      
      console.log('Successfully fetched clinics count:', data?.length || 0);
      setClinics(data || []);
    } catch (error) {
      console.error('Error fetching clinics:', error);
      setClinics([]);
    }
  };

  return { diagnoses, clinics, loading };
}
