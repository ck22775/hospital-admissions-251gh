import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useSupabaseAuth } from '@/hooks/useSupabaseAuth';
import { Database } from '@/integrations/supabase/types';

type UserRole = Database['public']['Enums']['user_role'];

interface UserAbsence {
  absent_from: string | null;
  absent_to: string | null;
  absence_reason: string | null;
}

export function useAbsenceManagement() {
  const { user } = useSupabaseAuth();
  const [absence, setAbsence] = useState<UserAbsence | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchAbsence = async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('absent_from, absent_to, absence_reason')
        .eq('id', user.id)
        .single();

      if (error) throw error;
      setAbsence(data);
    } catch (error) {
      console.error('Error fetching absence data:', error);
      setAbsence(null);
    } finally {
      setLoading(false);
    }
  };

  const checkUserAbsence = async (userId: string): Promise<boolean> => {
    try {
      const { data, error } = await supabase.rpc('is_user_absent', {
        _user_id: userId
      });

      if (error) throw error;
      return data || false;
    } catch (error) {
      console.error('Error checking user absence:', error);
      return false;
    }
  };

  const getAbsentUsersByRole = async (role: UserRole) => {
    try {
      const { data, error } = await supabase.rpc('get_absent_users_by_role', {
        _role: role
      });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching absent users:', error);
      return [];
    }
  };

  const createAbsenceNotification = async (
    targetUserId: string, 
    absentUserName: string, 
    absentUserRole: string,
    admissionId?: string
  ) => {
    try {
      const { error } = await supabase
        .from('notifications')
        .insert({
          user_id: targetUserId,
          admission_id: admissionId,
          title: 'Απουσία Εγκριτή',
          message: `Ο/Η ${absentUserName} (${absentUserRole}) βρίσκεται σε απουσία. Η έγκριση προωθήθηκε σε εσάς.`,
          type: 'info'
        });

      if (error) throw error;
    } catch (error) {
      console.error('Error creating absence notification:', error);
    }
  };

  useEffect(() => {
    fetchAbsence();
  }, [user]);

  return {
    absence,
    loading,
    fetchAbsence,
    checkUserAbsence,
    getAbsentUsersByRole,
    createAbsenceNotification
  };
}