import { Header } from '@/components/Header';
import { UserCard } from '@/components/admin/UserCard';
import { UserEditDialog } from '@/components/admin/UserEditDialog';
import { useAdminPanel } from '@/hooks/useAdminPanel';
import { useState } from 'react';
import { Database } from '@/integrations/supabase/types';
import { Input } from '@/components/ui/input';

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
  const { profiles, loading, handleApproveUser, handleRejectUser, handleToggleActive } = useAdminPanel();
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
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold">Διαχείριση Χρηστών</h1>
            <div className="w-80">
              <Input
                placeholder="Αναζήτηση χρηστών..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
          
          <div className="grid gap-4">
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