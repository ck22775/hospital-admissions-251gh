
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Admission } from '@/types/hospital';
import { useSupabaseAuth } from '@/hooks/useSupabaseAuth';

export function useAdmissions() {
  const [admissions, setAdmissions] = useState<Admission[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useSupabaseAuth();

  const fetchAdmissions = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('admissions')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching admissions:', error);
        return;
      }

      // Transform database records to Admission type
      const transformedAdmissions: Admission[] = data?.map(record => ({
        id: record.id,
        patient_first_name: record.patient_first_name,
        patient_last_name: record.patient_last_name,
        social_insurance_number: record.social_insurance_number,
        patient_type: record.patient_type,
        admission_diagnosis: record.admission_diagnosis,
        doctor_name: record.doctor_name,
        clinic: record.clinic,
        admission_date: new Date(record.admission_date),
        status: record.status as Admission['status'],
        approval_stage: record.approval_stage,
        surgery: record.doctor_final_confirmation || false,
        created_by: record.created_by,
        createdAt: new Date(record.created_at || ''),
        updatedAt: new Date(record.created_at || '')
      })) || [];

      console.log('=== RAW SUPABASE DATA ===');
      console.log('Raw records from DB:', data);
      console.log('=== TRANSFORMED ADMISSIONS ===');
      console.log('Transformed:', transformedAdmissions);

      setAdmissions(transformedAdmissions);
    } catch (error) {
      console.error('Error fetching admissions:', error);
    } finally {
      setLoading(false);
    }
  };

  const createAdmission = async (admission: Omit<Admission, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (!user) return;

    try {
      const isNonBeneficiary = admission.patient_type === 'Μη Δικαιούχος (Επιστ. Ενδιαφ.)';
      
      console.log('=== CREATING ADMISSION ===');
      console.log('Patient type:', admission.patient_type);
      console.log('Is non-beneficiary:', isNonBeneficiary);
      
      // Determine the correct status and approval stage based on patient type
      let status = 'pending';
      let approvalStage = 'pending_clinic_director';
      
      // Only non-beneficiaries go through the approval workflow
      // All other patients are auto-approved and pending for final confirmation
      if (!isNonBeneficiary) {
        status = 'approved';
        approvalStage = 'approved';
      }
      
      console.log('Final status:', status);
      console.log('Final approval stage:', approvalStage);
      console.log('Clinic:', admission.clinic);

      const { data, error } = await supabase
        .from('admissions')
        .insert({
          patient_first_name: admission.patient_first_name,
          patient_last_name: admission.patient_last_name,
          social_insurance_number: admission.social_insurance_number,
          phone_number: '',
          patient_type: admission.patient_type,
          admission_date: admission.admission_date.toISOString().split('T')[0],
          admission_diagnosis: admission.admission_diagnosis,
          doctor_name: admission.doctor_name,
          created_by: user.id,
          creator_role: 'doctor',
          status: status,
          approval_stage: approvalStage,
          clinic: admission.clinic,
          admission_type: 'scheduled',
          doctor_final_confirmation: admission.surgery || false
        })
        .select()
        .single();

      if (error) {
        console.error('Error creating admission:', error);
        throw error;
      }

      // Refresh admissions list
      await fetchAdmissions();
      return data;
    } catch (error) {
      console.error('Error creating admission:', error);
      throw error;
    }
  };

  const updateAdmission = async (admissionId: string, updates: Partial<Admission>) => {
    try {
      console.log('updateAdmission called with:', { admissionId, updates });
      
      const updateData: any = {};
      
      if (updates.status) updateData.status = updates.status;
      if (updates.approval_stage) updateData.approval_stage = updates.approval_stage;
      if (updates.surgery !== undefined) updateData.doctor_final_confirmation = updates.surgery;
      
      console.log('Sending to Supabase:', updateData);
      
      const { data, error } = await supabase
        .from('admissions')
        .update(updateData)
        .eq('id', admissionId)
        .select()
        .single();

      if (error) {
        console.error('Supabase error updating admission:', error);
        throw error;
      }

      console.log('Supabase update successful:', data);

      // Refresh admissions list
      await fetchAdmissions();
      
      return data;
    } catch (error) {
      console.error('Error updating admission:', error);
      throw error;
    }
  };

  useEffect(() => {
    fetchAdmissions();
  }, [user]);

  return {
    admissions,
    loading,
    createAdmission,
    updateAdmission,
    refetch: fetchAdmissions
  };
}
