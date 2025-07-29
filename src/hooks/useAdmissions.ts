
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
        patientId: record.id, // Using admission id as patient id for now
        patient: {
          id: record.id,
          name: `${record.patient_first_name} ${record.patient_last_name}`,
          amka: record.social_insurance_number,
          phone: record.phone_number || '',
          type: record.patient_type as any
        },
        doctorId: record.created_by,
        doctor: {
          id: record.created_by,
          name: record.doctor_name,
          role: 'doctor',
          title: 'Ιατρός',
          department: 'surgical',
          clinic: 'axeir'
        },
        clinicDirectorId: '',
        departmentDirectorId: '',
        admissionDate: new Date(record.admission_date),
        reason: record.admission_diagnosis,
        status: record.status as Admission['status'],
        approval_stage: record.approval_stage,
        surgery: record.doctor_final_confirmation || false,
        created_by: record.created_by, // Add this mapping
        workflow: [],
        createdAt: new Date(record.created_at || ''),
        updatedAt: new Date(record.created_at || '')
      })) || [];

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
      const isNonBeneficiary = admission.patient.type === 'Μη Δικαιούχος (Επιστ. Ενδιαφ.)';
      
      // Determine the correct status and approval stage based on patient type
      let status = 'pending';
      let approvalStage = 'pending_clinic_director';
      
      // Regular patients (not "Μη Δικαιούχος") are auto-approved
      if (!isNonBeneficiary) {
        status = 'approved';
        approvalStage = 'approved';
      }

      const { data, error } = await supabase
        .from('admissions')
        .insert({
          patient_first_name: admission.patient.name.split(' ')[0],
          patient_last_name: admission.patient.name.split(' ').slice(1).join(' '),
          social_insurance_number: admission.patient.amka,
          phone_number: admission.patient.phone || '',
          patient_type: admission.patient.type,
          admission_date: admission.admissionDate.toISOString().split('T')[0],
          admission_diagnosis: admission.reason,
          doctor_name: admission.doctor.name,
          created_by: user.id,
          creator_role: admission.doctor.role,
          status: status,
          approval_stage: approvalStage,
          clinic: admission.reason, // Using reason as clinic for now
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
