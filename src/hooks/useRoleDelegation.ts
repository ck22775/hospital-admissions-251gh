import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useSupabaseAuth } from '@/hooks/useSupabaseAuth';
import { Database } from '@/integrations/supabase/types';

type UserRole = Database['public']['Enums']['user_role'];

interface EffectiveRole {
  role: UserRole;
  is_delegated: boolean;
  delegator_name: string | null;
}

export function useRoleDelegation() {
  const { user } = useSupabaseAuth();
  const [effectiveRoles, setEffectiveRoles] = useState<EffectiveRole[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchEffectiveRoles = async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase.rpc('get_effective_user_roles', {
        _user_id: user.id
      });

      if (error) throw error;
      setEffectiveRoles(data || []);
    } catch (error) {
      console.error('Error fetching effective roles:', error);
      setEffectiveRoles([]);
    } finally {
      setLoading(false);
    }
  };

  const createDelegation = async (
    delegateId: string,
    role: UserRole,
    startDate: string,
    endDate: string
  ) => {
    if (!user) throw new Error('No user found');

    const { error } = await supabase
      .from('role_delegations')
      .upsert({
        delegator_id: user.id,
        delegate_id: delegateId,
        delegated_role: role as any,
        delegation_start: startDate,
        delegation_end: endDate,
        is_active: true
      }, {
        onConflict: 'delegator_id,delegated_role,is_active'
      });

    if (error) throw error;

    // Run delegation management function
    await supabase.rpc('manage_role_delegations');
    await fetchEffectiveRoles();
  };

  const removeDelegation = async (role: UserRole) => {
    if (!user) throw new Error('No user found');

    const { error } = await supabase
      .from('role_delegations')
      .update({ is_active: false })
      .eq('delegator_id', user.id)
      .eq('delegated_role', role);

    if (error) throw error;

    // Run delegation management function
    await supabase.rpc('manage_role_delegations');
    await fetchEffectiveRoles();
  };

  const hasRole = (role: UserRole): boolean => {
    return effectiveRoles.some(r => r.role === role);
  };

  const isDelegatedRole = (role: UserRole): boolean => {
    const roleData = effectiveRoles.find(r => r.role === role);
    return roleData?.is_delegated || false;
  };

  const getDelegatorName = (role: UserRole): string | null => {
    const roleData = effectiveRoles.find(r => r.role === role);
    return roleData?.delegator_name || null;
  };

  useEffect(() => {
    fetchEffectiveRoles();
  }, [user]);

  return {
    effectiveRoles,
    loading,
    fetchEffectiveRoles,
    createDelegation,
    removeDelegation,
    hasRole,
    isDelegatedRole,
    getDelegatorName
  };
}