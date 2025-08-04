
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { Database } from '@/integrations/supabase/types';

type UserRole = Database['public']['Enums']['user_role'];

interface Profile {
  id: string;
  email: string;
  full_name: string;
  requested_role: UserRole;
  account_status: string;
  is_active: boolean;
  created_at: string;
}

export function useAdminPanel() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchProfiles = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setProfiles(data || []);
    } catch (error) {
      console.error('Error fetching profiles:', error);
      toast({
        title: "Σφάλμα",
        description: "Δεν ήταν δυνατή η φόρτωση των χρηστών",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleApproveUser = async (userId: string, role: UserRole) => {
    try {
      const { error } = await supabase.rpc('approve_user_account', {
        _user_id: userId,
        _role: role
      });

      if (error) throw error;

      toast({
        title: "Επιτυχία",
        description: "Ο χρήστης εγκρίθηκε επιτυχώς"
      });

      fetchProfiles();
    } catch (error) {
      console.error('Error approving user:', error);
      toast({
        title: "Σφάλμα",
        description: "Δεν ήταν δυνατή η έγκριση του χρήστη",
        variant: "destructive"
      });
    }
  };

  const handleRejectUser = async (userId: string) => {
    try {
      const { error } = await supabase.rpc('reject_user_account', {
        _user_id: userId
      });

      if (error) throw error;

      toast({
        title: "Επιτυχία",
        description: "Ο χρήστης απορρίφθηκε"
      });

      fetchProfiles();
    } catch (error) {
      console.error('Error rejecting user:', error);
      toast({
        title: "Σφάλμα",
        description: "Δεν ήταν δυνατή η απόρριψη του χρήστη",
        variant: "destructive"
      });
    }
  };

  const handleToggleActive = async (userId: string, isActive: boolean) => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ is_active: isActive })
        .eq('id', userId);

      if (error) throw error;

      toast({
        title: "Επιτυχία",
        description: `Ο χρήστης ${isActive ? 'ενεργοποιήθηκε' : 'απενεργοποιήθηκε'}`
      });

      fetchProfiles();
    } catch (error) {
      console.error('Error toggling user status:', error);
      toast({
        title: "Σφάλμα",
        description: "Δεν ήταν δυνατή η ενημέρωση του χρήστη",
        variant: "destructive"
      });
    }
  };

  useEffect(() => {
    fetchProfiles();
  }, []);

  return {
    profiles,
    loading,
    handleApproveUser,
    handleRejectUser,
    handleToggleActive,
    fetchProfiles
  };
}
