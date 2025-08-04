import { Header } from '@/components/Header';
import { UserCard } from '@/components/admin/UserCard';
import { UserEditDialog } from '@/components/admin/UserEditDialog';
import { HospitalDirectorAbsenceManagement } from '@/components/admin/HospitalDirectorAbsenceManagement';
import { AbsenceManagement } from '@/components/admin/AbsenceManagement';
import { useAdminPanel } from '@/hooks/useAdminPanel';
import { useAbsenceManagement } from '@/hooks/useAbsenceManagement';
import { useRoleDelegation } from '@/hooks/useRoleDelegation';
import { useState } from 'react';
import { Database } from '@/integrations/supabase/types';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { RefreshCw } from 'lucide-react';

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

export function AdminPanel() {
  const { profiles, loading, handleApproveUser, handleRejectUser, handleToggleActive, fetchProfiles } = useAdminPanel();
  const { absence, fetchAbsence } = useAbsenceManagement();
  const { hasRole } = useRoleDelegation();
  const [editingUser, setEditingUser] = useState<Profile | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredProfiles = profiles.filter(profile =>
    profile.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    profile.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleEditUser = (profile: Profile) => {
    setEditingUser(profile);
  };

  const handleCloseEdit = () => {
    setEditingUser(null);
  };

  if (loading) {
    return <div className="flex justify-center p-8">Φόρτωση...</div>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <Header />
      <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="space-y-8">
          {/* Header Section */}
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-6">
            <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center space-y-4 lg:space-y-0">
              <div>
                <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Διαχείριση Χρηστών</h1>
                <p className="text-slate-600 dark:text-slate-400 mt-2">Διαχειριστείτε τους χρήστες του συστήματος</p>
              </div>
              <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4 sm:items-center">
                <div className="relative">
                  <Input
                    placeholder="Αναζήτηση χρηστών..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full sm:w-80 pl-4 h-11 bg-slate-50 dark:bg-slate-700 border-slate-200 dark:border-slate-600"
                  />
                </div>
                <Button
                  onClick={fetchProfiles}
                  variant="outline"
                  size="sm"
                  className="flex items-center space-x-2"
                  disabled={loading}
                >
                  <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                  <span>Ανανέωση</span>
                </Button>
                <div className="flex items-center bg-slate-100 dark:bg-slate-700 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-600">
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    {filteredProfiles.length} από {profiles.length} χρήστες
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Absence Management Section */}
          <div className="grid gap-6 lg:grid-cols-2">
            {hasRole('hospital_director') && (
              <HospitalDirectorAbsenceManagement 
                currentAbsence={absence}
                onAbsenceUpdate={fetchAbsence}
              />
            )}
            {!hasRole('hospital_director') && (
              <AbsenceManagement 
                currentAbsence={absence}
                onAbsenceUpdate={fetchAbsence}
              />
            )}
          </div>
          
          {/* Users Grid */}
          <div className="grid gap-6">
            {filteredProfiles.map((profile) => (
              <UserCard
                key={profile.id}
                profile={profile}
                onApproveUser={handleApproveUser}
                onRejectUser={handleRejectUser}
                onToggleActive={handleToggleActive}
                onEditUser={handleEditUser}
              />
            ))}
            
            {filteredProfiles.length === 0 && (
              <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-12 text-center">
                <div className="text-slate-400 dark:text-slate-500 text-lg">
                  {searchTerm ? 'Δεν βρέθηκαν χρήστες με αυτά τα κριτήρια' : 'Δεν υπάρχουν χρήστες'}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {editingUser && (
        <UserEditDialog
          open={!!editingUser}
          onClose={handleCloseEdit}
          profile={editingUser}
          onSave={handleCloseEdit}
        />
      )}
    </div>
  );
}